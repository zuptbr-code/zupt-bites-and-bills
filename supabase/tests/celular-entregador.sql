-- Etapa 108 do plano final: teste da pergunta "este celular é de entregador?" só para quem
-- entrou, e da conferência do cadastro logo antes de criar a conta, no banco de TESTE. Tudo roda
-- dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'entregador@exemplo.com');
grant select on quem to anon, authenticated;

-- O celular do entregador de exemplo (só os números, e escrito com parênteses e traço) e um
-- celular que não é de nenhum entregador.
create temp table cel on commit drop as
  select digits as dele,
         regexp_replace(digits, '^(\d{2})(\d{5})(\d{4})$', '(\1) \2-\3') as dele_escrito,
         '35900001080'::text as livre
  from (
    select regexp_replace(phone, '\D', '', 'g') as digits from public.courier_profiles
    where user_id = (select id from quem where email = 'entregador@exemplo.com')
  ) c;
grant select on cel to anon, authenticated;

-- "Responde": o que a consulta devolve, ou "erro".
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
create function pg_temp.entra(p_email text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', (select id from quem where email = p_email), 'role', 'authenticated',
    'email', p_email)::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;
-- O que a conferência do cadastro devolve para uma conta nova com estes dados.
create function pg_temp.cadastro(p_dados jsonb) returns text
language sql as $$
  select private.before_user_created(jsonb_build_object(
    'metadata', jsonb_build_object('name', 'before-user-created'),
    'user', jsonb_build_object('email', 'novo@exemplo.com', 'user_metadata', p_dados)))::text;
$$;

select pg_temp.vale('o banco de teste tem o entregador de exemplo com celular',
  $q$select length(dele) = 11 and dele_escrito like '(%' from cel$q$);
select pg_temp.vale('o celular livre não é de nenhum entregador',
  $q$select not exists (select 1 from public.courier_profiles
     where regexp_replace(phone, '\D', '', 'g') = (select livre from cel))$q$);

-- A conferência do cadastro (o gancho "before user created")
select pg_temp.vale('só o Entrar do Supabase chama a conferência do cadastro',
  $q$select has_function_privilege('supabase_auth_admin', 'private.before_user_created(jsonb)', 'execute')
     and not has_function_privilege('anon', 'private.before_user_created(jsonb)', 'execute')
     and not has_function_privilege('authenticated', 'private.before_user_created(jsonb)', 'execute')$q$);
select pg_temp.vale('entregador novo com o celular de outro entregador: a conta não é criada',
  $q$select pg_temp.cadastro(jsonb_build_object('area', 'entregador', 'name', 'Novo',
     'phone', (select dele_escrito from cel)))::jsonb
     = '{"error": {"message": "courier_phone_taken", "http_code": 409}}'::jsonb$q$);
select pg_temp.vale('o mesmo celular só com os números: também recusado',
  $q$select pg_temp.cadastro(jsonb_build_object('area', 'entregador',
     'phone', (select dele from cel)))::jsonb -> 'error' ->> 'message' = 'courier_phone_taken'$q$);
select pg_temp.responde('entregador novo com celular livre: passa',
  $q$select pg_temp.cadastro(jsonb_build_object('area', 'entregador', 'name', 'Novo',
     'phone', (select livre from cel)))$q$, '{}');
select pg_temp.responde('cliente novo com o celular de um entregador: passa',
  $q$select pg_temp.cadastro(jsonb_build_object('area', 'cliente',
     'phone', (select dele_escrito from cel)))$q$, '{}');
select pg_temp.responde('loja nova com o celular de um entregador: passa',
  $q$select pg_temp.cadastro(jsonb_build_object('area', 'loja',
     'phone', (select dele_escrito from cel)))$q$, '{}');
select pg_temp.responde('entrada nova com o Google (sem área): passa',
  $q$select pg_temp.cadastro(jsonb_build_object('full_name', 'Pessoa', 'email', 'g@exemplo.com'))$q$,
  '{}');
select pg_temp.responde('sem os dados do cadastro: passa',
  $q$select private.before_user_created('{"user": {}}'::jsonb)::text$q$, '{}');
select pg_temp.responde('dados do cadastro vazios (null): passa',
  $q$select private.before_user_created('{"user": {"user_metadata": null}}'::jsonb)::text$q$, '{}');
select pg_temp.responde('entregador sem celular: passa (a tela já pede o celular)',
  $q$select pg_temp.cadastro(jsonb_build_object('area', 'entregador', 'phone', ''))$q$, '{}');

-- A pergunta courier_phone_taken
select pg_temp.vale('quem não entrou não pode fazer a pergunta (as duas funções)',
  $q$select not has_function_privilege('anon', 'public.courier_phone_taken(text)', 'execute')
     and not has_function_privilege('anon', 'private.courier_phone_taken(text)', 'execute')$q$);
select pg_temp.vale('quem entrou continua podendo (as duas funções)',
  $q$select has_function_privilege('authenticated', 'public.courier_phone_taken(text)', 'execute')
     and has_function_privilege('authenticated', 'private.courier_phone_taken(text)', 'execute')$q$);

set role anon;
select pg_temp.responde('visitante: a pergunta é recusada',
  $q$select public.courier_phone_taken((select dele_escrito from cel))::text$q$, 'erro');
reset role;

select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('quem entrou: o celular de outro entregador é de entregador',
  $q$select public.courier_phone_taken((select dele_escrito from cel))::text$q$, 'true');
select pg_temp.responde('quem entrou: o celular livre não é',
  $q$select public.courier_phone_taken((select livre from cel))::text$q$, 'false');
reset role;

select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('o próprio entregador: o celular dele não conta como de outro',
  $q$select public.courier_phone_taken((select dele_escrito from cel))::text$q$, 'false');
reset role;

select pg_temp.vale('continua a trava de um celular por entregador',
  $q$select exists (select 1 from pg_indexes where schemaname = 'public'
     and indexname = 'courier_profiles_phone_key')$q$);

select json_agg(r order by n) as resultado from r;
