-- Polimento 72: teste do Cheguei na loja, no banco de TESTE. A Marina avisa que chegou no pedido
-- de retirada; a loja toca "Vi, já vou entregar" e o banco manda o aviso para ela. Quem não é
-- do pedido não avisa nem vê, e na entrega não existe Cheguei. Tudo roda dentro de uma
-- transação desfeita no fim: nada fica gravado.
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

-- Pedidos da Marina na Cantina, criados só aqui: 99720 de retirada (preparando), 99721 de entrega
-- (pronto), 99722 de retirada já retirado.
insert into public.orders (number, store_slug, customer_id, status, data)
values
  (99720, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'preparando',
   '{"pickup": true, "address": "Retirada na loja", "deliveryCents": 0, "totalCents": 3000}'),
  (99721, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'pronto',
   '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500, "called": "ninguem"}'),
  (99722, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), 'entregue',
   '{"pickup": true, "address": "Retirada na loja", "deliveryCents": 0, "totalCents": 3000}');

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



-- A loja não vê antes do cliente avisar.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('loja: sem Cheguei, não há o que ver', $q$select public.pickup_arrival_seen(99720)$q$, 'erro');
reset role;

-- Outra pessoa não avisa pelo cliente.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('loja: não diz Cheguei pelo cliente', $q$select public.pickup_arrived(99720)$q$, 'erro');
reset role;
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('entregador: não diz Cheguei', $q$select public.pickup_arrived(99720)$q$, 'erro');
reset role;
set role anon;
select pg_temp.responde('sem conta: não diz Cheguei', $q$select public.pickup_arrived(99720)$q$, 'erro');
reset role;

-- A Marina avisa que chegou.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('cliente: na entrega não há Cheguei', $q$select public.pickup_arrived(99721)$q$, 'erro');
select pg_temp.responde('cliente: já retirado, não avisa', $q$select public.pickup_arrived(99722)$q$, 'mudou');
select pg_temp.responde('cliente: Cheguei', $q$select public.pickup_arrived(99720)$q$, 'ok');
select pg_temp.vale('cliente: o banco guarda a hora', $q$select (data ->> 'arrivedAt') ~ '^\d\d:\d\d$' from public.orders where number = 99720$q$);
select pg_temp.responde('cliente: Cheguei de novo não muda a hora', $q$select public.pickup_arrived(99720)$q$, 'ok');
select pg_temp.responde('cliente: não diz que a loja viu', $q$select public.pickup_arrival_seen(99720)$q$, 'erro');
select pg_temp.bloqueado('cliente: não muda a hora direto na tabela', $q$update public.orders set data = data || '{"arrivedAt": "00:00"}' where number = 99720$q$);
reset role;

-- A loja vê e avisa a Marina.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('loja: Vi, já vou entregar', $q$select public.pickup_arrival_seen(99720)$q$, 'ok');
select pg_temp.vale('loja: o banco guarda a hora em que viu', $q$select (data ->> 'arrivalSeenAt') ~ '^\d\d:\d\d$' from public.orders where number = 99720$q$);
select pg_temp.responde('loja: ver de novo não manda outro aviso', $q$select public.pickup_arrival_seen(99720)$q$, 'ok');
reset role;
select pg_temp.conta('a Marina recebe um aviso, um só', $q$select 1 from public.notices where id = '99720-chegada-vista' and user_id = (select id from quem where email = 'marina@exemplo.com') and data ->> 'title' = 'A loja viu que você chegou'$q$, 1);

-- O pedido segue normal: de Preparando a Pronto para buscar.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('loja: o pedido continua andando', $q$select public.save_order(99720, '{"status": "pronto", "called": "ninguem"}', 'preparando', 'loja', null)$q$, 'ok');
reset role;
select pg_temp.vale('a hora do Cheguei fica no pedido', $q$select data ? 'arrivedAt' and data ? 'arrivalSeenAt' from public.orders where number = 99720$q$);

select json_agg(r order by n) as resultado from r;
