-- Etapa F4 da finalização: teste dos códigos do celular que o dono manda pelo WhatsApp.
-- Monta as próprias contas e desfaz tudo no fim (nada fica gravado). Roda no banco de teste ou
-- num banco montado só com as mudanças; a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem (email text, id uuid) on commit drop;
insert into quem values
  ('dono-f4@teste.zupt', gen_random_uuid()), ('cliente-f4@teste.zupt', gen_random_uuid()),
  ('entregador-f4@teste.zupt', gen_random_uuid()), ('confirmado-f4@teste.zupt', gen_random_uuid());
grant select on quem to anon, authenticated;
insert into auth.users (id, email, phone, phone_confirmed_at)
select id, email,
       case when email like 'confirmado%' then '5535977770004' end,
       case when email like 'confirmado%' then now() end
from quem;
insert into public.user_roles (user_id, role)
select id, 'dono' from quem where email like 'dono%';
-- A conta nova já ganha o perfil (gatilho do banco): só o nome muda.
update public.profiles set name = 'Cliente F4'
where id = (select id from quem where email like 'cliente%');
update public.profiles set name = ''
where id = (select id from quem where email like 'entregador%');
insert into public.courier_profiles (user_id, name, phone)
select id, 'Entregador F4', '(35) 97777-0002' from quem where email like 'entregador%';

-- O cliente pediu dois códigos (vale o último), o entregador um, um código venceu (11 minutos)
-- e a conta "confirmado" já confirmou o celular com o seu código.
insert into private.sms_codes (user_id, phone, code, created_at)
select id, '5535977770001', '111111', now() - interval '2 minutes' from quem where email like 'cliente%'
union all
select id, '5535977770001', '222222', now() - interval '1 minute' from quem where email like 'cliente%'
union all
select id, '5535977770002', '333333', now() - interval '30 seconds' from quem where email like 'entregador%'
union all
select id, '5535977770003', '444444', now() - interval '11 minutes' from quem where email like 'dono%'
union all
select id, '5535977770004', '555555', now() - interval '3 minutes' from quem where email like 'confirmado%';

create function pg_temp.entra(p_email text) returns void
language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object(
    'sub', (select id from quem where email = p_email), 'role', 'authenticated',
    'email', p_email)::text, true);
  -- O mesmo, no jeito antigo (bancos montados só com os scripts de início do Supabase).
  perform set_config('request.jwt.claim.sub', (select id from quem where email = p_email)::text, true);
  perform set_config('role', 'authenticated', true);
end;
$$;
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
create function pg_temp.recusa(p_teste text, p_sql text) returns void
language plpgsql as $$
declare
  total integer;
begin
  execute 'select count(*) from (' || p_sql || ') x' into total;
  insert into r (teste, ok, detalhe) values (p_teste, total = 0, total || ' linha(s)');
exception when others then
  insert into r (teste, ok, detalhe) values (p_teste, true, sqlerrm);
end;
$$;

select pg_temp.entra('dono-f4@teste.zupt');
select pg_temp.vale('o dono vê o último código do cliente, com o nome',
  $q$select exists (select 1 from public.phone_codes_for_owner()
     where code = '222222' and phone = '5535977770001' and name = 'Cliente F4')$q$);
select pg_temp.vale('o código mais velho do mesmo cliente não aparece',
  $q$select not exists (select 1 from public.phone_codes_for_owner() where code = '111111')$q$);
select pg_temp.vale('o dono vê o código do entregador, com o nome',
  $q$select exists (select 1 from public.phone_codes_for_owner()
     where code = '333333' and name = 'Entregador F4')$q$);
select pg_temp.vale('o código de mais de 10 minutos não aparece',
  $q$select not exists (select 1 from public.phone_codes_for_owner() where code = '444444')$q$);
select pg_temp.vale('o código já usado para confirmar o celular não aparece',
  $q$select not exists (select 1 from public.phone_codes_for_owner() where code = '555555')$q$);
select pg_temp.vale('o mais novo vem primeiro',
  $q$select (select code from public.phone_codes_for_owner() limit 1) = '333333'$q$);
reset role;

select pg_temp.entra('cliente-f4@teste.zupt');
select pg_temp.recusa('o cliente não vê código nenhum', 'select * from public.phone_codes_for_owner()');
select pg_temp.recusa('o cliente não chama a função de dentro', 'select * from private.phone_codes_for_owner()');
select pg_temp.recusa('o cliente não lê a tabela dos códigos', 'select * from private.sms_codes');
reset role;

select pg_temp.entra('entregador-f4@teste.zupt');
select pg_temp.recusa('o entregador não vê código nenhum', 'select * from public.phone_codes_for_owner()');
reset role;

set local role anon;
select pg_temp.recusa('quem não entrou não vê código nenhum', 'select * from public.phone_codes_for_owner()');
reset role;

select json_agg(r order by n) as resultado from r;
rollback;
