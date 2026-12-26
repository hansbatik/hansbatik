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
  'settings',coalesce((select private.public_fields(content,array['announcement','title','subtitle','sections','whatsapp','address','hours','maps','instagram','tiktok','facebook','shopee','about','history','institutions','uniform','souvenir','workshop','seo','seoTitle'])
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
