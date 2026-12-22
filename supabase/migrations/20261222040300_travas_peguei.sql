-- Etapa 55 (S1): "quem pegar primeiro leva". Quando dois entregadores tocam em "Peguei o pedido"
-- juntos, o que chegou depois já não vê o pedido (ele é do outro). O banco responde "o pedido
-- mudou" para ele, e não "não permitido", para o app dizer que outro entregador já pegou.
create or replace function public.save_order(
  p_number integer, p_patch jsonb, p_from text, p_actor text, p_code text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
  next_status text;
  why text := '';
  mine text;
begin
  if p_actor not in ('cliente', 'loja', 'entregador', 'dono') then
    raise exception 'não permitido';
  end if;
  if not private.can_see_order(p_number) then
    mine := private.my_courier_phone();
    if p_actor = 'entregador' and mine is not null and exists (
      select 1 from public.orders o
      where o.number = p_number and o.status <> p_from
        and exists (select 1 from public.store_couriers
                    where store_slug = o.store_slug and phone_digits = mine)
        and exists (select 1 from public.courier_links
                    where store_slug = o.store_slug and phone_digits = mine
                      and state = 'vinculado')
    ) then
      return 'mudou';
    end if;
    raise exception 'não permitido';
  end if;
  select status into current_status from public.orders where number = p_number for update;
  next_status := coalesce(p_patch ->> 'status', current_status);
  if next_status <> current_status and current_status <> p_from then
    return 'mudou';
  end if;
  if next_status = 'entregue' and next_status <> current_status
     and coalesce(p_patch ->> 'noCodeReason', '') = ''
     and coalesce(p_code, '') <> coalesce(
       (select code from public.order_codes where number = p_number), '') then
    return 'codigo';
  end if;
  update public.orders
    set data = data || (p_patch - 'deliveryCode' - 'otherCustomer' - 'number'),
        status = next_status,
        updated_at = now()
    where number = p_number;
  if next_status <> current_status then
    why := coalesce(case next_status
      when 'recusado' then p_patch ->> 'refusalReason'
      when 'cancelado' then p_patch ->> 'cancelReason'
      when 'entregue' then p_patch ->> 'noCodeReason'
    end, '');
    insert into public.order_events (number, status, actor, reason)
    values (p_number, next_status, p_actor, why);
  end if;
  return 'ok';
end;
$$;
