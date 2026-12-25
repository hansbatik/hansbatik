-- Add editor fields without changing existing publications.
alter table public.products add column position integer not null default 0;
alter table public.articles add column seo_title text, add column seo_description text;
alter table public.media add column thumb_path text unique;
alter table public.quotation_requests add column status text not null default 'Baru';
alter table public.contact_requests add column status text not null default 'Baru';
create table public.gallery(
 id uuid primary key default gen_random_uuid(), title text not null,
 media_id uuid not null references public.media, position integer not null default 0,
 consent boolean not null default false,published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 version bigint not null default 1, check(not published or consent)
);
create index gallery_media on public.gallery(media_id);
alter table public.gallery enable row level security;
revoke all on public.gallery from public,anon,authenticated;
grant select,insert,update on public.gallery to authenticated;
create policy staff on public.gallery for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create trigger stamp before update on public.gallery for each row execute function private.stamp();
create trigger audit after insert or update or delete on public.gallery for each row execute function private.log_change();

create or replace function private.showcase() returns jsonb language sql stable security definer set search_path='' as $$
 with pics as (
  select id,jsonb_build_object('path',path,'alt',alt,'thumb',thumb_path) as pic from public.media where bucket='hans-public'
 ), visible as (
  select p.* , c.slug as category from public.products p join public.categories c on c.id=p.category_id
  where p.published and c.published and p.slug ~ '^[a-z0-9][a-z0-9-]*$'
 ), product_list as (
  select p.position,p.created_at,p.code,p.name,p.slug,p.category,p.featured,p.description,p.availability,
   p.price_mode,case when p.price_mode <> 'contact' then p.public_price end as price,
   private.public_fields(p.details,array['kain','teknik','motif','ukuran','warna','minimum','estimasi','custom','perawatan']) as details,
   array(select m.pic from public.product_images i join pics m on m.id=i.media_id where i.product_id=p.id order by i.position,i.id) as images,
   array(select jsonb_build_object('sku',v.sku,'options',private.public_fields(v.attributes,array['ukuran','warna','model','motif']),'price',case when p.price_mode <> 'contact' then v.price end)
    from public.product_variants v where v.product_id=p.id order by v.sku) as variants
  from visible p
 ), offers as (
  select id,name,details,'suvenir' as kind from public.packages where published
  union all select id,name,details,'workshop' from public.workshops where published
 )
 select jsonb_build_object(
  'settings',coalesce((select private.public_fields(content,array['announcement','title','subtitle','sections','whatsapp','address','hours','maps','instagram','tiktok','facebook','shopee','about','history','uniform','souvenir','workshop','seo','seoTitle'])
    ||jsonb_build_object('hero',(select pic from pics where id::text=content->>'hero'),'logo',(select pic from pics where id::text=content->>'logo'))
    from public.site_settings where id),'{}'),
  'categories',array(select jsonb_build_object('name',name,'slug',slug) from public.categories where published order by position,name),
  'products',array(select to_jsonb(l) from product_list l order by position,created_at desc,code),
  'articles',array(select jsonb_build_object('title',a.title,'slug',a.slug,'body',a.body,'category',c.name,'pic',m.pic,'product',p.slug,'date',a.created_at,'seoTitle',a.seo_title,'seoDescription',a.seo_description)
    from public.articles a left join public.article_categories c on c.id=a.category_id left join pics m on m.id=a.media_id left join visible p on p.id=a.product_id
    where a.published and a.slug ~ '^[a-z0-9][a-z0-9-]*$' order by a.created_at desc),
  'portfolio',array(select jsonb_build_object('title',p.title,'kind',p.kind,'pic',m.pic) from public.portfolios p join pics m on p.media_id=m.id where p.consent and p.published order by p.created_at desc),
  'offers',array(select jsonb_build_object('id',o.id,'name',o.name,'kind',o.kind,
     'pic',(select pic from pics where id::text=o.details->>'image'),
     'details',private.public_fields(o.details,array['isi','minimum','branding','harga','durasi','kapasitas','fasilitas','syarat','keterangan']))
     from offers o order by o.name),
  'gallery',array(select jsonb_build_object('title',g.title,'pic',m.pic) from public.gallery g join pics m on m.id=g.media_id where g.published and g.consent order by g.position,g.created_at desc),
  'reviews',array(select body from public.testimonials where published and consent order by created_at desc),
  'faqs',array(select jsonb_build_object('question',question,'answer',answer) from public.faqs where published order by created_at)
 )
$$;

-- Only media uploaded by the CMS and detached from the media library can be removed.
create policy cms_detached_media on storage.objects for delete to authenticated using(
 bucket_id='hans-public' and (select private.is_admin())
 and name ~ '^cms/[a-f0-9-]{36}(-sm)?[.]webp$'
 and not exists(select from public.media m where m.path=objects.name or m.thumb_path=objects.name)
);

create function public.cms_read() returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare result jsonb; t text;
begin
 if not private.is_admin() then raise insufficient_privilege; end if;
 select jsonb_build_object('user',auth.uid(),'profile',(select to_jsonb(p) from public.profiles p where p.id=auth.uid()),
 'settings',(select to_jsonb(s) from public.site_settings s where s.id),
 'products',array(select to_jsonb(p)||jsonb_build_object(
   'images',array(select media_id from public.product_images where product_id=p.id order by position,id),
   'variants',array(select jsonb_build_object('sku',v.sku,'price',v.price,'attributes',v.attributes) from public.product_variants v where v.product_id=p.id order by sku))
 from public.products p order by p.updated_at desc),
 'media',array(select to_jsonb(m) from public.media m where m.bucket='hans-public' order by m.created_at desc)
 ) into result;
 foreach t in array array['categories','packages','workshops','articles','article_categories','portfolios','gallery','testimonials','faqs'] loop
  execute format('select $1||jsonb_build_object(%L,array(select to_jsonb(r) from public.%I r order by r.updated_at desc))',t,t) into result using result;
 end loop;
 foreach t in array array['quotation_requests','contact_requests','workshop_requests'] loop
  execute format('select $1||jsonb_build_object(%L,array(select (to_jsonb(r)-''request_key'')||jsonb_build_object(''customer'',c.name,''phone'',c.whatsapp,''blocked'',c.do_not_contact or c.deleted_at is not null) from public.%I r left join public.customers c on c.id=r.customer_id order by r.created_at desc))',t,t) into result using result;
 end loop;
 return result;
end $$;

-- Only fixed column lists can be addressed by this procedure.
create function private.cms_change(entity text, item jsonb, remove_item boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare cols text; target uuid; ver bigint:=(item->>'version')::bigint;
 oldrow jsonb; saved jsonb; v jsonb; media_ref text;
begin
 if not private.is_admin() then raise insufficient_privilege; end if;
 if jsonb_typeof(item) is distinct from 'object' or length(item::text)>100000 or remove_item is null then raise exception 'INVALID'; end if;
 if entity='settings' then
   if remove_item or jsonb_typeof(item->'content') is distinct from 'object' then raise exception 'INVALID';end if;
   perform pg_advisory_xact_lock(28761522);
   foreach media_ref in array array[item->'content'->>'hero',item->'content'->>'logo'] loop
     if coalesce(media_ref,'')<>'' and not exists(select from public.media where id::text=media_ref and bucket='hans-public') then raise exception 'MEDIA';end if;
   end loop;
   insert into public.site_settings as s(id,content) values(true,item->'content')
   on conflict(id) do update set content=excluded.content where s.version=ver returning to_jsonb(s) into saved;
   if saved is null then raise exception 'STALE'; end if;
   return saved;
 end if;
 if entity='profile' then
   if remove_item or coalesce(length(trim(item->>'display_name')),0) not between 1 and 90 then raise exception 'INVALID'; end if;
   insert into public.profiles as p(id,display_name) values(auth.uid(),trim(item->>'display_name'))
   on conflict(id) do update set display_name=excluded.display_name where p.version=ver returning to_jsonb(p) into saved;
   if saved is null then raise exception 'STALE';end if;
   return saved;
 end if;
 target:=(item->>'id')::uuid;
 cols:=case entity
 when 'products' then 'name,slug,code,category_id,published,featured,description,availability,price_mode,public_price,details,position'
 when 'categories' then 'name,slug,published,position'
 when 'packages' then 'name,published,details'
 when 'workshops' then 'name,published,details'
 when 'articles' then 'title,slug,category_id,body,published,media_id,product_id,seo_title,seo_description'
 when 'article_categories' then 'name'
 when 'portfolios' then 'title,kind,media_id,consent,published'
 when 'gallery' then 'title,position,media_id,consent,published'
 when 'testimonials' then 'body,consent,published'
 when 'faqs' then 'question,answer,published'
 when 'media' then case when target is null then 'bucket,path,thumb_path,alt' else 'alt' end
 when 'quotation_requests' then 'status'
 when 'workshop_requests' then 'status'
 when 'contact_requests' then 'status'
 end;
 if cols is null then raise insufficient_privilege;end if;
 if cols='status' and (target is null or remove_item or coalesce(item->>'status','') not in ('Baru','Sedang diproses','Menunggu konfirmasi admin','Dikonfirmasi','Selesai','Dibatalkan')) then raise insufficient_privilege;end if;
 perform pg_advisory_xact_lock(28761522);
 if target is not null then
   execute format('select to_jsonb(t) from public.%I t where id=$1 and version=$2 for update',entity) into oldrow using target,ver;
   if oldrow is null then raise exception 'STALE';end if;
   if entity='media' and oldrow->>'bucket'<>'hans-public' then raise insufficient_privilege;end if;
 end if;
 if remove_item then
   if target is null then raise exception 'INVALID';end if;
   if entity='products' then
     delete from public.product_images where product_id=target;
     delete from public.product_variants where product_id=target;
   elsif entity='media' then
     if exists(select from public.site_settings where content->>'hero'=target::text or content->>'logo'=target::text)
      or exists(select from public.workshops where details->>'image'=target::text)
      or exists(select from public.packages where details->>'image'=target::text)
      or exists(select from public.articles where strpos(body,oldrow->>'path')>0 or strpos(body,oldrow->>'thumb_path')>0)
     then raise exception 'LINKED'; end if;
   end if;
   execute format('delete from public.%I where id=$1',entity) using target;
   return oldrow;
 end if;
 if entity='media' and target is null and (item->>'bucket' is distinct from 'hans-public' or coalesce(item->>'path','') !~ '^cms/[a-f0-9-]{36}[.]webp$' or item->>'thumb_path' is distinct from replace(item->>'path','.webp','-sm.webp')) then raise exception 'INVALID';end if;
 if entity in ('products','categories','articles') and coalesce(item->>'slug','') !~ '^[a-z0-9][a-z0-9-]{0,119}$' then raise exception 'SLUG';end if;
 if entity in ('packages','workshops') and coalesce(item->'details'->>'image','')<>'' and not exists(select from public.media where id::text=item->'details'->>'image' and bucket='hans-public') then raise exception 'MEDIA';end if;
 if entity in ('articles','gallery','portfolios') and item->>'media_id' is not null and not exists(select from public.media where id::text=item->>'media_id' and bucket='hans-public') then raise exception 'MEDIA';end if;
 if entity='products' and (jsonb_typeof(item->'variants') is distinct from 'array' or jsonb_typeof(item->'images') is distinct from 'array') then raise exception 'INVALID';end if;
 if target is null then
   execute format('insert into public.%I as t (%s) select %s from jsonb_populate_record(null::public.%I,$1) returning to_jsonb(t)',entity,cols,cols,entity) into saved using item;
 else
   execute format('update public.%I t set (%s)=(select %s from jsonb_populate_record(null::public.%I,$1)) where id=$2 returning to_jsonb(t)',entity,cols,cols,entity) into saved using item,target;
 end if;
 if entity='products' then
   target:=(saved->>'id')::uuid;
   delete from public.product_images where product_id=target;
   delete from public.product_variants where product_id=target;
   for v in select * from jsonb_array_elements(item->'variants') loop
    if coalesce(trim(v->>'sku'),'')='' or jsonb_typeof(v->'attributes') is distinct from 'object' then raise exception 'INVALID';end if;
    insert into public.product_variants(product_id,sku,price,attributes) values(target,trim(v->>'sku'),(v->>'price')::bigint,v->'attributes');
   end loop;
   insert into public.product_images(product_id,media_id,position)
     select target,m.id,i.ord from jsonb_array_elements_text(item->'images') with ordinality i(val,ord)
     join public.media m on m.id=i.val::uuid and m.bucket='hans-public';
   if (select count(*) from public.product_images where product_id=target)<>jsonb_array_length(item->'images') then raise exception 'MEDIA';end if;
 end if;
 return saved;
end $$;
create function public.cms_write(entity text,item jsonb,remove_item boolean default false) returns jsonb language plpgsql security invoker set search_path='' as $$
declare v jsonb;
begin
 if not private.is_admin() then raise insufficient_privilege;end if;
 if entity='import' then
  if remove_item or jsonb_typeof(item) is distinct from 'array' or jsonb_array_length(item) not between 1 and 250 then raise exception 'INVALID';end if;
  for v in select * from jsonb_array_elements(item) loop
   perform private.cms_change('products',(v-'id'-'version')||'{"published":false}'::jsonb,false);
  end loop;
  return jsonb_build_object('imported',jsonb_array_length(item));
 end if;
 return private.cms_change(entity,item,remove_item);
end $$;
revoke all on function public.cms_read(),public.cms_write(text,jsonb,boolean),private.cms_change(text,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.cms_read(),public.cms_write(text,jsonb,boolean),private.cms_change(text,jsonb,boolean) to authenticated;
