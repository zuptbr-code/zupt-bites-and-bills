-- Polimento 72 (seção 12, item 72; aprovado pelo dono em 27/12/2026): Cheguei na loja. No pedido
-- de retirada, o cliente avisa que chegou; o Painel da loja mostra "O cliente chegou" e a loja
-- toca "Vi, já vou entregar", que manda ao cliente o aviso "A loja viu que você chegou".
-- Primeiro no banco de teste ("zupt-teste"), depois no de verdade ("zupt"), os dois da
-- organização "zupt". Só acrescenta: duas funções novas; nada é apagado nem renomeado, e a
-- função que grava o pedido (save_order) não muda. Cada aviso vale uma vez por pedido, e só
-- enquanto o pedido de retirada está Aceito, Preparando ou Pronto para buscar.

create or replace function public.pickup_arrived(p_number integer)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders%rowtype;
begin
  select * into o from public.orders where number = p_number for update;
  if not found or o.customer_id is distinct from auth.uid()
     or not coalesce((o.data ->> 'pickup')::boolean, false) then
    raise exception 'não permitido';
  end if;
  if o.status not in ('aceito', 'preparando', 'pronto') then
    return 'mudou';
  end if;
  if o.data ? 'arrivedAt' then
    return 'ok';
  end if;
  update public.orders
    set data = data || jsonb_build_object(
          'arrivedAt', to_char(now() at time zone 'America/Sao_Paulo', 'HH24:MI')),
        updated_at = now()
    where number = p_number;
  return 'ok';
end;
$$;

create or replace function public.pickup_arrival_seen(p_number integer)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders%rowtype;
  at_br text := to_char(now() at time zone 'America/Sao_Paulo', 'HH24:MI');
begin
  select * into o from public.orders where number = p_number for update;
  if not found or not private.owns_store(o.store_slug)
     or not coalesce((o.data ->> 'pickup')::boolean, false)
     or not (o.data ? 'arrivedAt') then
    raise exception 'não permitido';
  end if;
  if o.status not in ('aceito', 'preparando', 'pronto') then
    return 'mudou';
  end if;
  if o.data ? 'arrivalSeenAt' then
    return 'ok';
  end if;
  update public.orders
    set data = data || jsonb_build_object('arrivalSeenAt', at_br),
        updated_at = now()
    where number = p_number;
  if o.customer_id is not null then
    insert into public.notices (user_id, id, data, read)
    values (o.customer_id, p_number || '-chegada-vista', jsonb_build_object(
      'id', p_number || '-chegada-vista',
      'group', 'Hoje',
      'title', 'A loja viu que você chegou',
      'text', 'Aguarde na loja. Na hora de pegar, diga o código do pedido.',
      'when', at_br,
      'icon', 'z',
      'opens', 'pedido',
      'orderNumber', p_number::text,
      'unread', true), false)
    on conflict (user_id, id) do update
      set data = excluded.data, read = false, created_at = now();
  end if;
  return 'ok';
end;
$$;

revoke all on function public.pickup_arrived(integer) from public, anon;
revoke all on function public.pickup_arrival_seen(integer) from public, anon;
grant execute on function public.pickup_arrived(integer) to authenticated;
grant execute on function public.pickup_arrival_seen(integer) to authenticated;
