-- Polimento 64: teste do bloqueio de cliente na loja, no banco de TESTE. A loja bloqueia a
-- Marina, o banco recusa o pedido dela só nessa loja, e desbloquear devolve o pedido. Tudo
-- roda dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'dono@exemplo.com');
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at,
                        updated_at)
values ('00000000-0000-4000-8000-000000000064', '00000000-0000-0000-0000-000000000000',
        'authenticated', 'authenticated', 'outra.loja64@exemplo.com',
        '{"area": "loja", "name": "Outra loja", "phone": ""}', now(), now());
insert into quem values ('outra.loja64@exemplo.com', '00000000-0000-4000-8000-000000000064');
grant select on quem to anon, authenticated;

-- Um pedido da Marina na Cantina, criado só aqui.
insert into public.orders (number, store_slug, customer_id, status, data)
values (99640, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'),
        'entregue', '{"customer": {"name": "Marina Teste", "phone": "(35) 99999-0000"}}');
create temp table novo on commit drop as select 99641 as n;
grant all on novo to anon, authenticated;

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

-- Um pedido novo da Marina na loja dada (como o servidor grava, sem conta no meio).
create function pg_temp.pedido_novo(p_loja text) returns text
language plpgsql security definer as $$
declare
  n integer;
begin
  update novo set n = novo.n + 1 returning novo.n into n;
  insert into public.orders (number, store_slug, customer_id, status, data)
  values (n, p_loja, (select id from quem where email = 'marina@exemplo.com'), 'aguardando', '{}');
  return 'ok';
exception when others then
  return 'recusado: ' || sqlerrm;
end;
$$;
grant execute on function pg_temp.pedido_novo(text) to anon, authenticated;

-- Antes do bloqueio
select pg_temp.responde('antes: a Marina pede na Cantina', $q$select pg_temp.pedido_novo('cantina-da-nona')$q$, 'ok');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('antes: a sacola da Marina não vê bloqueio', $q$select public.am_i_blocked('cantina-da-nona')::text$q$, 'false');
select pg_temp.responde('cliente: não bloqueia ninguém', $q$select public.block_customer(99640, 'trote', '')::text$q$, 'erro');
select pg_temp.bloqueado('cliente: não grava bloqueio direto na tabela',
  $q$insert into public.customer_blocks (store_slug, phone, reason) values ('cantina-da-nona', '35999990000', 'trote')$q$);
reset role;

-- Outra loja
select pg_temp.entra('outra.loja64@exemplo.com');
select pg_temp.responde('outra loja: não bloqueia o cliente de um pedido da Cantina', $q$select public.block_customer(99640, 'trote', '')::text$q$, 'erro');
reset role;

-- A loja da Cantina
select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('loja: motivo fora da lista é recusado', $q$select public.block_customer(99640, 'chato', '')::text$q$, 'erro');
select pg_temp.responde('loja: "outro" sem escrever o motivo é recusado', $q$select public.block_customer(99640, 'outro', '  ')::text$q$, 'erro');
select pg_temp.vale('loja: bloqueia a Marina, com o motivo', $q$select public.block_customer(99640, 'calote', 'Não pagou na entrega') > 0$q$);
select pg_temp.vale('loja: bloquear de novo só troca o motivo (uma linha)', $q$select public.block_customer(99640, 'outro', 'Ameaçou o entregador') > 0 and (select count(*) from public.customer_blocks where store_slug = 'cantina-da-nona' and unblocked_at is null) = 1$q$);
select pg_temp.conta('loja: vê o bloqueio na lista dela', $q$select 1 from public.customer_blocks where store_slug = 'cantina-da-nona' and unblocked_at is null and reason = 'outro' and customer_name = 'Marina Teste'$q$, 1);
select pg_temp.vale('loja: o bloqueio é pelo celular confirmado (só os números, sem o 55)', $q$select (select phone from public.customer_blocks where store_slug = 'cantina-da-nona' and unblocked_at is null) ~ '^[0-9]{10,11}$'$q$);
reset role;

-- Com o bloqueio
select pg_temp.responde('bloqueada: o banco recusa o pedido novo da Marina na Cantina', $q$select left(pg_temp.pedido_novo('cantina-da-nona'), 9)$q$, 'recusado:');
select pg_temp.responde('bloqueada: a Marina continua pedindo na Brasa', $q$select pg_temp.pedido_novo('brasa-do-bairro')$q$, 'ok');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('bloqueada: a sacola da Marina sabe que a Cantina não recebe', $q$select public.am_i_blocked('cantina-da-nona')::text$q$, 'true');
select pg_temp.responde('bloqueada: na Brasa a sacola continua livre', $q$select public.am_i_blocked('brasa-do-bairro')::text$q$, 'false');
select pg_temp.conta('bloqueada: a Marina não vê o bloqueio nem o motivo', 'select 1 from public.customer_blocks', 0);
reset role;
select pg_temp.entra('outra.loja64@exemplo.com');
select pg_temp.conta('outra loja: não vê os bloqueios da Cantina', 'select 1 from public.customer_blocks', 0);
select pg_temp.responde('outra loja: não desbloqueia', $q$select public.unblock_customer((select id from public.customer_blocks limit 1))::text$q$, 'false');
reset role;
select pg_temp.entra('dono@exemplo.com');
select pg_temp.conta('a Zupt: vê os bloqueios das lojas', $q$select 1 from public.customer_blocks where store_slug = 'cantina-da-nona' and order_number = 99640$q$, 1);
reset role;

-- Desbloquear
select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('loja: desbloqueia', $q$select public.unblock_customer((select id from public.customer_blocks where store_slug = 'cantina-da-nona' and unblocked_at is null))::text$q$, 'true');
select pg_temp.conta('loja: a linha fica, com a data do desbloqueio', $q$select 1 from public.customer_blocks where store_slug = 'cantina-da-nona' and unblocked_at is not null and order_number = 99640$q$, 1);
reset role;
select pg_temp.responde('desbloqueada: a Marina pede na Cantina de novo', $q$select pg_temp.pedido_novo('cantina-da-nona')$q$, 'ok');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('desbloqueada: a sacola da Marina fica livre', $q$select public.am_i_blocked('cantina-da-nona')::text$q$, 'false');
reset role;

-- Sem conta
set role anon;
select pg_temp.responde('sem conta: não pergunta bloqueio', $q$select public.am_i_blocked('cantina-da-nona')::text$q$, 'erro');
reset role;

select json_agg(r order by n) as resultado from r;
