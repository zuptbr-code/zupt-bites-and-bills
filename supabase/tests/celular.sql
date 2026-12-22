-- Etapa 57 (S3): teste do celular confirmado por código e do limite de tentativas, no banco de
-- TESTE. Tudo roda dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
select set_config('zupt.dados_de_teste', 'sim', true);
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com');
grant select on quem to anon, authenticated;

-- Um pedido pronto na Cantina, chamando todos os entregadores, e um que chegou com o Rafael.
insert into public.orders (number, store_slug, customer_id, status, data)
values (99570, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'),
        'pronto', '{"called": "todos", "times": {}, "deliveryCents": 0}'),
       (99571, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'),
        'chegou', '{"times": {}, "courier": {"name": "Rafael", "phone": "(35) 99812-3401"}}');
insert into public.order_codes (number, code) values (99570, '1234'), (99571, '1234');
-- Um código mandado para a Marina e um para outra conta.
insert into private.sms_codes (user_id, phone, code)
values ((select id from quem where email = 'marina@exemplo.com'), '5535900000000', '111111'),
       ((select id from quem where email = 'loja@exemplo.com'), '5535988880000', '222222');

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

-- Entregador com o celular confirmado
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('entregador confirmado: vê o pedido chamado',
  'select 1 from public.orders where number = 99570', 1);
reset role;

-- Entregador sem o celular confirmado (o mesmo, sem a confirmação)
update auth.users set phone_confirmed_at = null
  where id = (select id from quem where email = 'entregador@exemplo.com');
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('entregador sem confirmar: não vê o pedido chamado',
  'select 1 from public.orders where number = 99570', 0);
select pg_temp.responde('entregador sem confirmar: não pega o pedido',
  $q$select public.save_order(99570, '{"status": "saiu", "courier": {"name": "Rafael", "phone": "(35) 99812-3401"}}', 'pronto', 'entregador', null)$q$, 'erro');
reset role;
update auth.users set phone_confirmed_at = now()
  where id = (select id from quem where email = 'entregador@exemplo.com');

-- Entregador que troca o celular do cadastro pelo de outro entregador
update public.courier_profiles set phone = '(35) 99734-2210'
  where user_id = (select id from quem where email = 'entregador@exemplo.com');
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('celular trocado sem código: não vira outro entregador',
  'select 1 from public.orders where number = 99570', 0);
reset role;
update public.courier_profiles set phone = '(35) 99812-3401'
  where user_id = (select id from quem where email = 'entregador@exemplo.com');

-- Os códigos mandados por SMS
select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('cada um vê só o próprio código (Para testar)',
  $q$select public.test_sms_code()$q$, '111111');
select pg_temp.conta('ninguém lê a tabela dos códigos',
  'select 1 from private.sms_codes', 0);
reset role;
update public.app_settings set value = 'false' where key = 'banco_de_teste';
select pg_temp.entra('marina@exemplo.com');
select pg_temp.vale('fora do banco de teste, o código não aparece',
  $q$select public.test_sms_code() is null$q$);
reset role;
update public.app_settings set value = 'true' where key = 'banco_de_teste';
set role anon;
select pg_temp.responde('sem conta: não pede código',
  $q$select public.test_sms_code()$q$, 'erro');
reset role;

-- O limite de tentativas do código de entrega
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('código errado 1', $q$select public.save_order(99571, '{"status": "entregue"}', 'chegou', 'entregador', '0001')$q$, 'codigo');
select pg_temp.responde('código errado 2', $q$select public.save_order(99571, '{"status": "entregue"}', 'chegou', 'entregador', '0002')$q$, 'codigo');
select pg_temp.responde('código errado 3', $q$select public.save_order(99571, '{"status": "entregue"}', 'chegou', 'entregador', '0003')$q$, 'codigo');
select pg_temp.responde('código errado 4', $q$select public.save_order(99571, '{"status": "entregue"}', 'chegou', 'entregador', '0004')$q$, 'codigo');
select pg_temp.responde('código errado 5', $q$select public.save_order(99571, '{"status": "entregue"}', 'chegou', 'entregador', '0005')$q$, 'codigo');
select pg_temp.responde('depois de 5 errados, nem o certo passa',
  $q$select public.save_order(99571, '{"status": "entregue"}', 'chegou', 'entregador', '1234')$q$, 'tentativas');
reset role;
update private.code_tries set first_at = now() - interval '16 minutes' where number = 99571;
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('15 minutos depois, o código certo entrega',
  $q$select public.save_order(99571, '{"status": "entregue"}', 'chegou', 'entregador', '1234')$q$, 'ok');
reset role;
select pg_temp.vale('as tentativas do pedido entregue são apagadas',
  $q$select not exists (select 1 from private.code_tries where number = 99571)$q$);

-- O gancho de SMS guarda o celular novo, que o Supabase manda em "new_phone" (correção da F4)
select private.send_sms(jsonb_build_object(
  'user', jsonb_build_object('id', (select id from quem where email = 'loja@exemplo.com'),
                             'phone', '', 'new_phone', '5535977776666'),
  'sms', jsonb_build_object('otp', '333333')));
select pg_temp.vale('o código fica guardado com o celular novo',
  $q$select exists (select 1 from private.sms_codes where code = '333333' and phone = '5535977776666')$q$);

select json_agg(r order by n) as resultado from r;
