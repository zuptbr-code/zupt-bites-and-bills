-- Etapa 49 (B1): contas e entrar de verdade. Banco de TESTE "zupt-teste".
-- Cada tabela diz de quem é cada linha (user_id). Cada pessoa lê e muda só o que é seu.
-- Os papéis (cliente, loja, entregador, dono) só mudam pelas funções abaixo: ninguém se dá o
-- papel de dono pelo app.

-- Marca de "banco de teste": "Recarregar dados de teste" só funciona com ela.
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
insert into public.app_settings (key, value) values ('banco_de_teste', 'true'::jsonb);

-- As contas de exemplo (gravadas por supabase/dados-de-teste.sql).
create table public.test_examples (
  key text primary key,
  data jsonb not null
);
alter table public.test_examples enable row level security;

-- Perfil: nome, celular e e-mail. Uma conta por pessoa (decisão C).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('cliente', 'loja', 'entregador', 'dono')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- Os endereços do cliente, com o mesmo código de hoje ("casa", "trabalho"...).
create table public.addresses (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  label text not null default '',
  street text not null default '',
  number text not null default '',
  complement text not null default '',
  district text not null default '',
  city text not null default '',
  reference text not null default '',
  position integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- O cadastro do entregador. Um celular é de um entregador só.
create table public.courier_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  phone text not null,
  available boolean not null default true,
  screen_on boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index courier_profiles_phone_key
  on public.courier_profiles ((regexp_replace(phone, '\D', '', 'g')));

-- O aceite dos avisos pelo WhatsApp, com a data.
create table public.consents (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('whatsapp')),
  accepted boolean not null,
  decided_at timestamptz not null default now(),
  primary key (user_id, kind)
);

-- Cada um lê e muda só o que é seu.
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.addresses enable row level security;
alter table public.courier_profiles enable row level security;
alter table public.consents enable row level security;

create policy "o seu perfil" on public.profiles
  for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "os seus papéis" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));
create policy "os seus endereços" on public.addresses
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "o seu cadastro de entregador" on public.courier_profiles
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "os seus aceites" on public.consents
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, insert, update, delete on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select, insert, update, delete on public.courier_profiles to authenticated;
grant select, insert, update, delete on public.consents to authenticated;

-- Conta nova: o perfil e o papel da área onde ela foi criada (nunca o de dono).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  area text := new.raw_user_meta_data ->> 'area';
begin
  insert into public.profiles (id, name, phone, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  if area in ('cliente', 'loja', 'entregador') then
    insert into public.user_roles (user_id, role) values (new.id, area)
    on conflict do nothing;
  end if;
  if area = 'entregador' then
    insert into public.courier_profiles (user_id, name, phone)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'name', ''),
      coalesce(new.raw_user_meta_data ->> 'phone', '')
    );
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Entrar numa área com uma conta que ainda não tinha o papel (só cliente ou loja).
create function public.add_my_role(area text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or area not in ('cliente', 'loja') then
    raise exception 'papel não permitido';
  end if;
  insert into public.user_roles (user_id, role) values (auth.uid(), area)
  on conflict do nothing;
end;
$$;

-- Se o celular já é de outro entregador.
create function public.courier_phone_taken(p_phone text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.courier_profiles
    where regexp_replace(phone, '\D', '', 'g') = regexp_replace(p_phone, '\D', '', 'g')
      and user_id is distinct from auth.uid()
  );
$$;

-- Uma conta que já existe vira também conta de entregador.
create function public.become_courier(p_name text, p_phone text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'sem conta';
  end if;
  insert into public.courier_profiles (user_id, name, phone)
  values (auth.uid(), p_name, p_phone)
  on conflict (user_id) do update set name = excluded.name, phone = excluded.phone,
    updated_at = now();
  insert into public.user_roles (user_id, role) values (auth.uid(), 'entregador')
  on conflict do nothing;
end;
$$;

-- "Excluir minha conta": apaga os dados daquela área. Sem nenhum papel, a conta é apagada.
create function public.delete_my_account(area text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null or area not in ('cliente', 'loja', 'entregador') then
    raise exception 'não permitido';
  end if;
  if area = 'cliente' then
    delete from public.addresses where user_id = me;
    delete from public.consents where user_id = me;
  elsif area = 'entregador' then
    delete from public.courier_profiles where user_id = me;
  end if;
  delete from public.user_roles where user_id = me and role = area;
  if not exists (select 1 from public.user_roles where user_id = me) then
    delete from auth.users where id = me;
  end if;
end;
$$;

-- Grava as contas de exemplo (senha de teste 123456), a partir de public.test_examples.
create function public.seed_test_accounts()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  account jsonb;
  address jsonb;
  uid uuid;
  pos integer;
begin
  if coalesce((select value from public.app_settings where key = 'banco_de_teste'), 'false'::jsonb)
    <> 'true'::jsonb then
    raise exception 'só no banco de teste';
  end if;
  for account in
    select jsonb_array_elements(data -> 'accounts') from public.test_examples where key = 'contas'
  loop
    select id into uid from auth.users where email = account ->> 'email';
    if uid is null then
      uid := gen_random_uuid();
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change, email_change_token_new
      ) values (
        '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
        account ->> 'email', extensions.crypt('123456', extensions.gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(),
        '', '', '', ''
      );
      insert into auth.identities (
        id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
      ) values (
        gen_random_uuid(), uid::text, uid,
        jsonb_build_object('sub', uid::text, 'email', account ->> 'email', 'email_verified', true),
        'email', now(), now(), now()
      );
    else
      update auth.users
        set encrypted_password = extensions.crypt('123456', extensions.gen_salt('bf')),
            email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
        where id = uid;
    end if;

    insert into public.profiles (id, name, phone, email)
    values (uid, account ->> 'name', account ->> 'phone', account ->> 'email')
    on conflict (id) do update set name = excluded.name, phone = excluded.phone,
      email = excluded.email, updated_at = now();

    delete from public.user_roles where user_id = uid;
    insert into public.user_roles (user_id, role)
      select uid, value from jsonb_array_elements_text(account -> 'roles');

    delete from public.addresses where user_id = uid;
    pos := 0;
    for address in select jsonb_array_elements(account -> 'addresses') loop
      insert into public.addresses (
        user_id, id, label, street, number, complement, district, city, reference, position
      ) values (
        uid, address ->> 'id', address ->> 'label', address ->> 'street', address ->> 'number',
        address ->> 'complement', address ->> 'district', address ->> 'city',
        address ->> 'reference', pos
      );
      pos := pos + 1;
    end loop;

    delete from public.consents where user_id = uid;
    delete from public.courier_profiles where user_id = uid;
    if account -> 'courier' is not null and jsonb_typeof(account -> 'courier') = 'object' then
      insert into public.courier_profiles (user_id, name, phone, available, screen_on)
      values (
        uid, account ->> 'name', account ->> 'phone',
        (account -> 'courier' ->> 'available')::boolean,
        (account -> 'courier' ->> 'screenOn')::boolean
      );
    end if;
  end loop;
end;
$$;

-- "Recarregar dados de teste" (Painel da Zupt): só o dono, só no banco de teste.
create function public.reload_test_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.user_roles where user_id = auth.uid() and role = 'dono'
  ) then
    raise exception 'só o dono';
  end if;
  perform public.seed_test_accounts();
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.seed_test_accounts() from public, anon, authenticated;
revoke execute on function public.add_my_role(text) from public, anon;
revoke execute on function public.courier_phone_taken(text) from public;
revoke execute on function public.become_courier(text, text) from public, anon;
revoke execute on function public.delete_my_account(text) from public, anon;
revoke execute on function public.reload_test_data() from public, anon;
grant execute on function public.add_my_role(text) to authenticated;
grant execute on function public.courier_phone_taken(text) to anon, authenticated;
grant execute on function public.become_courier(text, text) to authenticated;
grant execute on function public.delete_my_account(text) to authenticated;
grant execute on function public.reload_test_data() to authenticated;
