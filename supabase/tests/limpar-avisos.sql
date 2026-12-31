-- Teste de "Limpar avisos" (20261231230000_limpar_avisos.sql), no banco de TESTE. Tudo roda
-- dentro de uma transação desfeita no fim: nada fica gravado.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;
create temp table quem on commit drop as
  select email, id from auth.users where email in ('marina@exemplo.com', 'loja@exemplo.com');
grant select on quem to anon, authenticated;

-- Um aviso para cada uma das duas contas de exemplo.
insert into public.notices (user_id, id, data, read)
  select id, 'teste-limpar-' || left(email, 4), '{"title":"Teste"}'::jsonb, false from quem;

create function pg_temp.como(p_email text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', (select id from quem where email = p_email), 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;
create function pg_temp.conta(p_teste text, p_sql text, p_linhas integer) returns void
language plpgsql as $$
declare
  linhas integer;
begin
  execute p_sql;
  get diagnostics linhas = row_count;
  insert into r (teste, ok, detalhe) values (p_teste, linhas = p_linhas, linhas || ' linha(s)');
exception when others then
  insert into r (teste, ok, detalhe) values (p_teste, p_linhas = 0, sqlerrm);
end;
$$;

-- Quem não entrou não apaga nada.
select set_config('request.jwt.claims', '{"role": "anon"}', true);
set local role anon;
select pg_temp.conta('visitante não apaga avisos',
  $q$delete from public.notices where id like 'teste-limpar-%'$q$, 0);
reset role;

-- A cliente apaga só os seus: o da loja continua.
select pg_temp.como('marina@exemplo.com');
select pg_temp.conta('a cliente não apaga o aviso de outra conta',
  $q$delete from public.notices where id = 'teste-limpar-loja'$q$, 0);
select pg_temp.conta('a cliente apaga os seus avisos',
  $q$delete from public.notices where user_id = (select id from quem where email = 'marina@exemplo.com') and id like 'teste-limpar-%'$q$, 1);
reset role;
insert into r (teste, ok, detalhe)
  select 'o aviso da outra conta continua no banco', count(*) = 1, count(*) || ' aviso(s)'
  from public.notices where id = 'teste-limpar-loja';

select json_agg(r order by n) as resultado from r;
rollback;
