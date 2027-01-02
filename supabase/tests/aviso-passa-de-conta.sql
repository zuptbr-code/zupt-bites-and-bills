-- Ajuste dos avisos (o dono aprovou em 02/01/2027: "Pode fazer o ajuste dos avisos sim"): teste no
-- banco de TESTE. O celular passa para a conta que está usando o app nele: quando uma conta guarda
-- um celular que outra conta já tinha guardado na mesma área, a linha antiga sai e a nova entra.
-- As outras áreas e os outros celulares não mudam; ninguém guarda em nome de outra pessoa, nem
-- muda ou apaga a linha de outra conta. Tudo roda dentro de uma transação desfeita no fim: nada
-- fica gravado e nenhum aviso sai.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com');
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

-- Como o app guarda o celular (o "upsert" do app: uma linha por celular e por área).
create function pg_temp.guarda(p_endpoint text, p_area text, p_auth text) returns text
language sql as $$
  select format(
    $f$insert into public.push_subscriptions (endpoint, area, keys) values (%L, %L, %L)
       on conflict (endpoint, area) do update
       set endpoint = excluded.endpoint, area = excluded.area, keys = excluded.keys$f$,
    p_endpoint, p_area, json_build_object('p256dh', 'a', 'auth', p_auth)::text);
$$;
grant execute on function pg_temp.guarda(text, text, text) to authenticated;
-- Quem tem a linha (só olhando, fora das contas).
create function pg_temp.dono(p_endpoint text, p_area text) returns text
language sql as $$
  select coalesce(string_agg(q.email, ','), 'ninguém')
  from public.push_subscriptions p join quem q on q.id = p.user_id
  where p.endpoint = p_endpoint and p.area = p_area;
$$;
create function pg_temp.igual(p_teste text, p_valor text, p_esperado text) returns void
language plpgsql as $$
begin
  insert into r (teste, ok, detalhe) values (p_teste, p_valor = p_esperado, p_valor);
end;
$$;

-- A Marina guarda o celular 1 na área da loja (como a outra conta do dono no teste) e na área do
-- cliente; o entregador guarda o celular 2 dele.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.passa('Marina guarda o celular 1 na área da loja', pg_temp.guarda('https://exemplo.invalid/celular-1', 'loja', 'm1'));
select pg_temp.passa('Marina guarda o celular 1 na área do cliente', pg_temp.guarda('https://exemplo.invalid/celular-1', 'cliente', 'm2'));
reset role;
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.passa('o entregador guarda o celular 2', pg_temp.guarda('https://exemplo.invalid/celular-2', 'entregador', 'e1'));
reset role;

-- O caso do teste no celular: a conta da loja entra no Painel da loja no celular 1.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.passa('a loja guarda o celular 1 (antes, o banco recusava)', pg_temp.guarda('https://exemplo.invalid/celular-1', 'loja', 'l1'));
select pg_temp.conta('a loja vê a linha dela', $q$select 1 from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-1' and area = 'loja'$q$, 1);
select pg_temp.passa('a loja guarda de novo, sem erro', pg_temp.guarda('https://exemplo.invalid/celular-1', 'loja', 'l2'));
reset role;
select pg_temp.igual('o celular 1, na área da loja, agora é da loja', pg_temp.dono('https://exemplo.invalid/celular-1', 'loja'), 'loja@exemplo.com');
select pg_temp.conta('continua uma linha só por celular e por área', $q$select 1 from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-1' and area = 'loja'$q$, 1);
select pg_temp.conta('a chave do celular é a mais nova', $q$select 1 from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-1' and area = 'loja' and keys ->> 'auth' = 'l2'$q$, 1);
select pg_temp.igual('a área do cliente do celular 1 continua da Marina', pg_temp.dono('https://exemplo.invalid/celular-1', 'cliente'), 'marina@exemplo.com');
select pg_temp.igual('o celular 2 continua do entregador', pg_temp.dono('https://exemplo.invalid/celular-2', 'entregador'), 'entregador@exemplo.com');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('a Marina não vê mais a linha da loja do celular 1', $q$select 1 from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-1' and area = 'loja'$q$, 0);
reset role;

-- Ninguém guarda em nome de outra pessoa, e a tentativa não tira a linha de ninguém.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.bloqueado('Marina não guarda o celular 1 em nome da loja', $q$insert into public.push_subscriptions (endpoint, user_id, area, keys) values ('https://exemplo.invalid/celular-1', (select id from quem where email = 'loja@exemplo.com'), 'loja', '{"p256dh": "a", "auth": "x"}')$q$);
select pg_temp.bloqueado('Marina não guarda o celular 2 em nome do entregador', $q$insert into public.push_subscriptions (endpoint, user_id, area, keys) values ('https://exemplo.invalid/celular-2', (select id from quem where email = 'entregador@exemplo.com'), 'entregador', '{"p256dh": "a", "auth": "x"}')$q$);
-- Mudar ou apagar a linha de outra conta continua sem efeito.
select pg_temp.bloqueado('Marina não passa a linha do celular 2 para ela', $q$update public.push_subscriptions set user_id = (select id from quem where email = 'marina@exemplo.com') where endpoint = 'https://exemplo.invalid/celular-2'$q$);
select pg_temp.bloqueado('Marina não apaga a linha da loja', $q$delete from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-1' and area = 'loja'$q$);
reset role;
select pg_temp.igual('depois das tentativas, o celular 1 continua da loja', pg_temp.dono('https://exemplo.invalid/celular-1', 'loja'), 'loja@exemplo.com');
select pg_temp.igual('depois das tentativas, o celular 2 continua do entregador', pg_temp.dono('https://exemplo.invalid/celular-2', 'entregador'), 'entregador@exemplo.com');

-- Quem não entrou na conta não guarda nem tira nada.
set local role anon;
select pg_temp.bloqueado('sem entrar, não guarda celular', pg_temp.guarda('https://exemplo.invalid/celular-1', 'loja', 'x'));
reset role;
select pg_temp.igual('sem entrar, o celular 1 continua da loja', pg_temp.dono('https://exemplo.invalid/celular-1', 'loja'), 'loja@exemplo.com');

-- A Marina usa o app no celular 1 de novo: o celular volta para ela.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.passa('Marina guarda o celular 1 de novo na área da loja', pg_temp.guarda('https://exemplo.invalid/celular-1', 'loja', 'm3'));
reset role;
select pg_temp.igual('o celular 1, na área da loja, volta para a Marina', pg_temp.dono('https://exemplo.invalid/celular-1', 'loja'), 'marina@exemplo.com');

-- O Sair: cada conta tira só a linha dela, só da área dela.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.passa('Marina sai da área do cliente: a linha dela sai', $q$delete from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-1' and area = 'cliente'$q$);
reset role;
select pg_temp.igual('a área da loja do celular 1 continua', pg_temp.dono('https://exemplo.invalid/celular-1', 'loja'), 'marina@exemplo.com');
select pg_temp.conta('a área do cliente do celular 1 ficou sem linha', $q$select 1 from public.push_subscriptions where endpoint = 'https://exemplo.invalid/celular-1' and area = 'cliente'$q$, 0);

select json_agg(r order by n) as resultado from r;
rollback;
