-- Etapa 58 (S4): teste da lei de dados (LGPD), no banco de TESTE. Tudo roda dentro de uma
-- transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
select set_config('zupt.dados_de_teste', 'sim', true);
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com', 'dono@exemplo.com');
grant select on quem to anon, authenticated;

-- Três pedidos da Marina na Cantina: um pronto (chamando todos), um com o Rafael e um entregue
-- pelo Rafael. Gravados com o nome, o celular e o endereço, como o servidor grava.
insert into public.orders (number, store_slug, customer_id, status, data)
select n, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), st,
       jsonb_build_object('times', '{}'::jsonb, 'deliveryCents', 0, 'called', 'todos',
         'customer', jsonb_build_object('name', 'Marina Teste', 'phone', '(35) 90000-0000'),
         'address', 'Rua das Flores, 120',
         'place', jsonb_build_object('street', 'Rua das Flores', 'number', '120',
           'complement', 'casa 2', 'district', 'Centro', 'city', 'Pouso Alegre',
           'reference', 'perto da praça'))
       || case when st = 'pronto' then '{}'::jsonb
               else '{"courier": {"name": "Rafael", "phone": "(35) 99812-3401"}}'::jsonb end
from (values (99580, 'pronto'), (99581, 'saiu'), (99582, 'entregue')) v(n, st);
insert into public.order_messages (id, number, side, text, time)
values ('m-99581', 99581, 'cliente', 'Toque a campainha', '20:00');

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

-- O pedido não guarda mais o nome, o celular e a rua
select pg_temp.vale('o pedido fica só com o bairro e a cidade',
  $q$select not (data ? 'customer') and not (data ? 'address')
       and data -> 'place' ->> 'street' = '' and data -> 'place' ->> 'district' = 'Centro'
     from public.orders where number = 99580$q$);
select pg_temp.vale('o nome, o celular e o endereço ficam à parte',
  $q$select customer ->> 'name' = 'Marina Teste' and place ->> 'street' = 'Rua das Flores'
     from public.order_contacts where number = 99580$q$);

-- Entregador
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('entregador vê o pedido chamado', 'select 1 from public.orders where number = 99580', 1);
select pg_temp.conta('antes de pegar: não vê o cliente', 'select 1 from public.order_contacts where number = 99580', 0);
select pg_temp.vale('antes de pegar: vê o bairro',
  $q$select data -> 'place' ->> 'district' = 'Centro' from public.orders where number = 99580$q$);
select pg_temp.conta('durante a entrega: vê o cliente', 'select 1 from public.order_contacts where number = 99581', 1);
select pg_temp.conta('depois de entregue: vê o pedido', 'select 1 from public.orders where number = 99582', 1);
select pg_temp.conta('depois de entregue: não vê mais o cliente', 'select 1 from public.order_contacts where number = 99582', 0);
select pg_temp.conta('não vê a conversa da loja com o cliente', 'select 1 from public.order_messages where number = 99581', 0);
select pg_temp.bloqueado('não grava dados do cliente',
  $q$insert into public.order_contacts (number, customer) values (99580, '{"name": "x"}')$q$);
reset role;

-- Loja, cliente e Zupt
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('a loja vê o cliente', 'select 1 from public.order_contacts where number in (99580, 99581, 99582)', 3);
select pg_temp.conta('a loja vê a conversa', 'select 1 from public.order_messages where number = 99581', 1);
reset role;
select pg_temp.entra('dono@exemplo.com');
select pg_temp.conta('a Zupt vê o cliente', 'select 1 from public.order_contacts where number = 99582', 1);
reset role;
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('a cliente vê os próprios dados', 'select 1 from public.order_contacts where number in (99580, 99581, 99582)', 3);
select pg_temp.conta('a cliente vê a conversa', 'select 1 from public.order_messages where number = 99581', 1);

-- Os aceites com data
select pg_temp.passa('aceita os Termos com a versão', $q$select public.accept_terms('2026-12-22')$q$);
select pg_temp.vale('o aceite fica com a data e a versão',
  $q$select accepted and version = '2026-12-22' and decided_at > now() - interval '1 minute'
     from public.consents where user_id = auth.uid() and kind = 'termos'$q$);
select pg_temp.bloqueado('não grava o aceite dos Termos com outra data',
  $q$update public.consents set decided_at = '2020-01-01' where user_id = auth.uid() and kind = 'termos'$q$);
select pg_temp.passa('o aceite dos avisos pelo WhatsApp continua',
  $q$insert into public.consents (user_id, kind, accepted) values (auth.uid(), 'whatsapp', true)
     on conflict (user_id, kind) do update set accepted = true$q$);
reset role;
set role anon;
select pg_temp.responde('sem conta: não aceita', $q$select public.accept_terms('2026-12-22')$q$, 'erro');
reset role;

-- Excluir a conta guardando só o que a lei manda (o pedido em andamento é entregue antes).
-- Plano de polimento, Etapa F3 (27/12/2026): desde a retirada na loja (Polimento 68), o pedido de
-- entrega não passa de "pronto" direto para "entregue": sai, chega e só então é entregue, como no app.
update public.orders set status = 'saiu' where number = 99580;
update public.orders set status = 'chegou' where number in (99580, 99581);
update public.orders set status = 'entregue' where number in (99580, 99581);
select pg_temp.entra('marina@exemplo.com');
select pg_temp.passa('a cliente exclui a conta', $q$select public.delete_my_account('cliente')$q$);
reset role;
select pg_temp.vale('o pedido fica com a loja sem nome, celular e rua',
  $q$select customer ->> 'name' = 'Cliente' and customer ->> 'phone' = '' and address = ''
       and place ->> 'street' = '' and place ->> 'reference' = '' and place ->> 'district' = 'Centro'
     from public.order_contacts where number = 99582$q$);
select pg_temp.vale('o pedido fica sem a conta da cliente',
  $q$select customer_id is null and (data ->> 'deletedAccount')::boolean
     from public.orders where number = 99582$q$);
select pg_temp.vale('a conta da cliente sai do banco',
  $q$select not exists (select 1 from auth.users where email = 'marina@exemplo.com')$q$);
select pg_temp.vale('somem os endereços e os aceites',
  $q$select not exists (select 1 from public.addresses where user_id = (select id from quem where email = 'marina@exemplo.com'))
       and not exists (select 1 from public.consents where user_id = (select id from quem where email = 'marina@exemplo.com'))$q$);

select json_agg(r order by n) as resultado from r;
