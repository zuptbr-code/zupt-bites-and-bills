-- Etapa 111 (docs/plano-cidades.md): teste das cidades no banco de TESTE. Todos leem as cidades;
-- só o dono libera e pausa; ninguém apaga; o "Me avise quando chegar" grava um pedido por aparelho
-- e cidade, e só o dono vê quantos pediram. Etapa 112: a função do pedido (a chave do servidor)
-- lê as cidades e não muda nada nelas. Etapa 113: só o dono conta os clientes com endereço em cada
-- cidade, sem ver endereço nenhum. Tudo roda dentro de uma transação desfeita no fim: nada
-- fica gravado. Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos
-- testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated, service_role;
grant usage, select on sequence r_n_seq to anon, authenticated, service_role;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'dono@exemplo.com');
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
create function pg_temp.entra(p_email text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', (select id from quem where email = p_email), 'role', 'authenticated',
    'email', p_email)::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;

insert into r (teste, ok, detalhe)
  select 'as três contas de exemplo existem', count(*) = 3, count(*) || ' conta(s)' from quem;

-- O dono
select pg_temp.entra('dono@exemplo.com');
select pg_temp.passa('dono: libera Londrina - PR',
  $q$insert into public.cities (code, name, uf) values (4113700, 'Londrina', 'PR')$q$);
select pg_temp.conta('dono: a cidade nova começa liberada',
  $q$select 1 from public.cities where code = 4113700 and status = 'liberada'$q$, 1);
select pg_temp.passa('dono: libera Pouso Alegre - MG',
  $q$insert into public.cities (code, name, uf) values (3152501, 'Pouso Alegre', 'MG')$q$);
select pg_temp.bloqueado('dono: o estado tem que ser o do número (Maringá não é de SP)',
  $q$insert into public.cities (code, name, uf) values (4115200, 'Maringá', 'SP')$q$);
select pg_temp.bloqueado('dono: número que não é de cidade é recusado',
  $q$insert into public.cities (code, name, uf) values (1999999, 'Nenhuma', 'RO')$q$);
select pg_temp.bloqueado('dono: situação fora da lista é recusada',
  $q$update public.cities set status = 'fechada' where code = 4113700$q$);
select pg_temp.bloqueado('dono: nome vazio é recusado',
  $q$insert into public.cities (code, name, uf) values (4115200, '  ', 'PR')$q$);
select pg_temp.passa('dono: pausa Pouso Alegre',
  $q$update public.cities set status = 'pausada' where code = 3152501$q$);
select pg_temp.passa('dono: libera de novo pelo "gravar ou atualizar" do app',
  $q$insert into public.cities (code, name, uf, status) values (3152501, 'Pouso Alegre', 'MG', 'liberada')
     on conflict (code) do update set status = excluded.status$q$);
select pg_temp.passa('dono: pausa de novo',
  $q$update public.cities set status = 'pausada' where code = 3152501$q$);
select pg_temp.bloqueado('dono: não apaga cidade (pausar não apaga nada)',
  $q$delete from public.cities where code = 3152501$q$);
reset role;

-- O cliente
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('cliente: vê as cidades, com a situação',
  $q$select 1 from public.cities where (code, status) in ((4113700, 'liberada'), (3152501, 'pausada'))$q$, 2);
select pg_temp.bloqueado('cliente: não libera cidade',
  $q$insert into public.cities (code, name, uf) values (4115200, 'Maringá', 'PR')$q$);
select pg_temp.bloqueado('cliente: não pausa cidade',
  $q$update public.cities set status = 'pausada' where code = 4113700$q$);
select pg_temp.bloqueado('cliente: não apaga cidade', $q$delete from public.cities$q$);
select pg_temp.responde('cliente: pede o aviso de Maringá',
  $q$select coalesce(public.ask_city(4115200, 'aparelho-da-marina-1')::text, 'ok')$q$, 'ok');
select pg_temp.responde('cliente: pedir de novo não conta outra vez',
  $q$select coalesce(public.ask_city(4115200, 'aparelho-da-marina-1')::text, 'ok')$q$, 'ok');
select pg_temp.conta('cliente: não lê os pedidos de aviso', 'select 1 from public.city_requests', 0);
select pg_temp.bloqueado('cliente: não grava pedido direto na tabela',
  $q$insert into public.city_requests (city_code, device) values (4115200, 'aparelho-falso-1')$q$);
select pg_temp.responde('cliente: não vê quantos pediram',
  $q$select count(*)::text from public.city_request_counts()$q$, 'erro');
reset role;

-- A loja
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('loja: vê as cidades', 'select 1 from public.cities', 2);
select pg_temp.bloqueado('loja: não libera cidade',
  $q$insert into public.cities (code, name, uf) values (4115200, 'Maringá', 'PR')$q$);
select pg_temp.bloqueado('loja: não muda a cidade',
  $q$update public.cities set status = 'liberada' where code = 3152501$q$);
select pg_temp.responde('loja: não vê quantos pediram',
  $q$select count(*)::text from public.city_request_counts()$q$, 'erro');
reset role;

-- Sem conta
set role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);
select pg_temp.conta('sem conta: vê as cidades', 'select 1 from public.cities', 2);
select pg_temp.bloqueado('sem conta: não libera cidade',
  $q$insert into public.cities (code, name, uf) values (4115200, 'Maringá', 'PR')$q$);
select pg_temp.bloqueado('sem conta: não pausa cidade',
  $q$update public.cities set status = 'pausada' where code = 4113700$q$);
select pg_temp.responde('sem conta: pede o aviso de Maringá',
  $q$select coalesce(public.ask_city(4115200, 'aparelho-visitante-1')::text, 'ok')$q$, 'ok');
select pg_temp.responde('sem conta: pede o aviso de Cambé',
  $q$select coalesce(public.ask_city(4103701, 'aparelho-visitante-1')::text, 'ok')$q$, 'ok');
select pg_temp.responde('sem conta: número que não é de cidade é recusado',
  $q$select coalesce(public.ask_city(1999999, 'aparelho-visitante-1')::text, 'ok')$q$, 'erro');
select pg_temp.responde('sem conta: código de aparelho estranho é recusado',
  $q$select coalesce(public.ask_city(4115200, 'x')::text, 'ok')$q$, 'erro');
select pg_temp.conta('sem conta: não lê os pedidos de aviso', 'select 1 from public.city_requests', 0);
select pg_temp.responde('sem conta: não vê quantos pediram',
  $q$select count(*)::text from public.city_request_counts()$q$, 'erro');
reset role;

-- O dono vê quantos pediram, por cidade
select pg_temp.entra('dono@exemplo.com');
select pg_temp.responde('dono: Maringá com 2 pedidos (a Marina pediu duas vezes, conta uma)',
  $q$select requests::text from public.city_request_counts() where city_code = 4115200$q$, '2');
select pg_temp.responde('dono: Cambé com 1 pedido',
  $q$select requests::text from public.city_request_counts() where city_code = 4103701$q$, '1');
select pg_temp.conta('dono: só as duas cidades pedidas',
  'select 1 from public.city_request_counts()', 2);
select pg_temp.conta('dono: não lê a tabela dos pedidos direto (só a conta)',
  'select 1 from public.city_requests', 0);
reset role;

-- Etapa 112: a função do pedido lê as cidades para conferir a cidade, e só lê
set local role service_role;
select pg_temp.passa('servidor: lê as cidades (a função do pedido confere a cidade)',
  'select 1 from public.cities');
select pg_temp.bloqueado('servidor: não libera cidade',
  $q$insert into public.cities (code, name, uf) values (4103701, 'Cambé', 'PR')$q$);
select pg_temp.bloqueado('servidor: não pausa cidade',
  $q$update public.cities set status = 'pausada' where code = 4113700$q$);
select pg_temp.bloqueado('servidor: não apaga cidade',
  $q$delete from public.cities where code = 4113700$q$);
select pg_temp.conta('servidor: não lê os pedidos de aviso', 'select 1 from public.city_requests', 0);
reset role;

-- Etapa 113: quantos clientes têm endereço em cada cidade, só para o dono, sem mostrar endereço
select pg_temp.entra('marina@exemplo.com');
select pg_temp.passa('cliente: guarda um endereço em Cambé - PR',
  $q$insert into public.addresses (user_id, id, label, street, number, district, city)
     values ((select id from quem where email = 'marina@exemplo.com'), 'teste-113-a', 'Teste A',
       'Rua das Acácias', '1', 'Centro', 'Cambé - PR')$q$);
select pg_temp.passa('cliente: guarda outro endereço em Cambé - PR',
  $q$insert into public.addresses (user_id, id, label, street, number, district, city)
     values ((select id from quem where email = 'marina@exemplo.com'), 'teste-113-b', 'Teste B',
       'Rua das Acácias', '2', 'Centro', 'Cambé - PR')$q$);
select pg_temp.responde('cliente: não vê as cidades dos endereços de todos',
  $q$select count(*)::text from public.city_address_texts()$q$, 'erro');
select pg_temp.responde('cliente: não conta os clientes por cidade',
  $q$select count(*)::text from public.city_customer_counts(array['Cambé - PR'], array[4103701])$q$,
  'erro');
reset role;

select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('loja: não vê as cidades dos endereços',
  $q$select count(*)::text from public.city_address_texts()$q$, 'erro');
select pg_temp.responde('loja: não conta os clientes por cidade',
  $q$select count(*)::text from public.city_customer_counts(array['Cambé - PR'], array[4103701])$q$,
  'erro');
reset role;

set role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);
select pg_temp.responde('sem conta: não vê as cidades dos endereços',
  $q$select count(*)::text from public.city_address_texts()$q$, 'erro');
select pg_temp.responde('sem conta: não conta os clientes por cidade',
  $q$select count(*)::text from public.city_customer_counts(array['Cambé - PR'], array[4103701])$q$,
  'erro');
reset role;

select pg_temp.entra('dono@exemplo.com');
select pg_temp.responde('dono: Cambé - PR aparece uma vez nas cidades escritas',
  $q$select count(*)::text from public.city_address_texts() where city = 'Cambé - PR'$q$, '1');
select pg_temp.responde('dono: Cambé com 1 cliente (os dois endereços da Marina contam uma vez)',
  $q$select customers::text from public.city_customer_counts(array['Cambé - PR'], array[4103701])
     where city_code = 4103701$q$, '1');
select pg_temp.responde('dono: a lista das cidades e a dos números têm o mesmo tamanho',
  $q$select count(*)::text
     from public.city_customer_counts(array['Cambé - PR', 'Londrina - PR'], array[4103701])$q$,
  'erro');
select pg_temp.conta('dono: não lê os endereços dos clientes direto',
  'select 1 from public.addresses where user_id <> (select auth.uid())', 0);
reset role;

select json_agg(r order by n) as resultado from r;
