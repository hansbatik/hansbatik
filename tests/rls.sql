begin;
insert into public.products(category_id,name,slug,code,published) select id,'SIMULASI','hb-check-temp','HB-TEST-ROLLBACK',false from public.categories where slug='seragam';
set local role anon;
do $$begin
if (select count(id) from public.categories) <> 2 or exists(select id from public.products where code='HB-TEST-ROLLBACK') then raise exception 'visibility failed'; end if;
begin perform 1 from public.customers; raise exception 'crm leaked'; exception when insufficient_privilege then null; end;
begin perform public.am_i_admin();raise exception 'rpc exposed';exception when insufficient_privilege then null;end;
end$$;
set local role authenticated;
set local request.jwt.claims='{"sub":"0eb92877-5af5-4712-a92e-32d14af341e1","role":"authenticated","user_metadata":{"role":"admin"}}';
do $$begin
if public.am_i_admin() or exists(select from public.customers) or exists(select from public.products) then raise exception 'permissions failed';end if;
begin insert into public.customers(name) values('HB-TEST-ROLLBACK');raise exception 'wrote CRM'; exception when insufficient_privilege then null;end;
begin insert into private.admin_roles(user_id) values(auth.uid());raise exception 'role changed';exception when insufficient_privilege then null;end;
end$$;rollback;
