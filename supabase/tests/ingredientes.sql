-- Polimento 75: teste dos ingredientes da cozinha, no banco de TESTE. A conta de loja guarda os
-- ingredientes dos seus itens e lê; a Zupt lê; o cliente e quem não entrou não leem nem mudam.
-- Tudo roda dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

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
create function pg_temp.entra(p_email text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', (select id from quem where email = p_email), 'role', 'authenticated',
    'email', p_email)::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;


-- A loja guarda os ingredientes do Espaguete e lê.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.passa('loja: guarda os ingredientes do seu item', $q$insert into public.item_kitchen (item_id, store_slug, ingredients) values ('espaguete-ao-sugo', 'cantina-da-nona', 'Massa, molho de tomate, manjericão') on conflict (item_id) do update set ingredients = excluded.ingredients$q$);
select pg_temp.passa('loja: muda os ingredientes', $q$update public.item_kitchen set ingredients = 'Massa, molho, queijo' where item_id = 'espaguete-ao-sugo'$q$);
select pg_temp.conta('loja: lê os ingredientes', $q$select 1 from public.item_kitchen where item_id = 'espaguete-ao-sugo' and ingredients = 'Massa, molho, queijo'$q$, 1);
select pg_temp.bloqueado('loja: não põe o item de uma loja em outra', $q$insert into public.item_kitchen (item_id, store_slug, ingredients) values ('brasa-classico', 'cantina-da-nona', 'x')$q$);
select pg_temp.bloqueado('loja: no máximo 300 letras', $q$update public.item_kitchen set ingredients = repeat('a', 301) where item_id = 'espaguete-ao-sugo'$q$);
reset role;

-- A Zupt lê, mas não muda.
select pg_temp.entra('dono@exemplo.com');
select pg_temp.conta('Zupt: lê os ingredientes', $q$select 1 from public.item_kitchen where item_id = 'espaguete-ao-sugo'$q$, 1);
select pg_temp.bloqueado('Zupt: não muda os ingredientes', $q$update public.item_kitchen set ingredients = 'x' where item_id = 'espaguete-ao-sugo'$q$);
reset role;

-- O cliente nunca vê nem muda.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('cliente: não lê os ingredientes', $q$select 1 from public.item_kitchen$q$, 0);
select pg_temp.bloqueado('cliente: não muda os ingredientes', $q$update public.item_kitchen set ingredients = 'x' where item_id = 'espaguete-ao-sugo'$q$);
select pg_temp.bloqueado('cliente: não guarda ingredientes', $q$insert into public.item_kitchen (item_id, store_slug, ingredients) values ('brasa-classico', 'brasa-do-bairro', 'x')$q$);
reset role;

-- Quem não entrou também não.
set local role anon;
select pg_temp.conta('sem entrar: não lê os ingredientes', $q$select 1 from public.item_kitchen$q$, 0);
select pg_temp.bloqueado('sem entrar: não guarda ingredientes', $q$insert into public.item_kitchen (item_id, store_slug, ingredients) values ('brasa-classico', 'brasa-do-bairro', 'x')$q$);
reset role;

-- O cardápio continua igual para o cliente.
set local role anon;
select pg_temp.conta('o cardápio continua aberto para todos', $q$select 1 from public.menu_items where id = 'espaguete-ao-sugo'$q$, 1);
reset role;

select json_agg(r order by n) as resultado from r;
