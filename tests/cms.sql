-- Run with the designated admin already assigned. Test changes roll back.
begin;
set local role anon;
do $$ begin
 begin perform public.cms_read(); raise exception 'anon read'; exception when insufficient_privilege then null;end;
 begin perform public.cms_write('categories','{}'); raise exception 'anon write'; exception when insufficient_privilege then null;end;
end $$;
reset role;
do $$ begin perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'role','authenticated')::text,true);end $$;
set local role authenticated;
do $$ begin
 begin perform public.cms_read(); raise exception 'member read'; exception when insufficient_privilege then null;end;
 begin perform public.cms_write('categories','{}'); raise exception 'member write'; exception when insufficient_privilege then null;end;
end $$;
reset role;
do $$ begin perform set_config('request.jwt.claims',jsonb_build_object('sub',(select user_id from private.admin_roles limit 1),'role','authenticated')::text,true);end $$;
create function pg_temp.preview_test() returns jsonb language sql security definer set search_path='' as 'select private.showcase()';
set local role authenticated;
do $$
declare p jsonb; c jsonb; m jsonb; a jsonb; oldsettings jsonb; test jsonb; loaded jsonb;
begin
 loaded:=public.cms_read();
 if loaded->>'user' is null then raise exception 'no owner'; end if;
 begin perform public.cms_write('admin_roles','{}'); raise exception 'scope';exception when insufficient_privilege then null;end;
 c:=public.cms_write('categories','{"name":"CMS TEST","slug":"test-rollback","published":true,"position":3}');
 m:=public.cms_write('media','{"bucket":"hans-public","path":"cms/11111111-1111-1111-1111-111111111111.webp","thumb_path":"cms/11111111-1111-1111-1111-111111111111-sm.webp","alt":"Uji foto"}');
 m:=public.cms_write('media',m||'{"alt":"Keterangan tes"}');
 test:='{"code":"CMS-TEST-X","name":"TEST-CMS-X","slug":"cms-uji","price_mode":"contact","position":0,"published":false,"featured":true,"details":{},"variants":[{"sku":"UJI-XX","attributes":{"warna":"Merah"},"price":1234567}]}'::jsonb||jsonb_build_object('category_id',c->>'id','images',jsonb_build_array(m->>'id'));
 perform public.cms_write('import',jsonb_build_array(test||'{"published":true}'));
 if pg_temp.preview_test()::text like '%TEST-CMS-X%' then raise exception 'import made public';end if;
 select v into p from jsonb_array_elements(public.cms_read()->'products') v where v->>'code'='CMS-TEST-X';
 if p is null then raise exception 'import failed';end if;
 perform public.cms_write('products',p,true);
 p:=public.cms_write('products',test);
 if pg_temp.preview_test()::text like '%TEST-CMS-X%' then raise exception 'draft';end if;
 p:=public.cms_write('products',test||p||'{"published":true}');
 if pg_temp.preview_test()::text not like '%TEST-CMS-X%' or pg_temp.preview_test()::text like '%1234567%' then raise exception 'visibility';end if;
 begin perform public.cms_write('products',test||p||'{"version":1}');raise exception 'no conflict';exception when raise_exception then if sqlerrm<>'STALE' then raise;end if;end;
 begin perform public.cms_write('categories',c,true);raise exception 'in use';exception when foreign_key_violation then null;end;
 begin perform public.cms_write('media',m,true);raise exception 'in use';exception when foreign_key_violation then null;end;
 a:=public.cms_write('articles','{"title":"Uji","slug":"cms-test","published":false,"body":"TEST-ARTICLE-HB"}');
 a:=public.cms_write('articles',a||'{"title":"Artikel baru","published":true,"seo_title":"SEO-TEST-HB"}');
 if pg_temp.preview_test()::text not like '%SEO-TEST-HB%' then raise exception 'article';end if;
 oldsettings:=coalesce(nullif(loaded->'settings','null'),'{}');
 perform public.cms_write('settings',oldsettings||'{"content":{"title":"TEST-CMS-TITLE"}}');
 if pg_temp.preview_test()->'settings'->>'title' is distinct from 'TEST-CMS-TITLE' then raise exception 'settings';end if;
 p:=public.cms_write('products',test||p||'{"published":false}');
 if pg_temp.preview_test()::text like '%TEST-CMS-X%' then raise exception 'withdraw';end if;
 perform public.cms_write('articles',a,true);
 perform public.cms_write('products',p,true);
 perform public.cms_write('media',m,true);
 perform public.cms_write('categories',c,true);
end $$;
reset role;
do $$
declare person uuid; offer uuid; w jsonb; q jsonb; message jsonb;
begin
 insert into public.customers(name) values('UJI CMS ROLLBACK') returning id into person;
 insert into public.workshops(name) values('Workshop rollback') returning id into offer;
 insert into public.workshop_requests as r(customer_id,workshop_id,requested_date,request_key,details) values(person,offer,current_date,gen_random_uuid(),'{}') returning to_jsonb(r) into w;
 insert into public.quotation_requests as r(customer_id,request_key,details) values(person,gen_random_uuid(),'{}') returning to_jsonb(r) into q;
 insert into public.contact_requests as r(customer_id,message,request_key) values(person,'Uji',gen_random_uuid()) returning to_jsonb(r) into message;
 set local role authenticated;
 w:=public.cms_write('workshop_requests',w||'{"status":"Dikonfirmasi"}');
 q:=public.cms_write('quotation_requests',q||'{"status":"Sedang diproses"}');
 message:=public.cms_write('contact_requests',message||'{"status":"Selesai","message":"changed"}');
 if w->>'status' is distinct from 'Dikonfirmasi' or q->>'status' is distinct from 'Sedang diproses' or message->>'status' is distinct from 'Selesai' or message->>'message' is distinct from 'Uji' then raise exception 'status';end if;
 begin perform public.cms_write('workshop_requests',w,true);raise exception 'request deleted';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'passed' as cms;
rollback;
