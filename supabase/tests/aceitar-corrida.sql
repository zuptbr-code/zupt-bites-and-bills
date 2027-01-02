-- Etapa 117 (plano do "Aceitar" e "Recusar" no aviso do entregador): teste do aceitar a corrida
-- e do "Não posso agora", no banco de TESTE. Monta um segundo entregador e os próprios pedidos, e
-- tudo roda dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
select set_config('zupt.dados_de_teste', 'sim', true);
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com');
insert into quem values ('segundo-117@teste.zupt', gen_random_uuid());
grant select on quem to anon, authenticated;

-- O segundo entregador, com o celular confirmado, na equipe da Cantina.
insert into auth.users (id, email, phone, phone_confirmed_at)
select id, email, '5535977771170', now() from quem where email = 'segundo-117@teste.zupt';
insert into public.courier_profiles (user_id, name, phone, available)
select id, 'Segundo 117', '(35) 97777-1170', true from quem where email = 'segundo-117@teste.zupt';
insert into public.store_couriers (store_slug, phone_digits, name, phone)
values ('cantina-da-nona', '35977771170', 'Segundo 117', '(35) 97777-1170');
insert into public.courier_links (store_slug, phone_digits, phone, state)
values ('cantina-da-nona', '35977771170', '(35) 97777-1170', 'vinculado');
-- O Rafael (entregador@exemplo.com) fica Disponível durante o teste.
update public.courier_profiles set available = true
where user_id = (select id from quem where email = 'entregador@exemplo.com');

-- Pedidos da Marina na Cantina, criados só aqui.
insert into public.orders (number, store_slug, customer_id, status, data)
select n, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), s, d::jsonb
from (values
  (99701, 'pronto', '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500, "called": "todos"}'),
  (99702, 'pronto', '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500, "called": "todos"}'),
  (99703, 'pronto', '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500, "called": {"name": "Rafael", "phone": "(35) 99812-3401"}}'),
  (99704, 'preparando', '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500}'),
  (99705, 'pronto', '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500, "called": {"name": "Rafael", "phone": "(35) 99812-3401"}}'),
  (99706, 'pronto', '{"address": "Rua das Flores, 120", "deliveryCents": 500, "totalCents": 3500, "called": {"name": "Rafael", "phone": "(35) 99812-3401"}}')
) as v(n, s, d);
insert into public.order_codes (number, code)
values (99701, '1111'), (99702, '2222'), (99703, '3333'), (99704, '4444'), (99705, '5555'),
       (99706, '6666');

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

-- O Rafael aceita a 99701; o nome, o celular e a hora vêm do banco, não do celular.
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('aceitar: o primeiro aceita', $q$select public.save_order(99701, '{"accepted": {"name": "Outro nome", "phone": "(35) 90000-0000", "at": "00:00"}}', 'pronto', 'entregador', null)$q$, 'ok');
select pg_temp.vale('aceitar: fica no nome e no celular da conta', $q$select data -> 'accepted' ->> 'name' = 'Rafael' and private.digits(data -> 'accepted' ->> 'phone') = '35998123401' and (data -> 'accepted' ->> 'at') ~ '^\d{2}:\d{2}$' from public.orders where number = 99701$q$);
select pg_temp.responde('aceitar de novo: continua ok', $q$select public.save_order(99701, '{"accepted": {"name": "Rafael"}}', 'pronto', 'entregador', null)$q$, 'ok');
select pg_temp.responde('quem aceitou não recusa depois', $q$select public.save_order(99701, '{"declined": []}', 'pronto', 'entregador', null)$q$, 'erro');
reset role;

-- O segundo entregador não vê mais a corrida aceita, nem aceita, pega ou recusa.
select pg_temp.entra('segundo-117@teste.zupt');
select pg_temp.conta('outro entregador: a corrida aceita some', $q$select 1 from public.orders where number = 99701$q$, 0);
select pg_temp.conta('outro entregador: continua vendo a que ninguém aceitou', $q$select 1 from public.orders where number = 99702$q$, 1);
select pg_temp.responde('outro entregador: não aceita a aceita', $q$select public.save_order(99701, '{"accepted": {"name": "Segundo 117"}}', 'pronto', 'entregador', null)$q$, 'mudou');
select pg_temp.responde('outro entregador: não pega a aceita', $q$select public.save_order(99701, '{"status": "saiu", "courier": {"name": "Segundo 117", "phone": "(35) 97777-1170"}}', 'pronto', 'entregador', null)$q$, 'mudou');
select pg_temp.responde('outro entregador: não recusa a aceita', $q$select public.save_order(99701, '{"declined": []}', 'pronto', 'entregador', null)$q$, 'mudou');
reset role;

-- Quem aceitou pega o pedido, como antes.
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('quem aceitou pega o pedido', $q$select public.save_order(99701, '{"status": "saiu", "courier": {"name": "Rafael", "phone": "(35) 99812-3401"}}', 'pronto', 'entregador', null)$q$, 'ok');
select pg_temp.responde('depois de pegar, aceitar de novo não muda nada', $q$select public.save_order(99701, '{"accepted": {"name": "Rafael"}}', 'saiu', 'entregador', null)$q$, 'mudou');
-- Sem ninguém aceitar, "Peguei o pedido" continua valendo (o app de antes).
select pg_temp.responde('sem aceitar, Peguei o pedido continua', $q$select public.save_order(99705, '{"status": "saiu", "courier": {"name": "Rafael", "phone": "(35) 99812-3401"}}', 'pronto', 'entregador', null)$q$, 'ok');
reset role;

-- "Não posso agora": o segundo entregador avisa na 99702, uma vez só na lista.
select pg_temp.entra('segundo-117@teste.zupt');
select pg_temp.responde('não posso agora: passa', $q$select public.save_order(99702, '{"declined": [{"name": "Outro nome", "phone": "(35) 90000-0000"}]}', 'pronto', 'entregador', null)$q$, 'ok');
select pg_temp.responde('não posso agora de novo: passa', $q$select public.save_order(99702, '{"declined": []}', 'pronto', 'entregador', null)$q$, 'ok');
select pg_temp.vale('não posso agora: ele uma vez só, com o nome da conta', $q$select jsonb_array_length(data -> 'declined') = 1 and data -> 'declined' -> 0 ->> 'name' = 'Segundo 117' and private.digits(data -> 'declined' -> 0 ->> 'phone') = '35977771170' from public.orders where number = 99702$q$);
select pg_temp.responde('aceitar e recusar juntos: não', $q$select public.save_order(99702, '{"accepted": {"name": "x"}, "declined": []}', 'pronto', 'entregador', null)$q$, 'erro');
-- Mudou de ideia: aceita, e sai da lista de quem não pode.
select pg_temp.responde('depois de recusar, aceita', $q$select public.save_order(99702, '{"accepted": {"name": "Segundo 117"}}', 'pronto', 'entregador', null)$q$, 'ok');
select pg_temp.vale('aceitou: sai da lista de quem não pode', $q$select data -> 'accepted' ->> 'name' = 'Segundo 117' and jsonb_array_length(data -> 'declined') = 0 from public.orders where number = 99702$q$);
-- Quem não foi chamado não aceita.
select pg_temp.responde('não chamado: não aceita', $q$select public.save_order(99703, '{"accepted": {"name": "Segundo 117"}}', 'pronto', 'entregador', null)$q$, 'erro');
reset role;

-- Indisponível não aceita (mas o pedido continua do jeito que estava).
update public.courier_profiles set available = false
where user_id = (select id from quem where email = 'entregador@exemplo.com');
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('indisponível: não aceita', $q$select public.save_order(99703, '{"accepted": {"name": "Rafael"}}', 'pronto', 'entregador', null)$q$, 'erro');
reset role;
update public.courier_profiles set available = true
where user_id = (select id from quem where email = 'entregador@exemplo.com');
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('chamado só ele: aceita', $q$select public.save_order(99703, '{"accepted": {"name": "Rafael"}}', 'pronto', 'entregador', null)$q$, 'ok');
reset role;

-- A loja vê quem aceitou e quem não pode; só limpa, quando chama de novo.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('loja: vê quem aceitou', $q$select 1 from public.orders where number = 99702 and data -> 'accepted' ->> 'name' = 'Segundo 117'$q$, 1);
select pg_temp.responde('loja: não escreve quem aceitou', $q$select public.save_order(99702, '{"accepted": {"name": "Rafael", "phone": "(35) 99812-3401"}}', 'pronto', 'loja', null)$q$, 'erro');
select pg_temp.responde('loja: chama de novo os mesmos e limpa', $q$select public.save_order(99702, '{"accepted": null, "declined": null}', 'pronto', 'loja', null)$q$, 'ok');
select pg_temp.vale('chamar de novo: ninguém aceitou', $q$select jsonb_typeof(data -> 'accepted') = 'null' and jsonb_typeof(data -> 'declined') = 'null' from public.orders where number = 99702$q$);
select pg_temp.responde('loja: chama outros', $q$select public.save_order(99703, '{"called": "todos"}', 'pronto', 'loja', null)$q$, 'ok');
select pg_temp.vale('chamar outros: começa de novo', $q$select jsonb_typeof(data -> 'accepted') = 'null' and data -> 'called' = '"todos"'::jsonb from public.orders where number = 99703$q$);
select pg_temp.responde('loja: pronto chamando todos', $q$select public.save_order(99704, '{"status": "pronto", "called": "todos", "accepted": {"name": "Rafael", "phone": "(35) 99812-3401"}}', 'preparando', 'loja', null)$q$, 'ok');
select pg_temp.vale('ao ficar pronto, ninguém aceitou', $q$select status = 'pronto' and jsonb_typeof(data -> 'accepted') = 'null' from public.orders where number = 99704$q$);
reset role;

-- O cliente não mexe nisso.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('cliente: não aceita por ninguém', $q$select public.save_order(99704, '{"accepted": {"name": "Rafael"}}', 'pronto', 'cliente', null)$q$, 'erro');
reset role;

-- "Recusar" no aviso: só a função de avisos (o papel do servidor) usa.
select pg_temp.entra('segundo-117@teste.zupt');
select pg_temp.responde('recusar pelo aviso: o app não usa', $q$select public.decline_by_push(99703, (select id from quem where email = 'segundo-117@teste.zupt'))$q$, 'erro');
reset role;
select pg_temp.responde('recusar pelo aviso: passa', $q$select public.decline_by_push(99703, (select id from quem where email = 'segundo-117@teste.zupt'))$q$, 'ok');
select pg_temp.responde('recusar pelo aviso de novo: passa', $q$select public.decline_by_push(99703, (select id from quem where email = 'segundo-117@teste.zupt'))$q$, 'ok');
select pg_temp.vale('recusar pelo aviso: uma vez só na lista', $q$select jsonb_array_length(data -> 'declined') = 1 and data -> 'declined' -> 0 ->> 'name' = 'Segundo 117' from public.orders where number = 99703$q$);
select pg_temp.responde('recusar pelo aviso: pedido que já saiu', $q$select public.decline_by_push(99701, (select id from quem where email = 'segundo-117@teste.zupt'))$q$, 'mudou');
select pg_temp.responde('recusar pelo aviso: quem não é entregador', $q$select public.decline_by_push(99703, (select id from quem where email = 'marina@exemplo.com'))$q$, 'entregador');
select pg_temp.responde('recusar pelo aviso: quem não foi chamado', $q$select public.decline_by_push(99706, (select id from quem where email = 'segundo-117@teste.zupt'))$q$, 'chamado');
select pg_temp.vale('recusar pelo aviso: não muda a etapa', $q$select status = 'pronto' from public.orders where number = 99703$q$);

select json_agg(r order by n) as resultado from r;
