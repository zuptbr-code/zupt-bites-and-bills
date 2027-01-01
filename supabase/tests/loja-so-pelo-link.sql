-- Etapa 114 (docs/plano-so-pelo-link.md): teste da loja só pelo link
-- (20270101120000_loja_so_pelo_link.sql), no banco de TESTE. Monta as próprias contas e uma loja
-- só daqui, e desfaz tudo no fim (nada fica gravado). A resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem (email text, id uuid) on commit drop;
insert into quem values
  ('dono-114@teste.zupt', gen_random_uuid()), ('loja-114@teste.zupt', gen_random_uuid()),
  ('outra-114@teste.zupt', gen_random_uuid()), ('nova-114@teste.zupt', gen_random_uuid());
grant select on quem to anon, authenticated;
insert into auth.users (id, email) select id, email from quem;
insert into public.user_roles (user_id, role)
  select id, case when email like 'dono%' then 'dono' else 'loja' end from quem;

-- A loja do teste, aprovada, da conta "loja-114".
insert into public.stores (slug, owner_id, owner_email, name, category, minutes, status)
  select 'loja-114-teste', id, email, 'Loja 114', 'lanches', 30, 'aprovada'
  from quem where email = 'loja-114@teste.zupt';

-- A marca do cardápio antes e depois de a loja ligar.
create temp table marca (antes text, depois text) on commit drop;
grant all on marca to anon, authenticated;

create function pg_temp.entra(p_email text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', (select id from quem where email = p_email), 'role', 'authenticated',
    'email', p_email)::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;
create function pg_temp.visitante() returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '{"role": "anon"}', true);
  perform set_config('role', 'anon', true);
end;
$$;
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
exception when others then
  insert into r (teste, ok, detalhe) values (p_teste, false, sqlerrm);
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

-- Tudo começa desligado, em todas as lojas.
select pg_temp.conta('todas as lojas começam desligadas',
  $q$select 1 from public.stores where link_only_allowed or link_only$q$, 0);

-- O visitante lê as duas colunas e não muda nada.
select pg_temp.visitante();
select pg_temp.conta('o visitante lê as duas colunas',
  $q$select link_only_allowed, link_only from public.stores where slug = 'loja-114-teste'$q$, 1);
select pg_temp.bloqueado('o visitante não liga a loja',
  $q$update public.stores set link_only = true where slug = 'loja-114-teste'$q$);
select pg_temp.bloqueado('o visitante não libera a loja',
  $q$update public.stores set link_only_allowed = true where slug = 'loja-114-teste'$q$);
insert into marca (antes) select public.catalog_version();
reset role;

-- Sem a liberação do dono, a loja não liga e não se libera.
select pg_temp.entra('loja-114@teste.zupt');
select pg_temp.passa('a loja muda a sua loja',
  $q$update public.stores set link_only = true, link_only_allowed = true where slug = 'loja-114-teste'$q$);
reset role;
select pg_temp.vale('sem a liberação, continua desligada',
  $q$select not link_only and not link_only_allowed from public.stores where slug = 'loja-114-teste'$q$);

-- Outra loja não mexe.
select pg_temp.entra('outra-114@teste.zupt');
select pg_temp.bloqueado('outra loja não mexe',
  $q$update public.stores set link_only = true, link_only_allowed = true where slug = 'loja-114-teste'$q$);
reset role;

-- O dono libera.
select pg_temp.entra('dono-114@teste.zupt');
select pg_temp.passa('o dono libera a loja',
  $q$update public.stores set link_only_allowed = true where slug = 'loja-114-teste'$q$);
reset role;
select pg_temp.vale('liberada, a loja ainda não ligou',
  $q$select link_only_allowed and not link_only from public.stores where slug = 'loja-114-teste'$q$);

-- A loja liberada liga e desliga, e não tira a liberação do dono.
select pg_temp.entra('loja-114@teste.zupt');
select pg_temp.passa('a loja liberada liga',
  $q$update public.stores set link_only = true where slug = 'loja-114-teste'$q$);
reset role;
select pg_temp.vale('ligada', $q$select link_only_allowed and link_only from public.stores where slug = 'loja-114-teste'$q$);
select pg_temp.entra('loja-114@teste.zupt');
select pg_temp.passa('a loja liberada desliga',
  $q$update public.stores set link_only = false where slug = 'loja-114-teste'$q$);
reset role;
select pg_temp.vale('desligada', $q$select link_only_allowed and not link_only from public.stores where slug = 'loja-114-teste'$q$);
select pg_temp.entra('loja-114@teste.zupt');
select pg_temp.passa('a loja liga de novo',
  $q$update public.stores set link_only = true where slug = 'loja-114-teste'$q$);
select pg_temp.passa('a loja tenta tirar a liberação',
  $q$update public.stores set link_only_allowed = false where slug = 'loja-114-teste'$q$);
reset role;
select pg_temp.vale('a liberação continua a do dono, e a loja, ligada',
  $q$select link_only_allowed and link_only from public.stores where slug = 'loja-114-teste'$q$);

-- A marca do cardápio mudou (os outros celulares leem logo a mudança).
select pg_temp.visitante();
update marca set depois = public.catalog_version();
-- O visitante continua abrindo a loja ligada (o link e o QR code).
select pg_temp.conta('o visitante abre a loja ligada',
  $q$select 1 from public.stores where slug = 'loja-114-teste' and link_only$q$, 1);
reset role;
select pg_temp.vale('a marca do cardápio muda quando a loja liga',
  $q$select antes is not null and depois is not null and antes <> depois from marca$q$);

-- O dono tira a liberação, e o botão da loja desliga junto.
select pg_temp.entra('dono-114@teste.zupt');
select pg_temp.passa('o dono tira a liberação',
  $q$update public.stores set link_only_allowed = false where slug = 'loja-114-teste'$q$);
reset role;
select pg_temp.vale('sem a liberação, o botão desliga junto',
  $q$select not link_only_allowed and not link_only from public.stores where slug = 'loja-114-teste'$q$);

-- Do jeito que o app salva (uma gravação só, que cria ou muda a loja): a mesma regra.
select pg_temp.entra('loja-114@teste.zupt');
select pg_temp.passa('a loja salva do jeito do app',
  $q$insert into public.stores (slug, owner_id, owner_email, name, category, minutes, link_only_allowed, link_only)
     select 'loja-114-teste', id, email, 'Loja 114', 'lanches', 30, true, true from quem where email = 'loja-114@teste.zupt'
     on conflict (slug) do update set name = excluded.name, link_only_allowed = excluded.link_only_allowed, link_only = excluded.link_only$q$);
reset role;
select pg_temp.vale('salvando do jeito do app, sem a liberação, continua desligada',
  $q$select not link_only_allowed and not link_only from public.stores where slug = 'loja-114-teste'$q$);
select pg_temp.entra('dono-114@teste.zupt');
select pg_temp.passa('o dono libera do jeito do app',
  $q$insert into public.stores (slug, name, category, minutes, link_only_allowed, link_only)
     values ('loja-114-teste', 'Loja 114', 'lanches', 30, true, false)
     on conflict (slug) do update set link_only_allowed = excluded.link_only_allowed, link_only = excluded.link_only$q$);
reset role;
select pg_temp.entra('loja-114@teste.zupt');
select pg_temp.passa('a loja liga do jeito do app (com a liberação antiga no celular)',
  $q$insert into public.stores (slug, owner_id, owner_email, name, category, minutes, link_only_allowed, link_only)
     select 'loja-114-teste', id, email, 'Loja 114', 'lanches', 30, false, true from quem where email = 'loja-114@teste.zupt'
     on conflict (slug) do update set link_only_allowed = excluded.link_only_allowed, link_only = excluded.link_only$q$);
reset role;
select pg_temp.vale('ligada, e a liberação continua a do dono',
  $q$select link_only_allowed and link_only from public.stores where slug = 'loja-114-teste'$q$);

-- O resto da trava da loja continua igual.
select pg_temp.entra('loja-114@teste.zupt');
select pg_temp.passa('a loja muda o nome',
  $q$update public.stores set name = 'Loja 114 nova' where slug = 'loja-114-teste'$q$);
select pg_temp.bloqueado('a loja continua sem mudar a situação',
  $q$update public.stores set status = 'suspensa' where slug = 'loja-114-teste'$q$);
select pg_temp.bloqueado('a loja continua sem mudar a nota',
  $q$update public.stores set rating = '5,0' where slug = 'loja-114-teste'$q$);
reset role;

-- Uma loja nova não nasce liberada; a que tenta nascer ligada nasce desligada.
select pg_temp.entra('nova-114@teste.zupt');
select pg_temp.bloqueado('a loja nova não nasce liberada',
  $q$insert into public.stores (slug, owner_id, owner_email, name, category, minutes, link_only_allowed) values ('loja-114-nova', (select id from quem where email = 'nova-114@teste.zupt'), 'nova-114@teste.zupt', 'Loja nova 114', 'lanches', 30, true)$q$);
select pg_temp.passa('a loja nova nasce (aguardando)',
  $q$insert into public.stores (slug, owner_id, owner_email, name, category, minutes, link_only) values ('loja-114-nova', (select id from quem where email = 'nova-114@teste.zupt'), 'nova-114@teste.zupt', 'Loja nova 114', 'lanches', 30, true)$q$);
reset role;
select pg_temp.vale('a loja nova nasce desligada',
  $q$select not link_only_allowed and not link_only from public.stores where slug = 'loja-114-nova'$q$);

select json_agg(r order by n) as resultado from r;
rollback;
