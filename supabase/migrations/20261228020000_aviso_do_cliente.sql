-- Etapa 73 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
-- etapas 73 a 79 no automático"): o aviso do pedido no celular do cliente, com o app fechado.
-- Nada é apagado nem renomeado: nenhuma linha muda.

-- 1. Os avisos com o app fechado aceitam também o celular do cliente.
alter table public.push_subscriptions drop constraint if exists push_subscriptions_area_check;
alter table public.push_subscriptions
  add constraint push_subscriptions_area_check check (area in ('loja', 'entregador', 'cliente'));

-- 2. O mesmo celular pode ter o aviso da loja (ou do entregador) e o do cliente: cada área tem a
-- sua linha. A chave passa a ser o celular e a área (as linhas de hoje continuam iguais).
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'push_subscriptions_pkey' and conrelid = 'public.push_subscriptions'::regclass
      and array_length(conkey, 1) = 1
  ) then
    alter table public.push_subscriptions drop constraint push_subscriptions_pkey;
    alter table public.push_subscriptions
      add constraint push_subscriptions_pkey primary key (endpoint, area);
  end if;
end;
$$;

-- 3. Quando o pedido muda de etapa, o banco pede à função de avisos que mande também para o
-- cliente. A função confere o pedido de novo e escolhe a frase (aceito, pronto para buscar,
-- saiu, chegou, entregue, recusado e o cancelado pela loja). O cancelado pelo próprio cliente
-- (ainda em Aguardando a loja) não avisa. O pedido novo e o chamado continuam iguais, e os
-- dados de teste continuam sem avisar.
create or replace function public.push_for_order()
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
  if tg_op = 'UPDATE' and new.customer_id is not null
    and new.status is distinct from old.status
    and (new.status in ('aceito', 'saiu', 'chegou', 'entregue', 'recusado')
      or (new.status = 'pronto' and coalesce(new.data ->> 'pickup', '') = 'true')
      or (new.status = 'cancelado' and old.status <> 'aguardando')) then
    perform net.http_post(
      url := url,
      body := jsonb_build_object('number', new.number, 'kind', 'cliente', 'status', new.status),
      headers := '{"Content-Type": "application/json"}'::jsonb
    );
  end if;
  return new;
end;
$$;
