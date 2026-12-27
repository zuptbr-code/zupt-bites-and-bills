-- Polimento 68 (seção 12, item 68; pedido do dono em 27/12/2026): retirada na loja, o pedido.
-- Primeiro no banco de teste ("zupt-teste"), depois no de verdade ("zupt"), os dois da
-- organização "zupt". Nada é apagado nem renomeado: a lista das mudanças de etapa ganha uma
-- linha, e uma trava nova confere os pedidos de retirada.
--
-- 1. A loja passa de "Pronto para buscar" (pronto) a "Retirado" (entregue), com o código do
--    pedido conferido como na entrega (a mesma conta de save_order). As mesmas mudanças de
--    src/lib/orders.ts ("moves"); um teste confere.
create or replace function private.order_move_ok(p_from text, p_to text, p_actor text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select (p_from, p_to, p_actor) in (
    -- moves:início
    ('aguardando', 'aceito', 'loja'),
    ('aguardando', 'recusado', 'loja'),
    ('aguardando', 'cancelado', 'cliente'),
    ('aceito', 'preparando', 'loja'),
    ('preparando', 'pronto', 'loja'),
    ('pronto', 'saiu', 'loja'),
    ('pronto', 'saiu', 'entregador'),
    ('saiu', 'chegou', 'loja'),
    ('saiu', 'chegou', 'entregador'),
    ('chegou', 'entregue', 'loja'),
    ('chegou', 'entregue', 'entregador'),
    ('pronto', 'entregue', 'loja'),
    ('aceito', 'cancelado', 'loja'),
    ('preparando', 'cancelado', 'loja'),
    ('pronto', 'cancelado', 'loja'),
    ('saiu', 'cancelado', 'loja'),
    ('chegou', 'cancelado', 'loja')
    -- moves:fim
  )
$$;

-- 2. A trava da retirada: o pedido de retirada nunca sai com entregador nem chama entregador,
--    e só o pedido de retirada passa direto de "pronto" a "entregue".
create or replace function private.guard_pickup()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  pickup boolean := coalesce((old.data ->> 'pickup')::boolean, false);
begin
  if new.status is distinct from old.status then
    if old.status = 'pronto' and new.status = 'entregue' and not pickup then
      raise exception 'não permitido';
    end if;
    if pickup and new.status in ('saiu', 'chegou') then
      raise exception 'não permitido';
    end if;
  end if;
  if pickup and coalesce(new.data -> 'called', '"ninguem"'::jsonb) <> '"ninguem"'::jsonb then
    raise exception 'não permitido';
  end if;
  -- Retirada ou entrega é escolhido no pedido e não muda depois.
  if (new.data -> 'pickup') is distinct from (old.data -> 'pickup') then
    raise exception 'não permitido';
  end if;
  return new;
end;
$$;
revoke execute on function private.guard_pickup() from public;

create trigger guard_pickup before update on public.orders
  for each row execute function private.guard_pickup();
