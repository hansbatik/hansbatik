-- CRM Hans Batik. Public forms keep their own narrow function and cannot write CRM fields.
alter table public.deals add column reference text;
create unique index deal_reference on public.deals (lower(btrim(reference))) where reference is not null;
create unique index template_name on public.message_templates (name);
create unique index open_schedule on public.crm_followups(customer_id) where completed_at is null;
create index active_customers on public.customers(stage,segment) where deleted_at is null;
alter table public.crm_activities add column kind text not null default 'Catatan';
revoke insert,update,delete on public.customers,public.deals,public.crm_activities,public.crm_followups,public.message_templates from anon,authenticated;
create function public.crm_read() returns jsonb language plpgsql stable security invoker set search_path='' as $$
begin
 if not private.is_admin() then raise insufficient_privilege;end if;
 return jsonb_build_object(
 'today',(now() at time zone 'Asia/Jakarta')::date,
 'customers',array(select to_jsonb(c)||jsonb_build_object('next',f.due_on) from public.customers c
  left join public.crm_followups f on f.customer_id=c.id and f.completed_at is null order by c.updated_at desc,c.id),
 'activities',array(select to_jsonb(a) from public.crm_activities a order by created_at desc,id),
 'deals',array(select to_jsonb(d)||jsonb_build_object('realized',d.realized::text) from public.deals d where won_at is not null order by won_at desc),
 'templates',array(select to_jsonb(t) from public.message_templates t order by name)
 );
end $$;

create function private.crm_apply(entity text,item jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c public.customers; old_c public.customers; d jsonb; target uuid; ver bigint; next_day date; previous_day date;
 today date:=(now() at time zone 'Asia/Jakarta')::date; note text; changed text;
 tpl public.message_templates; v jsonb; ref text; event_day date; amount bigint;
begin
 if not private.is_admin() then raise insufficient_privilege; end if;
 if entity is null or entity not in ('import','save','trash','restore','deal','note','template','done')
   or item is null or length(item::text)>650000 then raise exception 'INVALID'; end if;
 if entity='import' then
   if jsonb_typeof(item)<>'array' or jsonb_array_length(item) not between 1 and 250 then raise exception 'INVALID';end if;
   perform pg_advisory_xact_lock(28761521);
   for v in select * from jsonb_array_elements(item) loop
    if v?'id' or exists(select from public.customers where lower(regexp_replace(trim(name),'[[:space:]]+',' ','g'))=lower(regexp_replace(trim(v->>'name'),'[[:space:]]+',' ','g'))) then raise exception 'DUPLICATE';end if;
    perform private.crm_apply('save',v-'version');
   end loop;
   return jsonb_build_object('imported',jsonb_array_length(item));
 end if;
 if jsonb_typeof(item)<>'object' or length(item::text)>24000 then raise exception 'INVALID';end if;
 target:=(item->>'id')::uuid; ver:=(item->>'version')::bigint;
 if entity='template' then
   if coalesce(length(trim(item->>'name')),0) not between 1 and 90 or coalesce(length(trim(item->>'body')),0) not between 1 and 3000 then raise exception 'INVALID';end if;
   if target is null then
    insert into public.message_templates(name,body) values(trim(item->>'name'),trim(item->>'body')) returning * into tpl;
   else
    update public.message_templates set body=trim(item->>'body') where id=target and version=ver returning * into tpl;
    if not found then raise exception 'STALE';end if;
   end if;
   return to_jsonb(tpl);
 end if;
 if target is not null then
   select * into old_c from public.customers where id=target and version=ver for update;
   if not found or (old_c.deleted_at is not null) is distinct from (entity='restore') then raise exception 'STALE';end if;
   select due_on into previous_day from public.crm_followups where customer_id=target and completed_at is null;
 elsif entity<>'save' then raise exception 'INVALID';
 end if;
 if entity='save' then
   c.name:=trim(item->>'name'); c.whatsapp:=nullif(trim(item->>'whatsapp'),'');
   c.stage:=item->>'stage'; c.priority:=nullif(item->>'priority',''); c.segment:=item->>'segment';
   c.do_not_contact:=coalesce((item->>'do_not_contact')::boolean,false) or c.stage='Blokir';
   d:=coalesce(item->'details','{}'::jsonb);
   if coalesce(length(c.name),0) not between 2 and 140 or (c.whatsapp is not null and c.whatsapp !~ '^628[0-9]{7,11}$')
     or coalesce(c.stage,'') not in ('Baru','Dihubungi','Merespons','Potensial','Permintaan sampel','Penawaran','Negosiasi','Deal','Produksi','Selesai','Gagal','Blokir')
     or coalesce(c.segment,'') not in ('retail','seragam','suvenir','workshop','travel agent','reseller','b2b','kontak')
     or jsonb_typeof(d)<>'object' or exists(select from jsonb_each(d) where key not in
      ('organization','pic','role','instagram','email','address','city','province','source','product','quantity','potential','last','annual','agenda','notes')
      or jsonb_typeof(value) not in ('string','null') or length(value#>>'{}')>3000)
     or coalesce(d->>'potential','') !~ '^[0-9]{0,13}$' or coalesce(d->>'quantity','') !~ '^[0-9]{0,9}$'
     then raise exception 'INVALID';end if;
   perform nullif(d->>'annual','')::date, nullif(d->>'last','')::date;
   next_day:=previous_day;
   if item->>'manual'='true' then next_day:=nullif(item->>'next','')::date;
   elsif c.stage is distinct from old_c.stage then
    next_day:=case c.stage when 'Dihubungi' then today+3 when 'Penawaran' then today+7
     when 'Gagal' then null when 'Selesai' then null when 'Deal' then null else previous_day end;
   end if;
   if c.do_not_contact then next_day:=null;end if;
   if target is null then
     insert into public.customers(name,whatsapp,segment,priority,stage,details,do_not_contact)
     values(c.name,c.whatsapp,c.segment,c.priority,c.stage,d,c.do_not_contact) returning * into c;
     note:='Prospek dibuat · '||c.stage;
   else
     update public.customers set name=c.name,whatsapp=c.whatsapp,segment=c.segment,priority=c.priority,stage=c.stage,details=d,do_not_contact=c.do_not_contact where id=target returning * into c;
     select string_agg(key,', ' order by key) into changed from jsonb_each(to_jsonb(c)-array['details','updated_at','version']||d)
       where value is distinct from ((to_jsonb(old_c)||old_c.details)->key);
     note:=case when c.stage<>old_c.stage then old_c.stage||' → '||c.stage||'. ' else '' end ||'Diperbarui · '||coalesce(changed,'jadwal atau catatan');
   end if;
   if previous_day is distinct from next_day then
    update public.crm_followups set completed_at=now() where customer_id=c.id and completed_at is null;
    if next_day is not null then insert into public.crm_followups(customer_id,due_on) values(c.id,next_day);end if;
    note:=note||' · Jadwal '||coalesce(next_day::text,'dihentikan');
   end if;
 elsif entity in ('trash','restore') then
   update public.customers set deleted_at=case when entity='trash' then now() end where id=target returning * into c;
   note:=case when entity='trash' then 'Dipindahkan ke sampah' else 'Dipulihkan dari sampah' end;
 elsif entity='done' then
   if previous_day is null or old_c.do_not_contact or old_c.stage='Blokir' then raise exception 'INVALID';end if;
   update public.crm_followups set completed_at=now() where customer_id=target and completed_at is null;
   update public.customers set details=jsonb_set(details,'{last}',to_jsonb(today)) where id=target returning * into c;
   note:='Tindak lanjut selesai · '||previous_day;
 elsif entity='note' then
   note:=trim(item->>'notes');
   if coalesce(length(note),0) not between 1 and 3000 then raise exception 'INVALID';end if;
   event_day:=nullif(item->>'date','')::date;
   if event_day>today then raise exception 'INVALID';end if;
   if event_day is not null then note:=event_day::text||' · '||note; end if;
   update public.customers set details=case when event_day is null then details else jsonb_set(details,'{last}',to_jsonb(greatest(event_day,nullif(details->>'last','')::date))) end where id=target returning * into c;
 else
   ref:=trim(item->>'reference'); event_day:=(item->>'date')::date;amount:=(item->>'realized')::bigint;
   if coalesce(length(ref),0) not between 1 and 100 or event_day is null or event_day>today or coalesce(amount,0) not between 1 and 9999999999999 then raise exception 'INVALID';end if;
   insert into public.deals(customer_id,reference,realized,won_at) values(target,ref,amount,(event_day+time '12:00') at time zone 'Asia/Jakarta');
   update public.customers set stage=case when stage in ('Produksi','Selesai','Blokir') then stage else 'Deal' end where id=target returning * into c;
   update public.crm_followups set completed_at=now() where customer_id=target and completed_at is null;
   note:='Transaksi berhasil · '||ref||' · Rp'||amount||case when c.stage<>old_c.stage then ' · '||old_c.stage||' → Deal' else '' end;
 end if;
 insert into public.crm_activities(customer_id,kind,notes) values(c.id,case entity when 'note' then 'Interaksi' when 'deal' then 'Transaksi' else 'Riwayat' end,note);
 return jsonb_build_object('id',c.id,'version',c.version);
end $$;
create function public.crm_write(entity text,item jsonb) returns jsonb language sql security invoker set search_path='' as $$ select private.crm_apply(entity,item) $$;
revoke all on function public.crm_write(text,jsonb),private.crm_apply(text,jsonb),public.crm_read() from public,anon,authenticated;
grant execute on function public.crm_write(text,jsonb),private.crm_apply(text,jsonb),public.crm_read() to authenticated;
