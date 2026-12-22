-- Etapa 54 (B6): acabamento funcional no banco de TESTE (projeto "zupt-teste", organização "zupt").
-- Plano: docs/plano-banco.md, Etapa 54. Só ganha tabelas; nada é apagado ou renomeado.

-- Quantas mensagens de cada pedido cada lado (cliente ou loja) já viu: sai do aparelho.
create table public.chat_reads (
  number integer not null references public.orders (number) on delete cascade,
  side text not null check (side in ('cliente', 'loja')),
  seen integer not null default 0 check (seen >= 0),
  updated_at timestamptz not null default now(),
  primary key (number, side)
);
alter table public.chat_reads enable row level security;
create policy "quem participa vê o que já foi lido" on public.chat_reads
  for select to authenticated using (public.can_see_order(number));
create policy "quem participa marca o que leu" on public.chat_reads
  for all to authenticated
  using (public.can_see_order(number)) with check (public.can_see_order(number));
grant select, insert, update on public.chat_reads to authenticated;

-- Os celulares que pediram aviso com o app fechado: o Painel da loja (pedido novo) e o app do
-- entregador (chamado). Cada um cuida dos seus.
create table public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  area text not null check (area in ('loja', 'entregador')),
  keys jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create policy "cada um cuida dos seus avisos" on public.push_subscriptions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- O endereço da função que manda os avisos (no Supabase deste banco). Sem ele, nada é mandado.
insert into public.app_settings (key, value)
values ('avisos_url', '"https://ajgludnzgjplxvoaltom.supabase.co/functions/v1/avisos"'::jsonb)
on conflict (key) do update set value = excluded.value;

create extension if not exists pg_net with schema extensions;

-- Pedido novo (para a loja) e chamado (para os entregadores): o banco pede à função que mande o
-- aviso. A função confere de novo o pedido antes de mandar. Os dados de teste não avisam.
create function public.push_for_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  url text := (select value #>> '{}' from public.app_settings where key = 'avisos_url');
  kind text;
begin
  if url is null or coalesce(current_setting('zupt.dados_de_teste', true), '') = 'sim' then
    return new;
  end if;
  if tg_op = 'INSERT' and new.status = 'aguardando' then
    kind := 'novo';
  elsif tg_op = 'UPDATE' and new.status = 'pronto'
    and (new.data -> 'called') is distinct from (old.data -> 'called')
    and coalesce(new.data -> 'called', 'null'::jsonb) not in ('null'::jsonb, '"ninguem"'::jsonb) then
    kind := 'chamado';
  end if;
  if kind is not null then
    perform net.http_post(
      url := url,
      body := jsonb_build_object('number', new.number, 'kind', kind),
      headers := '{"Content-Type": "application/json"}'::jsonb
    );
  end if;
  return new;
end;
$$;

create trigger push_for_order
after insert or update on public.orders
for each row execute function public.push_for_order();

-- "Recarregar dados de teste": não manda avisos e zera o que já foi lido.
create or replace function public.reload_test_data(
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
  perform set_config('zupt.dados_de_teste', 'sim', true);
  delete from public.chat_reads where true;
  perform public.seed_test_accounts();
  perform public.seed_test_catalog();
  perform public.seed_test_orders(p_orders, p_notices, p_notices_email);
  perform public.seed_test_couriers(p_couriers);
  perform public.seed_test_money(p_money);
end;
$$;

alter publication supabase_realtime add table public.chat_reads;

revoke execute on function public.push_for_order() from public, anon, authenticated;
