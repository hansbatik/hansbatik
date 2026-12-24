-- Hans Batik: initial migration for a new Supabase project
create schema private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
create table private.admin_roles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 assigned_at timestamptz not null default now()
);
alter table private.admin_roles enable row level security;
revoke all on private.admin_roles from public, anon, authenticated;
create policy role_owner_only on private.admin_roles for all to postgres using (true) with check (true);
create function private.is_admin() returns boolean language sql stable security definer set search_path=''
as $$ select exists(select from private.admin_roles a join auth.users u on u.id=a.user_id
 where a.user_id=(select auth.uid()) and u.email_confirmed_at is not null and u.deleted_at is null
 and (u.banned_until is null or u.banned_until < now())) $$;
revoke all on function private.is_admin() from public,anon,authenticated;
grant execute on function private.is_admin() to authenticated;
create function public.am_i_admin() returns boolean language sql stable security invoker set search_path=''
as $$ select private.is_admin() $$;
revoke all on function public.am_i_admin() from public,anon;
grant execute on function public.am_i_admin() to authenticated;

create table public.profiles(id uuid primary key references auth.users on delete cascade, display_name text not null);
create table public.site_settings(id boolean primary key default true check(id), content jsonb not null default '{}');
create table public.categories(id uuid primary key default gen_random_uuid(),name text unique not null,slug text unique not null,position int not null default 0,published boolean not null default false);
create table public.media(id uuid primary key default gen_random_uuid(),bucket text not null check(bucket in ('hans-public','hans-private')),path text not null,alt text not null,unique(bucket,path));
create table public.products(
 id uuid primary key default gen_random_uuid(), category_id uuid not null references public.categories on delete restrict,
 code text unique not null, slug text unique not null, name text not null, description text,
 published boolean not null default false,featured boolean not null default false,
 price_mode text not null default 'contact' check(price_mode in ('contact','fixed','from')),
 public_price bigint check(public_price>=0), availability text, details jsonb not null default '{}',
 check((price_mode='contact')=(public_price is null))
);
create index products_category on public.products(category_id,published);
create table public.product_variants(id uuid primary key default gen_random_uuid(),product_id uuid not null references public.products on delete restrict,sku text unique not null,attributes jsonb not null default '{}',price bigint check(price>=0));
create index variants_product on public.product_variants(product_id);
create table public.product_images(id uuid primary key default gen_random_uuid(),product_id uuid not null references public.products on delete restrict,media_id uuid not null references public.media on delete restrict,position int not null default 0,unique(product_id,media_id));
create index images_media on public.product_images(media_id);
create table public.customers(id uuid primary key default gen_random_uuid(),name text not null,whatsapp text unique check(whatsapp ~ '^62[0-9]{8,13}$'),segment text,priority text check(priority in ('A','B','C')),stage text not null default 'Baru',do_not_contact boolean not null default false,details jsonb not null default '{}',deleted_at timestamptz);
create table public.workshops(id uuid primary key default gen_random_uuid(),name text not null,published boolean not null default false,details jsonb not null default '{}');
create table public.packages(id uuid primary key default gen_random_uuid(),name text not null,published boolean not null default false,details jsonb not null default '{}');
create table public.package_items(id uuid primary key default gen_random_uuid(),package_id uuid not null references public.packages,product_id uuid not null references public.products,quantity int not null check(quantity>0),unique(package_id,product_id));
create index items_product on public.package_items(product_id);
create table public.quotation_requests(id uuid primary key default gen_random_uuid(),customer_id uuid not null references public.customers,package_id uuid references public.packages,request_key uuid not null unique,details jsonb not null);
create index quotes_package on public.quotation_requests(package_id);
create table public.workshop_requests(id uuid primary key default gen_random_uuid(),customer_id uuid not null references public.customers,workshop_id uuid not null references public.workshops,request_key uuid not null unique,requested_date date not null,status text not null default 'Menunggu konfirmasi admin',details jsonb not null);
create index requests_workshop on public.workshop_requests(workshop_id);
create table public.contact_requests(id uuid primary key default gen_random_uuid(),customer_id uuid references public.customers,request_key uuid not null unique,message text not null);
create table public.crm_activities(id uuid primary key default gen_random_uuid(),customer_id uuid not null references public.customers,notes text not null);
create table public.crm_followups(id uuid primary key default gen_random_uuid(),customer_id uuid not null references public.customers,due_on date not null,completed_at timestamptz);
create index followup_schedule on public.crm_followups(due_on) where completed_at is null;
create table public.deals(id uuid primary key default gen_random_uuid(),customer_id uuid not null references public.customers,estimated bigint check(estimated>=0),realized bigint check(realized>=0),won_at timestamptz);
create table public.message_templates(id uuid primary key default gen_random_uuid(),name text not null,body text not null);
create table public.article_categories(id uuid primary key default gen_random_uuid(),name text unique not null);
create table public.articles(id uuid primary key default gen_random_uuid(),category_id uuid references public.article_categories,slug text not null unique,title text not null,body text not null,published boolean not null default false);
create index articles_category on public.articles(category_id);
create table public.portfolios(id uuid primary key default gen_random_uuid(),title text not null,consent boolean not null default false,published boolean not null default false,check(not published or consent));
create table public.testimonials(id uuid primary key default gen_random_uuid(),body text not null,consent boolean not null default false,published boolean not null default false,check(not published or consent));
create table public.faqs(id uuid primary key default gen_random_uuid(),question text not null,answer text not null,published boolean not null default false);
create table private.audit_logs(id bigint generated always as identity primary key,actor uuid,entity text not null,record_id text not null,operation text not null,at_time timestamptz not null default now());
alter table private.audit_logs enable row level security;
revoke all on private.audit_logs from public,anon,authenticated;
grant select on private.audit_logs to authenticated;
create policy audit_admin on private.audit_logs for select to authenticated using((select private.is_admin()));
create function private.stamp() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.version := old.version + 1; new.updated_at := now(); new.created_at := old.created_at;
 return new;
end $$;
create function private.log_change() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into private.audit_logs(actor,entity,record_id,operation)
 values(auth.uid(),tg_table_name,coalesce(new.id::text,old.id::text),tg_op);
 return null;
end $$;
revoke all on function private.stamp(),private.log_change() from public,anon,authenticated;
do $$
declare t text;
begin
 foreach t in array array['profiles','site_settings','categories','media','products','product_variants','product_images','customers','workshops','packages','package_items','quotation_requests','workshop_requests','contact_requests','crm_activities','crm_followups','deals','message_templates','article_categories','articles','portfolios','testimonials','faqs'] loop
  execute format('alter table public.%I add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now(), add column version bigint not null default 1',t);
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
  execute format('grant select,insert,update on public.%I to authenticated',t);
  execute format('create policy staff on public.%I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))',t);
  execute format('create trigger stamp before update on public.%I for each row execute function private.stamp()',t);
  execute format('create trigger audit after insert or update or delete on public.%I for each row execute function private.log_change()',t);
 end loop;
 foreach t in array array['quotation_requests','workshop_requests','contact_requests','crm_activities','crm_followups','deals'] loop
  execute format('create index on public.%I(customer_id)',t);
 end loop;
end $$;
grant select(id,name,slug,position,published) on public.categories to anon;
grant select(id,category_id,name,slug,code,published,featured,price_mode,public_price,availability) on public.products to anon;
create policy published_categories on public.categories for select to anon using(published);
create policy published_products on public.products for select to anon using(published and exists(select from public.categories c where c.id=category_id and c.published));
insert into public.categories(name,slug,published,position) values('Seragam Batik','seragam',true,1),('Aksesori Batik','aksesori',true,2);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('hans-public','hans-public',true,4194304,array['image/jpeg','image/png','image/webp']),
 ('hans-private','hans-private',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf']);
create policy hans_media_read on storage.objects for select to authenticated using(bucket_id in ('hans-public','hans-private') and (select private.is_admin()));
create policy hans_media_add on storage.objects for insert to authenticated with check(bucket_id in ('hans-public','hans-private') and (select private.is_admin()));
