-- Only synthetic rows here. No external messages. Always roll back.
begin;
set local role anon;
do $$ begin
 begin perform public.crm_read();raise exception 'anon read';exception when insufficient_privilege then null;end;
 begin perform public.crm_write('save','{}');raise exception 'anon write';exception when insufficient_privilege then null;end;
 if public.enquire(jsonb_build_object('phone','62800000000000','name','TEST-HB-CRM-5','kind','seragam','consent','yes','requestId',gen_random_uuid(),'quantity','30'))<>'ok' then raise exception 'enquiry';end if;
 if public.enquire(jsonb_build_object('phone','62800000000000','name','TEST-HB-CRM-5','kind','workshop','consent','yes','requestId',gen_random_uuid(),'date',current_date+5,'quantity','30'))<>'ok' then raise exception 'workshop';end if;
end $$;
reset role;
do $$ begin perform set_config('request.jwt.claims',jsonb_build_object('sub',gen_random_uuid(),'role','authenticated')::text,true);end $$;
set local role authenticated;
do $$ begin
 begin perform public.crm_read();raise exception 'member read';exception when insufficient_privilege then null;end;
 begin perform public.crm_write('save','{}');raise exception 'member write';exception when insufficient_privilege then null;end;
 if exists(select from public.customers) or exists(select from public.deals) or exists(select from public.crm_activities) then raise exception 'access';end if;
end $$;
reset role;
do $$ begin perform set_config('request.jwt.claims',jsonb_build_object('sub',(select user_id from private.admin_roles limit 1),'role','authenticated')::text,true);end $$;
set local role authenticated;
do $$
declare a jsonb; orig jsonb; start_count int; web uuid; who uuid; t date:=(now() at time zone 'Asia/Jakarta')::date;
 x jsonb:='{"name":"TEST-HB-MANUAL-5","whatsapp":"62800000000001","segment":"b2b","priority":"A","stage":"Baru","details":{"potential":"320000"}}';
begin
 select id into strict web from public.customers where whatsapp='62800000000000' and name='TEST-HB-CRM-5';
 if not exists(select from public.quotation_requests where customer_id=web) or not exists(select from public.workshop_requests where customer_id=web) then raise exception 'forms';end if;
 start_count:=jsonb_array_length(public.crm_read()->'customers');
 a:=public.crm_write('save',x);who:=(a->>'id')::uuid;
 orig:=a;
 x:=x||'{"stage":"Dihubungi"}';
 a:=public.crm_write('save',x||a);
 if (select due_on from public.crm_followups where customer_id=who and completed_at is null) is distinct from t+3 then raise exception 'H3';end if;
 begin perform public.crm_write('trash',orig);raise exception 'no conflict';exception when raise_exception then if sqlerrm<>'STALE' then raise;end if;end;
 x:=x||'{"stage":"Penawaran"}';
 a:=public.crm_write('save',x||a);
 if (select due_on from public.crm_followups where customer_id=who and completed_at is null) is distinct from t+7 then raise exception 'H7';end if;
 a:=public.crm_write('save',x||a||jsonb_build_object('manual',true,'next',t-1));
 a:=public.crm_write('note',a||jsonb_build_object('notes','Simulasi','date',t));
 a:=public.crm_write('save',x||a);
 if (select due_on from public.crm_followups where customer_id=who and completed_at is null) is distinct from t-1 then raise exception 'schedule moved';end if;
 a:=public.crm_write('done',a);
 a:=public.crm_write('save',x||a||jsonb_build_object('manual',true,'next',t,'stage','Blokir'));
 if exists(select from public.crm_followups where customer_id=who and completed_at is null) or not (select do_not_contact from public.customers where id=who) then raise exception 'block';end if;
 a:=public.crm_write('save',x||a);
 a:=public.crm_write('deal',a||jsonb_build_object('date',t,'realized','160000','reference','TEST-HB-5'));
 begin perform public.crm_write('deal',a||jsonb_build_object('date',t,'realized','160000','reference','test-hb-5'));raise exception 'duplicate order';exception when unique_violation then null;end;
 a:=public.crm_write('trash',a);
 if not exists(select from public.customers where id=who and deleted_at is not null) or (select sum(realized) from public.deals where customer_id=who) is distinct from 160000 then raise exception 'trash';end if;
 a:=public.crm_write('restore',a);
 if not exists(select from public.customers where id=who and deleted_at is null) or (select count(*) from public.crm_activities where customer_id=who)<8 then raise exception 'restore';end if;
 perform public.crm_write('import',jsonb_build_array(x||'{"name":"TEST-HB-IMPORT-5","whatsapp":""}'));
 begin perform public.crm_write('import',jsonb_build_array(x));raise exception 'duplicate';exception when raise_exception then if sqlerrm<>'DUPLICATE' then raise;end if;end;
 if jsonb_array_length(public.crm_read()->'customers')<>start_count+2 then raise exception 'count';end if;
 a:=public.crm_write('template','{"name":"TEST-HB-TEMPLATE-5","body":"Halo {nama}"}');
 perform public.crm_write('template',a||'{"body":"Yth. {pic}"}');
end $$;
reset role;
select 'passed' as crm;
rollback;
