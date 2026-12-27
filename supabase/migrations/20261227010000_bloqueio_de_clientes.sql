-- Polimento 64 (pedido do dono, 26/12/2026): bloquear cliente na loja. No pedido, a loja
-- bloqueia o cliente, sempre com o motivo (trote, calote, ameaça ou outro, escrito). O bloqueio
-- vale pelo celular confirmado do cliente e só nessa loja: o banco recusa o pedido dele ali, e
-- ele continua podendo pedir nas outras lojas. A loja vê a lista e desbloqueia quando quiser.
-- Primeiro no banco de teste ("zupt-teste"), depois no de verdade ("zupt"), os dois da
-- organização "zupt". Só acrescenta: uma tabela nova, vazia, as suas funções e uma trava na
-- entrada de pedidos novos; nada é apagado nem renomeado. Desbloquear não apaga a linha: ela
-- fica com a data do desbloqueio (o histórico da loja).

create table if not exists public.customer_blocks (
  id bigint generated always as identity primary key,
  store_slug text not null references public.stores (slug) on delete cascade,
  -- O celular confirmado do cliente, só com os números e sem o 55 do Brasil.
  phone text not null check (phone ~ '^[0-9]{10,11}$'),
  customer_name text not null default '' check (char_length(customer_name) <= 80),
  reason text not null check (reason in ('trote', 'calote', 'ameaca', 'outro')),
  note text not null default '' check (char_length(note) <= 200),
  order_number integer,
  blocked_at timestamptz not null default now(),
  blocked_by uuid default auth.uid() references auth.users (id) on delete set null,
  unblocked_at timestamptz,
  constraint customer_blocks_outro_escrito check (reason <> 'outro' or btrim(note) <> '')
);
create unique index if not exists customer_blocks_um_por_loja
  on public.customer_blocks (store_slug, phone) where unblocked_at is null;
create index if not exists customer_blocks_blocked_by on public.customer_blocks (blocked_by);

alter table public.customer_blocks enable row level security;
-- A loja vê só os bloqueios dela; a Zupt vê todos. Ninguém grava direto: só pelas funções.
drop policy if exists "a loja vê os seus bloqueios" on public.customer_blocks;
create policy "a loja vê os seus bloqueios" on public.customer_blocks
  for select to authenticated
  using (
    private.owns_store(customer_blocks.store_slug) or private.is_dono()
  );
revoke all on public.customer_blocks from public, anon, authenticated;
grant select on public.customer_blocks to authenticated;

-- O celular confirmado de uma conta, como private.confirmed_phone(), para qualquer conta.
create or replace function private.confirmed_phone_of(p_user uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select nullif(regexp_replace(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), '^55', ''), '')
  from auth.users
  where id = p_user and phone_confirmed_at is not null
$$;
revoke all on function private.confirmed_phone_of(uuid) from public, anon, authenticated;

-- Se o cliente está bloqueado nessa loja (pelo celular confirmado).
create or replace function private.blocked_at_store(p_slug text, p_customer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.customer_blocks b
    where b.store_slug = p_slug and b.unblocked_at is null
      and b.phone = private.confirmed_phone_of(p_customer)
  )
$$;
revoke all on function private.blocked_at_store(text, uuid) from public, anon, authenticated;

-- Bloquear: a loja dona do pedido, com o motivo. Bloquear de novo só troca o motivo.
create or replace function public.block_customer(p_number integer, p_reason text, p_note text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_slug text;
  v_customer uuid;
  v_name text;
  v_phone text;
  v_note text := btrim(coalesce(p_note, ''));
  v_id bigint;
begin
  -- O nome do cliente fica em order_contacts (Etapa 58), fora do pedido.
  select o.store_slug, o.customer_id, coalesce(c.customer ->> 'name', '')
    into v_slug, v_customer, v_name
  from public.orders o left join public.order_contacts c on c.number = o.number
  where o.number = p_number;
  if v_slug is null or not private.owns_store(v_slug) then
    raise exception 'pedido de outra loja';
  end if;
  if coalesce(p_reason, '') not in ('trote', 'calote', 'ameaca', 'outro') then
    raise exception 'motivo inválido';
  end if;
  if p_reason = 'outro' and v_note = '' then
    raise exception 'escreva o motivo';
  end if;
  v_phone := private.confirmed_phone_of(v_customer);
  if v_phone is null then
    raise exception 'sem celular confirmado';
  end if;
  update public.customer_blocks
    set reason = p_reason, note = left(v_note, 200), order_number = p_number,
        blocked_at = now(), blocked_by = auth.uid()
  where store_slug = v_slug and phone = v_phone and unblocked_at is null
  returning id into v_id;
  if v_id is null then
    insert into public.customer_blocks (store_slug, phone, customer_name, reason, note, order_number)
    values (v_slug, v_phone, left(v_name, 80), p_reason, left(v_note, 200), p_number)
    returning id into v_id;
  end if;
  return v_id;
end;
$$;
revoke all on function public.block_customer(integer, text, text) from public, anon;
grant execute on function public.block_customer(integer, text, text) to authenticated;

-- Desbloquear: a loja do bloqueio; a linha fica, com a data do desbloqueio.
create or replace function public.unblock_customer(p_id bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.customer_blocks b
    set unblocked_at = now()
  where b.id = p_id and b.unblocked_at is null and private.owns_store(b.store_slug);
  return found;
end;
$$;
revoke all on function public.unblock_customer(bigint) from public, anon;
grant execute on function public.unblock_customer(bigint) to authenticated;

-- Para a sacola do cliente: só diz se ele pode pedir nessa loja (sem o motivo).
create or replace function public.am_i_blocked(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and private.blocked_at_store(p_slug, auth.uid())
$$;
revoke all on function public.am_i_blocked(text) from public, anon;
grant execute on function public.am_i_blocked(text) to authenticated;

-- A trava: o banco recusa o pedido novo de quem está bloqueado na loja.
create or replace function private.refuse_blocked_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.customer_id is not null and private.blocked_at_store(new.store_slug, new.customer_id) then
    raise exception 'cliente bloqueado nesta loja';
  end if;
  return new;
end;
$$;
revoke all on function private.refuse_blocked_order() from public, anon, authenticated;
drop trigger if exists refuse_blocked_order on public.orders;
create trigger refuse_blocked_order
  before insert on public.orders
  for each row execute function private.refuse_blocked_order();
