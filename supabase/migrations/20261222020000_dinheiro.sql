-- Etapa 53 (B5): o dinheiro da Zupt no banco de TESTE (projeto "zupt-teste", organização "zupt").
-- Plano: docs/plano-banco.md, Etapa 53. Só ganha tabelas; nada é apagado ou renomeado.
-- O fechamento do mês continua calculado pelo app, a partir dos pedidos do banco. As regras
-- próprias de cada loja já estão em public.stores (billing, Etapa 50); as avaliações e as notas
-- que o dono tirou, com o motivo, já estão nos pedidos (Etapa 51).

-- As configurações do dono (tela 52) e a regra geral de cobrança, com o histórico das mudanças
-- (cada mudança vale a partir de um mês) e o teste grátis. Uma linha só.
create table public.owner_settings (
  id boolean primary key default true check (id),
  pix_key text not null default '',
  receiver text not null default '',
  due_day integer not null default 10 check (due_day between 1 and 28),
  billing jsonb not null,
  updated_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

-- O que aconteceu com o fechamento de cada loja em cada mês: "Avisar que paguei" (o dia em que
-- a loja avisou) e "Recebida" (a forma, o dia e o vencimento). O valor vem sempre dos pedidos.
create table public.commission_records (
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  informed text,
  received jsonb,
  updated_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (store_slug, month)
);

-- Os lançamentos feitos à mão pelo dono (as comissões recebidas entram sozinhas, pelo app).
create table public.ledger_entries (
  id text primary key,
  kind text not null check (kind in ('entrada', 'saida')),
  description text not null,
  cents integer not null check (cents > 0),
  day text not null,
  category text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.owner_settings enable row level security;
alter table public.commission_records enable row level security;
alter table public.ledger_entries enable row level security;

-- A regra geral vale para todos (o pedido guarda a porcentagem do dia); só o dono muda.
create policy "todos veem a regra geral e a chave Pix" on public.owner_settings
  for select to anon, authenticated using (true);
create policy "o dono muda as configurações" on public.owner_settings
  for all to authenticated using (public.is_dono()) with check (public.is_dono());

-- A loja vê e avisa nos seus fechamentos; o dono vê todos e marca como recebida.
create policy "a loja e o dono veem os fechamentos" on public.commission_records
  for select to authenticated using (public.owns_store(store_slug) or public.is_dono());
create policy "a loja e o dono mudam os fechamentos" on public.commission_records
  for all to authenticated
  using (public.owns_store(store_slug) or public.is_dono())
  with check (public.owns_store(store_slug) or public.is_dono());

create policy "só o dono vê e faz lançamentos" on public.ledger_entries
  for all to authenticated using (public.is_dono()) with check (public.is_dono());

grant select on public.owner_settings to anon, authenticated;
grant insert, update on public.owner_settings to authenticated;
grant select, insert, update, delete on public.commission_records, public.ledger_entries
  to authenticated;

-- Os exemplos do dinheiro, feitos pelo app com a data de hoje.
create function public.seed_test_money(p_money jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((select value from public.app_settings where key = 'banco_de_teste'), 'false'::jsonb)
    <> 'true'::jsonb then
    raise exception 'só no banco de teste';
  end if;
  delete from public.owner_settings where true;
  delete from public.commission_records where true;
  delete from public.ledger_entries where true;
  insert into public.owner_settings (pix_key, receiver, due_day, billing)
  select pix_key, receiver, due_day, billing
  from jsonb_populate_record(null::public.owner_settings, p_money -> 'settings');
  insert into public.commission_records (store_slug, month, informed, received)
  select store_slug, month, informed, received
  from jsonb_populate_recordset(null::public.commission_records, p_money -> 'commissions')
  where store_slug in (select slug from public.stores);
  insert into public.ledger_entries (id, kind, description, cents, day, category)
  select id, kind, description, cents, day, category
  from jsonb_populate_recordset(null::public.ledger_entries, p_money -> 'entries');
end;
$$;

-- "Recarregar dados de teste": agora também o dinheiro da Zupt.
create function public.reload_test_data(
  p_orders jsonb, p_notices jsonb, p_notices_email text, p_couriers jsonb, p_money jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_dono() then
    raise exception 'só o dono';
  end if;
  perform public.seed_test_accounts();
  perform public.seed_test_catalog();
  perform public.seed_test_orders(p_orders, p_notices, p_notices_email);
  perform public.seed_test_couriers(p_couriers);
  perform public.seed_test_money(p_money);
end;
$$;

-- Ao vivo: "Avisar que paguei", "Recebida", os lançamentos e as configurações aparecem nos
-- outros aparelhos na hora.
alter publication supabase_realtime add table public.owner_settings, public.commission_records,
  public.ledger_entries;

revoke execute on function public.seed_test_money(jsonb) from public, anon, authenticated;
revoke execute on function public.reload_test_data(jsonb, jsonb, text, jsonb, jsonb)
  from public, anon;
grant execute on function public.reload_test_data(jsonb, jsonb, text, jsonb, jsonb)
  to authenticated;
