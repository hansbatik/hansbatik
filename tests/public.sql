-- Run as postgres. No published fixtures or customer records persist.
begin;
insert into public.products(category_id,code,slug,name,published,details)
 select id,'TEST-HB-ROLLBACK','uji-hb-rollback','Uji privat',true,'{"internal":"NEVER-PUBLIC"}' from public.categories where slug='seragam';
insert into public.product_variants(product_id,sku,price) select id,'TEST-HB-VAR',56789123 from public.products where code='TEST-HB-ROLLBACK';
insert into public.articles(slug,title,body) values('uji-draf-hb','NEVER-PUBLIC','Nomor uji');
insert into public.workshops(name,published) values('Uji transaksi',true);
set local role anon;
do $$
declare d jsonb:=public.showcase(); k text; j jsonb;
begin
 if d::text like '%NEVER-PUBLIC%' or d::text like '%56789123%' or d::text not like '%TEST-HB-VAR%' then raise exception 'projection'; end if;
 if has_table_privilege('public.customers','select') or has_table_privilege('public.quotation_requests','insert') or has_table_privilege('private.receipts','select') then raise exception 'grants'; end if;
 foreach k in array array['seragam','kontak','workshop','suvenir'] loop
  j:=jsonb_build_object('name','UJI HB TRANSAKSI','phone','6280000000000','consent','yes','kind',k,'quantity','10','date','2099-10-01','requestId',gen_random_uuid(),'notes','uji rollback');
  if k='workshop' then j:=j||jsonb_build_object('choice',(select value->>'id' from jsonb_array_elements(d->'offers') where value->>'name'='Uji transaksi' limit 1)); end if;
  if public.enquire(j||'{"stage":"Deal"}')<>'invalid' or public.enquire(j||'{"website":"spam"}')<>'invalid' then raise exception 'validation';end if;
  if public.enquire(j)<>'ok' or public.enquire(j)<>'ok' then raise exception 'request %',k;end if;
 end loop;
end $$;
reset role;
select (select count(*) from public.customers where name='UJI HB TRANSAKSI') as leads,
 (select count(*) from public.quotation_requests where details->>'name'='UJI HB TRANSAKSI') as quotes,
 (select count(*) from public.workshop_requests where details->>'name'='UJI HB TRANSAKSI') as workshops,
 (select count(*) from public.contact_requests where message like 'UJI HB TRANSAKSI%') as contacts;
rollback;
