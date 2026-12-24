-- Only a user created pre-confirmed by Auth administration can consume a pending owner slot.
create table private.pending_owner (
 singleton boolean primary key default true check(singleton), email text not null unique
);
revoke all on private.pending_owner from public,anon,authenticated;
alter table private.pending_owner enable row level security;
create policy owner_slot on private.pending_owner for all to postgres using(true) with check(true);
create function private.accept_owner() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null and new.raw_app_meta_data->>'provider'='email'
    and not exists (select from private.admin_roles) then
   delete from private.pending_owner where email=lower(new.email);
   if found then
     insert into private.admin_roles(user_id) values(new.id);
     insert into private.audit_logs(actor,entity,record_id,operation) values(new.id,'admin_roles',new.id::text,'INITIAL_OWNER');
   end if;
 end if;
 return new;
end $$;
revoke all on function private.accept_owner() from public,anon,authenticated;
create trigger hans_owner_on_create after insert on auth.users for each row execute function private.accept_owner();
