-- Etapa 80 do plano do perfil do entregador (docs/plano-perfil-entregador.md, aprovado pelo dono em
-- 28/12/2026: "Sim, pode começar o plano do perfil do entregador com as recomendações").
--
-- A foto, o veículo (com o modelo e a cor) e a placa do entregador, e a chave Pix dele, para as lojas
-- pagarem. Só acrescenta: o cadastro de hoje (courier_profiles) não muda, e nenhum dado existente muda.
--
-- Quem vê:
--   - a foto e o veículo: o próprio entregador, a Zupt, as lojas onde ele trabalha pelo app ("No app":
--     ele aceitou e está na lista da loja) e as lojas que receberam o pedido dele para entrar. Com o
--     convite ainda sem resposta, a loja não vê;
--   - a chave Pix: o próprio entregador, a Zupt e só as lojas onde ele trabalha pelo app.
-- As fotos ficam num lugar fechado ("entregadores"), uma pasta por entregador.

-- 1. O perfil: foto, veículo, modelo e cor, placa.
create table if not exists public.courier_details (
  user_id uuid primary key references auth.users (id) on delete cascade,
  photo text check (photo is null or split_part(photo, '/', 1) = user_id::text),
  vehicle text check (vehicle is null or vehicle in ('moto', 'bicicleta', 'carro', 'a-pe')),
  vehicle_model text check (vehicle_model is null or char_length(vehicle_model) between 1 and 40),
  plate text check (plate is null or plate ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
  updated_at timestamptz not null default now(),
  -- A placa só com moto ou carro, e moto ou carro sempre com a placa.
  constraint courier_details_placa check (
    (vehicle in ('moto', 'carro')) = (plate is not null)
  ),
  -- A pé, sem modelo.
  constraint courier_details_a_pe check (vehicle is distinct from 'a-pe' or vehicle_model is null)
);

-- 2. A chave Pix, à parte (a lista de quem lê é menor).
create table if not exists public.courier_pix (
  user_id uuid primary key references auth.users (id) on delete cascade,
  pix_key text not null check (char_length(pix_key) between 1 and 77 and pix_key = btrim(pix_key)),
  updated_at timestamptz not null default now()
);

-- 3. As regras de quem vê, num lugar só.
create or replace function private.courier_digits_of(p_user uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select nullif(regexp_replace(phone, '\D', '', 'g'), '')
  from public.courier_profiles where user_id = p_user
$$;

-- A loja de quem chamou trabalha com o entregador pelo app (ou, com p_requests, recebeu o pedido
-- dele para entrar).
create or replace function private.store_sees_courier(p_user uuid, p_requests boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.courier_links l
    join public.store_couriers sc
      on sc.store_slug = l.store_slug and sc.phone_digits = l.phone_digits
    where l.phone_digits = private.courier_digits_of(p_user)
      and l.state = 'vinculado'
      and private.owns_store(l.store_slug)
  ) or (p_requests and exists (
    select 1 from public.courier_requests r
    where r.phone_digits = private.courier_digits_of(p_user)
      and private.owns_store(r.store_slug)
  ))
$$;

alter table public.courier_details enable row level security;
alter table public.courier_pix enable row level security;

drop policy if exists "o seu perfil de entregador" on public.courier_details;
create policy "o seu perfil de entregador" on public.courier_details
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.courier_profiles c where c.user_id = (select auth.uid()))
  );
drop policy if exists "a loja e a zupt veem o perfil" on public.courier_details;
create policy "a loja e a zupt veem o perfil" on public.courier_details
  for select to authenticated
  using (private.is_dono() or private.store_sees_courier(user_id, true));

drop policy if exists "a sua chave pix" on public.courier_pix;
create policy "a sua chave pix" on public.courier_pix
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.courier_profiles c where c.user_id = (select auth.uid()))
  );
drop policy if exists "a loja onde ele trabalha e a zupt veem a chave" on public.courier_pix;
create policy "a loja onde ele trabalha e a zupt veem a chave" on public.courier_pix
  for select to authenticated
  using (private.is_dono() or private.store_sees_courier(user_id, false));

revoke all on table public.courier_details from anon, public;
revoke all on table public.courier_pix from anon, public;
grant select, insert, update, delete on table public.courier_details to authenticated;
grant select, insert, update, delete on table public.courier_pix to authenticated;

-- 4. As fotos dos entregadores: fechadas, uma pasta por entregador.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('entregadores', 'entregadores', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false;

-- A pasta é a do próprio entregador (p_write) ou de um entregador que quem chamou pode ver.
create or replace function private.courier_photo(p_name text, p_write boolean)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  folder text := split_part(p_name, '/', 1);
  owner uuid;
begin
  if folder !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  owner := folder::uuid;
  if owner = auth.uid() then
    return exists (select 1 from public.courier_profiles c where c.user_id = owner);
  end if;
  return not p_write and (private.is_dono() or private.store_sees_courier(owner, true));
end;
$$;

drop policy if exists "o entregador põe a foto dele" on storage.objects;
create policy "o entregador põe a foto dele" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'entregadores' and private.courier_photo(name, true));
drop policy if exists "o entregador troca a foto dele" on storage.objects;
create policy "o entregador troca a foto dele" on storage.objects
  for update to authenticated
  using (bucket_id = 'entregadores' and private.courier_photo(name, true))
  with check (bucket_id = 'entregadores' and private.courier_photo(name, true));
drop policy if exists "o entregador tira a foto dele" on storage.objects;
create policy "o entregador tira a foto dele" on storage.objects
  for delete to authenticated
  using (bucket_id = 'entregadores' and private.courier_photo(name, true));
drop policy if exists "quem pode ver o entregador vê a foto" on storage.objects;
create policy "quem pode ver o entregador vê a foto" on storage.objects
  for select to authenticated
  using (bucket_id = 'entregadores' and private.courier_photo(name, false));

-- 5. Excluir minha conta (entregador) apaga também o perfil e a chave Pix. O resto é igual.
create or replace function private.delete_my_account(area text)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  me uuid := auth.uid();
  digits text := private.my_courier_phone();
begin
  if me is null or area not in ('cliente', 'loja', 'entregador') then
    raise exception 'não permitido';
  end if;
  if area = 'cliente' then
    delete from public.addresses where user_id = me;
    delete from public.notices where user_id = me;
    delete from public.consents where user_id = me and kind = 'whatsapp';
    delete from public.favorite_stores where user_id = me;
    -- Os pedidos ficam com a loja (o registro dela), sem o nome, o celular e o endereço: só o
    -- bairro e a cidade.
    update public.order_contacts c
      set customer = '{"name": "Cliente", "phone": ""}'::jsonb,
          address = '',
          place = private.place_district(c.place),
          updated_at = now()
      from public.orders o
      where o.number = c.number and o.customer_id = me;
    update public.orders
      set data = data || '{"deletedAccount": true}'::jsonb,
          customer_id = null,
          updated_at = now()
      where customer_id = me;
  elsif area = 'entregador' then
    if digits is not null then
      delete from public.courier_links where phone_digits = digits;
      delete from public.courier_requests where phone_digits = digits;
    end if;
    -- Etapa 80: o perfil (foto, veículo, placa) e a chave Pix. A foto em si o app apaga antes.
    delete from public.courier_details where user_id = me;
    delete from public.courier_pix where user_id = me;
    delete from public.courier_profiles where user_id = me;
  end if;
  delete from public.push_subscriptions where user_id = me and push_subscriptions.area = delete_my_account.area;
  delete from public.user_roles where user_id = me and role = delete_my_account.area;
  if not exists (select 1 from public.user_roles where user_id = me) then
    delete from public.consents where user_id = me;
    delete from public.push_subscriptions where user_id = me;
    delete from private.sms_codes where user_id = me;
    delete from auth.users where id = me;
  end if;
end;
$function$;

-- 6. "Recarregar dados de teste": o veículo e a chave Pix de exemplo (sem foto). Só a Zupt, só no
-- banco de teste. Os valores vêm do app (src/lib/sample-data.ts).
create or replace function private.seed_test_courier_details(p_details jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  one jsonb;
  who uuid;
begin
  if coalesce((select value from public.app_settings where key = 'banco_de_teste'), 'false'::jsonb)
    <> 'true'::jsonb then
    raise exception 'só no banco de teste';
  end if;
  if not private.is_dono() then
    raise exception 'não permitido';
  end if;
  for one in select * from jsonb_array_elements(coalesce(p_details, '[]'::jsonb)) loop
    select id into who from auth.users where email = one ->> 'email';
    if who is null or not exists (select 1 from public.courier_profiles where user_id = who) then
      continue;
    end if;
    insert into public.courier_details (user_id, photo, vehicle, vehicle_model, plate, updated_at)
    values (who, null, one ->> 'vehicle', one ->> 'vehicleModel', one ->> 'plate', now())
    on conflict (user_id) do update set
      photo = null, vehicle = excluded.vehicle, vehicle_model = excluded.vehicle_model,
      plate = excluded.plate, updated_at = now();
    if coalesce(one ->> 'pixKey', '') = '' then
      delete from public.courier_pix where user_id = who;
    else
      insert into public.courier_pix (user_id, pix_key, updated_at)
      values (who, one ->> 'pixKey', now())
      on conflict (user_id) do update set pix_key = excluded.pix_key, updated_at = now();
    end if;
  end loop;
end;
$$;
create or replace function public.seed_test_courier_details(p_details jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$ select private.seed_test_courier_details(p_details) $$;

revoke all on function public.seed_test_courier_details(jsonb) from public, anon;
grant execute on function public.seed_test_courier_details(jsonb) to authenticated;
revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;
