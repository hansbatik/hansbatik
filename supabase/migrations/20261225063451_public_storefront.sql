-- Public content is a projection, never a dump of JSON settings or private fields.
alter table public.portfolios add column kind text not null default 'Karya',
  add column media_id uuid references public.media;
alter table public.articles add column media_id uuid references public.media,
  add column product_id uuid references public.products;
create index article_media on public.articles(media_id);
create index article_product on public.articles(product_id);
create index portfolio_media on public.portfolios(media_id);
-- General enquiries can precede publication of a named workshop.
alter table public.workshop_requests alter column workshop_id drop not null;

create function private.public_fields(doc jsonb, fields text[]) returns jsonb
language sql immutable set search_path='' as $$
 select coalesce(jsonb_object_agg(k,v),'{}') from jsonb_each(doc) j(k,v)
 where k=any(fields) and jsonb_typeof(v) in ('string','number','boolean')
$$;
create function private.showcase() returns jsonb language sql stable security definer set search_path='' as $$
 with pics as (
  select id,jsonb_build_object('path',path,'alt',alt) as pic from public.media where bucket='hans-public'
 ), visible as (
  select p.* , c.slug as category from public.products p join public.categories c on c.id=p.category_id
  where p.published and c.published and p.slug ~ '^[a-z0-9][a-z0-9-]*$'
 ), product_list as (
  select p.created_at,p.code,p.name,p.slug,p.category,p.featured,p.description,p.availability,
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
  'settings',coalesce((select private.public_fields(content,array['announcement','title','subtitle','sections','whatsapp','address','hours','maps','instagram','tiktok','facebook','shopee','about','history','uniform','souvenir','workshop','seo'])
    ||jsonb_build_object('hero',(select pic from pics where id::text=content->>'hero'),'logo',(select pic from pics where id::text=content->>'logo'))
    from public.site_settings where id),'{}'),
  'categories',array(select jsonb_build_object('name',name,'slug',slug) from public.categories where published order by position,name),
  'products',array(select to_jsonb(l) from product_list l order by created_at desc,code),
  'articles',array(select jsonb_build_object('title',a.title,'slug',a.slug,'body',a.body,'category',c.name,'pic',m.pic,'product',p.slug,'date',a.created_at)
    from public.articles a left join public.article_categories c on c.id=a.category_id left join pics m on m.id=a.media_id left join visible p on p.id=a.product_id
    where a.published and a.slug ~ '^[a-z0-9][a-z0-9-]*$' order by a.created_at desc),
  'portfolio',array(select jsonb_build_object('title',p.title,'kind',p.kind,'pic',m.pic) from public.portfolios p join pics m on p.media_id=m.id where p.consent and p.published order by p.created_at desc),
  'offers',array(select jsonb_build_object('id',o.id,'name',o.name,'kind',o.kind,
     'pic',(select pic from pics where id::text=o.details->>'image'),
     'details',private.public_fields(o.details,array['isi','minimum','branding','harga','durasi','kapasitas','fasilitas','syarat','keterangan']))
     from offers o order by o.name),
  'reviews',array(select body from public.testimonials where published and consent order by created_at desc),
  'faqs',array(select jsonb_build_object('question',question,'answer',answer) from public.faqs where published order by created_at)
 )
$$;
create function public.showcase() returns jsonb language sql stable security invoker set search_path='' as $$select private.showcase()$$;

-- The transaction locks prevent duplicate leads and racing form retries.
create table private.receipts(
 request_key uuid primary key, submitted timestamptz not null default now(),
 customer_id uuid not null references public.customers on delete cascade
);
create index receipt_time on private.receipts(submitted);
create index receipt_customer on private.receipts(customer_id,submitted);
alter table private.receipts enable row level security;
revoke all on private.receipts from public,anon,authenticated;
create policy receipt_owner on private.receipts to postgres using(true) with check(true);

create function private.enquire(payload jsonb) returns text language plpgsql security definer set search_path='' as $$
declare
 k text:=payload->>'kind'; name_ text:=trim(payload->>'name'); phone text:=payload->>'phone';
 ref uuid:=(payload->>'requestId')::uuid; choice uuid:=nullif(payload->>'choice','')::uuid;
 dt date:=nullif(payload->>'date','')::date; customer uuid; fields jsonb;
begin
 if payload is null or jsonb_typeof(payload)<>'object' or length(payload::text)>4500 or ref is null
  or k is null or k not in ('seragam','suvenir','workshop','kontak')
  or coalesce(length(name_),0) not between 2 and 90 or coalesce(phone,'') !~ '^628[0-9]{7,11}$'
  or coalesce(payload->>'consent','')<>'yes' or coalesce(payload->>'website','')<>''
  or exists(select from jsonb_each(payload) e where jsonb_typeof(value)<>'string' or
     key not in ('kind','name','phone','requestId','consent','choice','date','organization','city','quantity','budget','material','notes','website')
     or length(value#>>'{}')>800)
  or (k='kontak' and coalesce(length(trim(payload->>'notes')),0)<3)
  or (k<>'kontak' and coalesce(payload->>'quantity','') !~ '^[1-9][0-9]{0,5}$')
  or (k='workshop' and dt is null) or dt<(now() at time zone 'Asia/Jakarta')::date
  or (choice is not null and not (
   (k='workshop' and exists(select from public.workshops where id=choice and published)) or
   (k='suvenir' and exists(select from public.packages where id=choice and published))))
 then return 'invalid'; end if;
 perform pg_advisory_xact_lock(28761521);
 if exists(select from private.receipts where request_key=ref) then return 'ok'; end if;
 select id into customer from public.customers where whatsapp=phone;
 if (select count(*) from private.receipts where submitted>now()-interval '1 minute')>=50 or
  (select count(*) from private.receipts where customer_id=customer and submitted>now()-interval '10 minutes')>=5
 then return 'limited'; end if;
 if customer is null then
   insert into public.customers(name,whatsapp,segment,details) values(name_,phone,k,jsonb_build_object('source','Website','city',payload->>'city','organization',payload->>'organization'))
   on conflict(whatsapp) do nothing returning id into customer;
   if customer is null then select id into customer from public.customers where whatsapp=phone; end if;
 end if;
 insert into private.receipts(request_key,customer_id) values(ref,customer);
 fields:=payload-array['phone','requestId','website','choice'];
 if k='kontak' then
  insert into public.contact_requests(customer_id,request_key,message) values(customer,ref,name_||E'\n'||(payload->>'notes'));
 elsif k='workshop' then
  insert into public.workshop_requests(customer_id,workshop_id,request_key,requested_date,details) values(customer,choice,ref,dt,fields);
 else
  insert into public.quotation_requests(customer_id,package_id,request_key,details) values(customer,choice,ref,fields);
 end if;
 return 'ok';
exception when data_exception then return 'invalid';
end $$;
create function public.enquire(payload jsonb) returns text language sql security invoker set search_path='' as $$select private.enquire(payload)$$;
revoke all on function private.public_fields(jsonb,text[]),private.showcase(),private.enquire(jsonb),public.showcase(),public.enquire(jsonb) from public,anon,authenticated;
grant usage on schema private to anon;
grant execute on function private.showcase(),private.enquire(jsonb),public.showcase(),public.enquire(jsonb) to anon;
