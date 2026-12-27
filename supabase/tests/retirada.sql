-- Polimento 68: teste da retirada na loja, no banco de TESTE. A loja passa o pedido de retirada
-- de "Pronto para buscar" a "Retirado" com o código; o banco nunca deixa a retirada sair com
-- entregador nem chamar entregador, e a entrega nunca pula de Pronto a Entregue. Tudo roda
-- dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com');
grant select on quem to anon, authenticated;

-- Dois pedidos da Marina na Cantina, prontos, criados só aqui: 99680 de retirada, 99681 de entrega.
insert into public.orders (number, store_slug, customer_id, status, data)
values
  (99680, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'pronto',
   '{"pickup": true, "address": "Retirada na loja", "deliveryCents": 0, "totalCents": 3000, "called": "ninguem"}'),
  (99681, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'pronto',
   '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500, "called": "ninguem"}'),
  (99682, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'pronto',
   '{"pickup": true, "address": "Retirada na loja", "deliveryCents": 0, "totalCents": 3000, "called": "ninguem"}');
insert into public.order_codes (number, code) values (99680, '1234'), (99681, '5678'), (99682, '4321');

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

-- "Responde": o que a função devolve, ou "erro".
create function pg_temp.responde(p_teste text, p_sql text, p_esperado text) returns void
language plpgsql as $$
declare
  resposta text;
begin
  execute p_sql into resposta;
  insert into r (teste, ok, detalhe) values (p_teste, resposta = p_esperado, resposta);
exception when others then
  insert into r (teste, ok, detalhe) values (p_teste, p_esperado = 'erro', sqlerrm);
end;
$$;
-- "Vale": uma conta que tem que ser verdade.
create function pg_temp.vale(p_teste text, p_sql text) returns void
language plpgsql as $$
declare
  certo boolean;
begin
  execute p_sql into certo;
  insert into r (teste, ok, detalhe) values (p_teste, coalesce(certo, false), '');
exception when others then
  insert into r (teste, ok, detalhe) values (p_teste, false, sqlerrm);
end;
$$;


-- As lojas começam sem retirada (a coluna nova é desligada em todas).
select pg_temp.conta('lojas: nenhuma liga a retirada sozinha', $q$select 1 from public.stores where pickup$q$, 0);

select pg_temp.entra('loja@exemplo.com');
-- A retirada nunca chama entregador nem sai com entregador.
select pg_temp.responde('retirada: não chama entregador', $q$select public.save_order(99680, '{"called": "todos"}', 'pronto', 'loja', null)$q$, 'erro');
select pg_temp.responde('retirada: não sai para entrega', $q$select public.save_order(99680, '{"status": "saiu", "courier": {"name": "Rafael", "phone": "(35) 99812-3401"}}', 'pronto', 'loja', null)$q$, 'erro');
-- O código errado não entrega; o certo, sim.
select pg_temp.responde('retirada: o código errado não passa', $q$select public.save_order(99680, '{"status": "entregue"}', 'pronto', 'loja', '0000')$q$, 'codigo');
select pg_temp.responde('retirada: com o código, Retirado', $q$select public.save_order(99680, '{"status": "entregue"}', 'pronto', 'loja', '1234')$q$, 'ok');
select pg_temp.conta('retirada: o pedido fica entregue', $q$select 1 from public.orders where number = 99680 and status = 'entregue'$q$, 1);
-- Sem o código, só com o motivo (como na entrega).
select pg_temp.responde('retirada: sem código, com motivo', $q$select public.save_order(99682, '{"status": "entregue", "noCodeReason": "Cliente sem o código"}', 'pronto', 'loja', null)$q$, 'ok');
-- A entrega continua igual: de Pronto não pula para Entregue.
select pg_temp.responde('entrega: Pronto não pula para Entregue', $q$select public.save_order(99681, '{"status": "entregue"}', 'pronto', 'loja', '5678')$q$, 'erro');
select pg_temp.responde('entrega: continua chamando entregador', $q$select public.save_order(99681, '{"called": "todos"}', 'pronto', 'loja', null)$q$, 'ok');
reset role;

-- O entregador não pega o pedido de retirada.
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('entregador: não vê a retirada', $q$select 1 from public.orders where number in (99680, 99682)$q$, 0);
reset role;

-- Ninguém muda depois se é retirada ou entrega.
select pg_temp.bloqueado('ninguém tira a retirada do pedido', $q$update public.orders set data = data - 'pickup' where number = 99682$q$);
select pg_temp.bloqueado('ninguém põe a retirada num pedido de entrega', $q$update public.orders set data = data || '{"pickup": true}' where number = 99681$q$);

select json_agg(r order by n) as resultado from r;
