-- Etapa 82 do plano do perfil do entregador (docs/plano-perfil-entregador.md): o que o cliente vê.
--
-- Durante a entrega ("Saiu para entrega" e "Chegou"), o cliente daquele pedido vê a foto do
-- entregador, o veículo e a placa (decisão D2 do dono). Depois de entregue ou cancelado, não vê
-- mais. Nada é copiado para o pedido. Só acrescenta: nenhum dado muda.

-- O pedido é do cliente que chamou, está em "saiu" ou "chegou", e o entregador dele trabalha com
-- a loja do pedido pelo app.
create or replace function private.customer_sees_courier(p_user uuid, p_number integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.orders o
    join public.courier_links l
      on l.store_slug = o.store_slug
     and l.state = 'vinculado'
     and l.phone_digits = regexp_replace(coalesce(o.data -> 'courier' ->> 'phone', ''), '\D', '', 'g')
    where o.customer_id = auth.uid()
      and o.status in ('saiu', 'chegou')
      and (p_number is null or o.number = p_number)
      and l.phone_digits = private.courier_digits_of(p_user)
  )
$$;

-- A foto, o veículo, o modelo e a placa do entregador do pedido; nada fora da entrega.
create or replace function private.order_courier_profile(p_number integer)
returns table (photo text, vehicle text, vehicle_model text, plate text)
language sql
stable
security definer
set search_path = ''
as $$
  select d.photo, d.vehicle, d.vehicle_model, d.plate
  from public.orders o
  join public.courier_profiles c
    on regexp_replace(c.phone, '\D', '', 'g')
     = regexp_replace(coalesce(o.data -> 'courier' ->> 'phone', ''), '\D', '', 'g')
  join public.courier_details d on d.user_id = c.user_id
  where o.number = p_number
    and private.customer_sees_courier(c.user_id, p_number)
$$;

create or replace function public.order_courier_profile(p_number integer)
returns table (photo text, vehicle text, vehicle_model text, plate text)
language sql
stable
security invoker
set search_path = ''
as $$ select * from private.order_courier_profile(p_number) $$;

revoke all on function public.order_courier_profile(integer) from public, anon;
grant execute on function public.order_courier_profile(integer) to authenticated;

-- A foto: também o cliente do pedido em entrega (o resto como na Etapa 80).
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
  return not p_write and (
    private.is_dono()
    or private.store_sees_courier(owner, true)
    or private.customer_sees_courier(owner, null)
  );
end;
$$;

revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;
