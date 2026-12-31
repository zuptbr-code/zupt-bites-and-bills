-- Etapa 98 do plano final (U1): teste dos dados pessoais, no banco de TESTE, depois da mudança
-- 20261230040000_dados_pessoais.sql. Tudo roda dentro de uma transação desfeita no fim: nada
-- fica gravado. Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos
-- testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com', 'dono@exemplo.com');
grant select on quem to anon, authenticated;

-- "Bloqueado": dá erro ou não mexe em nenhuma linha.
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
-- "Passa": funciona e mexe em pelo menos uma linha.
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
-- "Conta": quantas linhas a leitura devolve (sem poder ler, vale como nenhuma).
create function pg_temp.conta(p_teste text, p_sql text, p_esperado integer) returns void
language plpgsql as $$
declare
  total integer;
begin
  execute 'select count(*) from (' || p_sql || ') x' into total;
  insert into r (teste, ok, detalhe) values (p_teste, total = p_esperado, total || ' linha(s)');
exception when insufficient_privilege then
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

-- Visitante sem conta
select set_config('request.jwt.claims', '{"role": "anon"}', true);
set local role anon;
select pg_temp.conta('visitante: vê a página das lojas aprovadas',
  'select slug, name, photo, cover, address, phone, whatsapp, hours, sections from public.stores', 5);
select pg_temp.conta('visitante: não lê a conta da loja', 'select owner_email from public.stores', 0);
select pg_temp.conta('visitante: não lê o motivo da Situação', 'select status_reason from public.stores', 0);
select pg_temp.conta('visitante: não lê tudo de uma vez', 'select * from public.stores', 0);
select pg_temp.conta('visitante: não vê a chave Pix', 'select pix_key from public.owner_settings', 0);
select pg_temp.bloqueado('visitante: não usa a função da conta e do motivo',
  'select * from public.store_private_fields()');
reset role;

-- Cliente (Marina)
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('cliente: vê a página das lojas aprovadas',
  'select slug, name, phone, whatsapp, address from public.stores', 5);
select pg_temp.conta('cliente: não lê a conta da loja', 'select owner_email from public.stores', 0);
select pg_temp.conta('cliente: não vê a chave Pix', 'select pix_key from public.owner_settings', 0);
select pg_temp.conta('cliente: a função não mostra nenhuma loja',
  'select * from public.store_private_fields()', 0);
reset role;

-- Entregador
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('entregador: não vê a chave Pix', 'select pix_key from public.owner_settings', 0);
select pg_temp.conta('entregador: a função não mostra nenhuma loja',
  'select * from public.store_private_fields()', 0);
reset role;

-- Conta de loja (dona das 5 lojas de exemplo)
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('loja: vê a chave Pix para pagar no Financeiro',
  'select pix_key, receiver, due_day, billing from public.owner_settings', 1);
select pg_temp.conta('loja: a função mostra a conta e o motivo das lojas dela',
  'select * from public.store_private_fields()', 5);
select pg_temp.passa('loja: liga e desliga Receber pedidos como o app novo manda',
  $q$insert into public.stores (slug, name, kind, category, minutes, open)
     select slug, name, kind, category, minutes, not open from public.stores
     where slug = 'brasa-do-bairro'
     on conflict (slug) do update set open = excluded.open, name = excluded.name$q$);
select pg_temp.passa('loja: cria uma loja nova com a conta dela',
  $q$insert into public.stores (slug, owner_email, name, kind, category, minutes)
     values ('loja-nova-98', 'loja@exemplo.com', 'Loja nova', 'comida', 'Lanches', 30)$q$);
select pg_temp.bloqueado('loja: não cria loja com a conta de outra pessoa',
  $q$insert into public.stores (slug, owner_email, name, kind, category, minutes)
     values ('loja-nova-98b', 'outra@exemplo.com', 'Loja nova', 'comida', 'Lanches', 30)$q$);
select pg_temp.bloqueado('loja: não muda o próprio motivo',
  $q$update public.stores set status_reason = 'x' where slug = 'brasa-do-bairro'$q$);
reset role;

-- Dono da Zupz
select pg_temp.entra('dono@exemplo.com');
select pg_temp.conta('dono: vê as configurações', 'select * from public.owner_settings', 1);
select pg_temp.conta('dono: a função mostra a conta e o motivo de todas as lojas',
  'select * from public.store_private_fields()', 6);
select pg_temp.passa('dono: muda a Situação e o motivo como o app novo manda',
  $q$update public.stores set status_reason = 'Teste do motivo' where slug = 'pet-amigo'$q$);
select pg_temp.passa('dono: salva as configurações',
  $q$update public.owner_settings set receiver = receiver where id$q$);
reset role;

-- Uma loja que ainda espera a aprovação não vê a chave Pix
update public.stores set status = 'aguardando' where owner_id = (select id from quem where email = 'loja@exemplo.com');
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('loja esperando a aprovação: não vê a chave Pix',
  'select pix_key from public.owner_settings', 0);
reset role;

select json_agg(r order by n) as resultado from r;
