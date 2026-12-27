-- Polimento 65 (pedido do dono, 26/12/2026): bloqueio pela Zupt. No Painel da Zupt, o dono
-- bloqueia um cliente em todas as lojas (em caso de fraude), sempre com o motivo, e desbloqueia
-- quando quiser. Vale pelo celular confirmado, como o bloqueio da loja (Polimento 64).
-- Primeiro no banco de teste ("zupt-teste"), depois no de verdade ("zupt"), os dois da
-- organização "zupt". Só acrescenta: uma tabela nova, vazia, e as suas funções; a conferência
-- do bloqueio (private.blocked_at_store) passa a olhar também esta tabela. Nada é apagado nem
-- renomeado. Desbloquear não apaga a linha: ela fica com a data do desbloqueio.

create table if not exists public.zupt_blocks (
  id bigint generated always as identity primary key,
  -- O celular confirmado do cliente, só com os números e sem o 55 do Brasil.
  phone text not null check (phone ~ '^[0-9]{10,11}$'),
  customer_name text not null default '' check (char_length(customer_name) <= 80),
  reason text not null check (reason in ('fraude', 'trote', 'calote', 'ameaca', 'outro')),
  note text not null default '' check (char_length(note) <= 200),
  order_number integer,
  blocked_at timestamptz not null default now(),
  blocked_by uuid default auth.uid() references auth.users (id) on delete set null,
  unblocked_at timestamptz,
  constraint zupt_blocks_outro_escrito check (reason <> 'outro' or btrim(note) <> '')
);
create unique index if not exists zupt_blocks_um_por_celular
  on public.zupt_blocks (phone) where unblocked_at is null;
create index if not exists zupt_blocks_blocked_by on public.zupt_blocks (blocked_by);

alter table public.zupt_blocks enable row level security;
-- Só a Zupt vê. Ninguém grava direto: só pelas funções.
drop policy if exists "a Zupt vê os bloqueios dela" on public.zupt_blocks;
create policy "a Zupt vê os bloqueios dela" on public.zupt_blocks
  for select to authenticated
  using (private.is_dono());
revoke all on public.zupt_blocks from public, anon, authenticated;
grant select on public.zupt_blocks to authenticated;

-- Se o cliente está bloqueado nessa loja: pela loja (Polimento 64) ou pela Zupt, em todas.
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
  ) or exists (
    select 1 from public.zupt_blocks z
    where z.unblocked_at is null and z.phone = private.confirmed_phone_of(p_customer)
  )
$$;
revoke all on function private.blocked_at_store(text, uuid) from public, anon, authenticated;

-- Bloquear em todas as lojas: só a Zupt, a partir de um pedido, com o motivo.
create or replace function public.zupt_block_customer(p_number integer, p_reason text, p_note text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_customer uuid;
  v_name text;
  v_phone text;
  v_note text := btrim(coalesce(p_note, ''));
  v_id bigint;
begin
  if not private.is_dono() then
    raise exception 'só a Zupt';
  end if;
  select o.customer_id, coalesce(c.customer ->> 'name', '')
    into v_customer, v_name
  from public.orders o left join public.order_contacts c on c.number = o.number
  where o.number = p_number;
  if coalesce(p_reason, '') not in ('fraude', 'trote', 'calote', 'ameaca', 'outro') then
    raise exception 'motivo inválido';
  end if;
  if p_reason = 'outro' and v_note = '' then
    raise exception 'escreva o motivo';
  end if;
  v_phone := private.confirmed_phone_of(v_customer);
  if v_phone is null then
    raise exception 'sem celular confirmado';
  end if;
  update public.zupt_blocks
    set reason = p_reason, note = left(v_note, 200), order_number = p_number,
        blocked_at = now(), blocked_by = auth.uid()
  where phone = v_phone and unblocked_at is null
  returning id into v_id;
  if v_id is null then
    insert into public.zupt_blocks (phone, customer_name, reason, note, order_number)
    values (v_phone, left(v_name, 80), p_reason, left(v_note, 200), p_number)
    returning id into v_id;
  end if;
  return v_id;
end;
$$;
revoke all on function public.zupt_block_customer(integer, text, text) from public, anon;
grant execute on function public.zupt_block_customer(integer, text, text) to authenticated;

-- Desbloquear: só a Zupt; a linha fica, com a data do desbloqueio.
create or replace function public.zupt_unblock_customer(p_id bigint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_dono() then
    return false;
  end if;
  update public.zupt_blocks z
    set unblocked_at = now()
  where z.id = p_id and z.unblocked_at is null;
  return found;
end;
$$;
revoke all on function public.zupt_unblock_customer(bigint) from public, anon;
grant execute on function public.zupt_unblock_customer(bigint) to authenticated;

-- Para a sacola do cliente: quem não deixa ele pedir nessa loja, sem o motivo. 'zupt' (em
-- todas as lojas), 'loja' (só nessa) ou nada. O aviso muda: com a Zupt, nenhuma loja recebe.
create or replace function public.my_block(p_slug text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when auth.uid() is null then null
    when exists (
      select 1 from public.zupt_blocks z
      where z.unblocked_at is null and z.phone = private.confirmed_phone_of(auth.uid())
    ) then 'zupt'
    when private.blocked_at_store(p_slug, auth.uid()) then 'loja'
  end
$$;
revoke all on function public.my_block(text) from public, anon;
grant execute on function public.my_block(text) to authenticated;
