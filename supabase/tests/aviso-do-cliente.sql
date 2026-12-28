-- Etapa 73 (plano do fechamento final): teste do aviso do pedido no celular do cliente, no banco
-- de TESTE. A cada etapa do pedido, o banco pede à função de avisos que mande para o cliente
-- (aceito, pronto para buscar na retirada, saiu, chegou, entregue, recusado e o cancelado pela
-- loja); preparando, o cancelado pelo cliente e o pedido sem cliente não avisam. O pedido novo e
-- o chamado continuam como antes, e os dados de teste não avisam. O cliente guarda o aviso do
-- próprio celular, e o mesmo celular pode ter o aviso da loja e o do cliente. Tudo roda dentro de
-- uma transação desfeita no fim: nada fica gravado e nenhum aviso sai.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com',
                  'dono@exemplo.com');
grant select on quem to anon, authenticated;

-- "Bloqueado": a mudança dá erro ou não muda nenhuma linha.
create function pg_temp.bloqueado(p_teste text, p_sql text) returns void
language plpgsql as $$
declare
  linhas integer;
begin
  execute p_sql;
  get diagnostics linhas = row_count;
  insert into r (teste, ok, detalhe) values (p_teste, linhas = 0, linhas || ' linha(s)');
exception when others then
  insert into r (teste, ok, detalhe) values (p_teste, true, sqlerrm);
end;
$$;
-- "Passa": o que cada um pode fazer continua funcionando.
create function pg_temp.passa(p_teste text, p_sql text) returns void
language plpgsql as $$
declare
  linhas integer;
begin
  execute p_sql;
  get diagnostics linhas = row_count;
  insert into r (teste, ok, detalhe) values (p_teste, linhas > 0, linhas || ' linha(s)');
exception when others then
  insert into r (teste, ok, detalhe) values (p_teste, false, sqlerrm);
end;
$$;
create function pg_temp.conta(p_teste text, p_sql text, p_esperado integer) returns void
language plpgsql as $$
declare
  total integer;
begin
  execute 'select count(*) from (' || p_sql || ') x' into total;
  insert into r (teste, ok, detalhe) values (p_teste, total = p_esperado, total || ' linha(s)');
exception when insufficient_privilege then
  -- Nem pode ler a tabela: vale como nenhuma linha.
  insert into r (teste, ok, detalhe) values (p_teste, p_esperado = 0, sqlerrm);
when others then
  insert into r (teste, ok, detalhe) values (p_teste, false, sqlerrm);
end;
$$;
create function pg_temp.entra(p_email text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', (select id from quem where email = p_email), 'role', 'authenticated',
    'email', p_email)::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

-- Os pedidos que o banco mandou à função de avisos dentro deste teste.
create temp table antes on commit drop as select coalesce(max(id), 0) as id from net.http_request_queue;
create function pg_temp.avisos() returns setof jsonb
language sql as $$
  select convert_from(body, 'utf8')::jsonb from net.http_request_queue
  where id > (select id from antes) order by id
$$;
create function pg_temp.pedido_avisa(p_teste text, p_numero integer, p_kind text, p_status text,
  p_esperado integer) returns void
language plpgsql as $$
declare
  total integer;
begin
  select count(*) into total from pg_temp.avisos() a
  where (a ->> 'number')::integer = p_numero and a ->> 'kind' = p_kind
    and (p_status is null or a ->> 'status' = p_status);
  insert into r (teste, ok, detalhe) values (p_teste, total = p_esperado, total || ' aviso(s)');
end;
$$;

-- Pedidos da Marina na Cantina, criados só aqui: 99730 de entrega, 99731 de retirada, 99732 e
-- 99733 para cancelar, 99734 para recusar, 99735 sem cliente.
insert into public.orders (number, store_slug, customer_id, status, data)
values
  (99730, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'aguardando',
   '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500}'),
  (99731, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'preparando',
   '{"pickup": true, "address": "Retirada na loja", "deliveryCents": 0, "totalCents": 3000}'),
  (99732, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'aguardando',
   '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500}'),
  (99733, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'aceito',
   '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500}'),
  (99734, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'aguardando',
   '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500}'),
  (99735, 'cantina-da-nona', null, 'aguardando',
   '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500}');

-- O pedido novo continua avisando a loja (e ainda não o cliente).
select pg_temp.pedido_avisa('pedido novo: avisa a loja, como antes', 99730, 'novo', null, 1);
select pg_temp.pedido_avisa('pedido novo: o cliente ainda não', 99730, 'cliente', null, 0);

-- A entrega, etapa por etapa.
update public.orders set status = 'aceito' where number = 99730;
select pg_temp.pedido_avisa('aceito: avisa o cliente', 99730, 'cliente', 'aceito', 1);
update public.orders set status = 'preparando' where number = 99730;
select pg_temp.pedido_avisa('preparando: não avisa', 99730, 'cliente', 'preparando', 0);
update public.orders set status = 'pronto', data = data || '{"called": "ninguem"}' where number = 99730;
select pg_temp.pedido_avisa('pronto na entrega: não avisa o cliente', 99730, 'cliente', 'pronto', 0);
update public.orders set data = data || '{"called": "todos"}' where number = 99730;
select pg_temp.pedido_avisa('chamar entregador: avisa os entregadores, como antes', 99730, 'chamado', null, 1);
select pg_temp.pedido_avisa('chamar entregador: mudar só o chamado não avisa o cliente', 99730, 'cliente', null, 1);
update public.orders set status = 'saiu' where number = 99730;
select pg_temp.pedido_avisa('saiu: avisa o cliente', 99730, 'cliente', 'saiu', 1);
update public.orders set status = 'chegou' where number = 99730;
select pg_temp.pedido_avisa('chegou: avisa o cliente', 99730, 'cliente', 'chegou', 1);
update public.orders set status = 'entregue' where number = 99730;
select pg_temp.pedido_avisa('entregue: avisa o cliente', 99730, 'cliente', 'entregue', 1);
update public.orders set data = data || '{"rating": 5}' where number = 99730;
select pg_temp.pedido_avisa('mudar o pedido sem mudar a etapa: não avisa de novo', 99730, 'cliente', null, 4);

-- A retirada: pronto para buscar avisa.
update public.orders set status = 'pronto', data = data || '{"called": "ninguem"}' where number = 99731;
select pg_temp.pedido_avisa('retirada pronta: avisa o cliente', 99731, 'cliente', 'pronto', 1);
update public.orders set status = 'entregue' where number = 99731;
select pg_temp.pedido_avisa('retirada entregue: avisa o cliente', 99731, 'cliente', 'entregue', 1);

-- Cancelar e recusar.
update public.orders set status = 'cancelado' where number = 99732;
select pg_temp.pedido_avisa('o cliente cancela (Aguardando a loja): não avisa ele mesmo', 99732, 'cliente', null, 0);
update public.orders set status = 'cancelado', data = data || '{"cancelReason": "Acabou o queijo"}' where number = 99733;
select pg_temp.pedido_avisa('a loja cancela depois de aceitar: avisa o cliente', 99733, 'cliente', 'cancelado', 1);
update public.orders set status = 'recusado' where number = 99734;
select pg_temp.pedido_avisa('a loja recusa: avisa o cliente', 99734, 'cliente', 'recusado', 1);
update public.orders set status = 'aceito' where number = 99735;
select pg_temp.pedido_avisa('pedido sem cliente: não avisa', 99735, 'cliente', null, 0);

-- Os dados de teste ("Recarregar dados de teste") não avisam.
select set_config('zupt.dados_de_teste', 'sim', true);
update public.orders set status = 'preparando' where number = 99735;
insert into public.orders (number, store_slug, customer_id, status, data)
values (99736, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'aguardando', '{"totalCents": 1000}');
update public.orders set status = 'aceito' where number = 99736;
select pg_temp.pedido_avisa('dados de teste: não avisam', 99736, 'cliente', null, 0);
select pg_temp.pedido_avisa('dados de teste: nem a loja', 99736, 'novo', null, 0);
select set_config('zupt.dados_de_teste', '', true);

-- O celular do cliente guarda o próprio aviso; o mesmo celular pode ter o da loja também.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.passa('cliente: liga o aviso no celular', $q$insert into public.push_subscriptions (endpoint, area, keys) values ('https://exemplo.invalid/celular-73', 'cliente', '{"p256dh": "a", "auth": "b"}')$q$);
select pg_temp.bloqueado('cliente: não liga aviso em nome de outra pessoa', $q$insert into public.push_subscriptions (endpoint, user_id, area, keys) values ('https://exemplo.invalid/outro-73', (select id from quem where email = 'loja@exemplo.com'), 'cliente', '{"p256dh": "a", "auth": "b"}')$q$);
select pg_temp.bloqueado('cliente: área que não existe', $q$insert into public.push_subscriptions (endpoint, area, keys) values ('https://exemplo.invalid/celular-73b', 'qualquer', '{"p256dh": "a", "auth": "b"}')$q$);
reset role;
select pg_temp.entra('loja@exemplo.com');
select pg_temp.passa('loja: o mesmo celular liga o aviso da loja', $q$insert into public.push_subscriptions (endpoint, area, keys) values ('https://exemplo.invalid/celular-73', 'loja', '{"p256dh": "a", "auth": "b"}')$q$);
select pg_temp.conta('loja: não vê o aviso do cliente', $q$select 1 from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-73' and area = 'cliente'$q$, 0);
reset role;
select pg_temp.entra('marina@exemplo.com');
select pg_temp.passa('cliente: desliga o aviso', $q$delete from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-73' and area = 'cliente'$q$);
reset role;
select pg_temp.conta('o aviso da loja continua no celular', $q$select 1 from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-73' and area = 'loja'$q$, 1);

select json_agg(r order by n) as resultado from r;
rollback;
