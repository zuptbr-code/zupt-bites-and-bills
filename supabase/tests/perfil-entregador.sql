-- Etapa 80 (plano do perfil do entregador): teste do perfil do entregador, no banco de TESTE.
-- A foto, o veículo e a placa, a chave Pix e quem vê cada um. Tudo roda dentro de uma transação
-- desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com',
                  'dono@exemplo.com')
  union all
  -- Outro entregador qualquer.
  (select email, id from auth.users u
   where email like 'bruno.%@exemplo.com'
     and exists (select 1 from public.courier_profiles c where c.user_id = u.id)
   order by email limit 1);
update quem set email = 'outro' where email like 'bruno.%';
grant select on quem to anon, authenticated;

-- Para testar a loja com o convite sem resposta: só aqui, o Mercado Sol passa a ser da Marina
-- (o Rafael tem o convite do Mercado Sol e ainda não respondeu).
update public.stores set owner_id = (select id from quem where email = 'marina@exemplo.com')
  where slug = 'mercado-sol';
-- Etapa 82: o cliente vê o entregador durante a entrega. Aqui a Marina testa só a loja dela, então
-- os pedidos dela em entrega ficam sem cliente (só dentro deste teste).
update public.orders set customer_id = null
  where customer_id = (select id from quem where email = 'marina@exemplo.com') and status in ('saiu', 'chegou');
delete from public.courier_details where user_id = (select id from quem where email = 'entregador@exemplo.com');
delete from public.courier_pix where user_id = (select id from quem where email = 'entregador@exemplo.com');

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



-- O Rafael guarda o perfil e a chave.
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.bloqueado('moto sem placa não passa', $q$insert into public.courier_details (user_id, vehicle, vehicle_model) values (auth.uid(), 'moto', 'Honda CG preta')$q$);
select pg_temp.bloqueado('bicicleta com placa não passa', $q$insert into public.courier_details (user_id, vehicle, plate) values (auth.uid(), 'bicicleta', 'ABC1D23')$q$);
select pg_temp.bloqueado('placa fora do formato não passa', $q$insert into public.courier_details (user_id, vehicle, plate) values (auth.uid(), 'moto', 'abc-1d23')$q$);
select pg_temp.bloqueado('a pé com modelo não passa', $q$insert into public.courier_details (user_id, vehicle, vehicle_model) values (auth.uid(), 'a-pe', 'Tênis')$q$);
select pg_temp.bloqueado('modelo com mais de 40 letras não passa', $q$insert into public.courier_details (user_id, vehicle, vehicle_model, plate) values (auth.uid(), 'moto', repeat('a', 41), 'ABC1D23')$q$);
select pg_temp.bloqueado('foto na pasta de outro não passa', $q$insert into public.courier_details (user_id, photo) values (auth.uid(), (select id from quem where email = 'marina@exemplo.com')::text || '/x.jpg')$q$);
select pg_temp.passa('o entregador guarda o perfil', $q$insert into public.courier_details (user_id, photo, vehicle, vehicle_model, plate) values (auth.uid(), auth.uid()::text || '/foto.jpg', 'moto', 'Honda CG preta', 'ABC1D23')$q$);
select pg_temp.passa('o entregador muda o perfil', $q$update public.courier_details set plate = 'ABC1234' where user_id = auth.uid()$q$);
select pg_temp.bloqueado('chave com mais de 77 letras não passa', $q$insert into public.courier_pix (user_id, pix_key) values (auth.uid(), repeat('a', 78))$q$);
select pg_temp.passa('o entregador guarda a chave Pix', $q$insert into public.courier_pix (user_id, pix_key) values (auth.uid(), 'rafael@exemplo.com')$q$);
select pg_temp.bloqueado('o entregador não guarda o perfil de outro', $q$insert into public.courier_details (user_id, vehicle) values ((select id from quem where email = 'outro'), 'a-pe')$q$);
select pg_temp.passa('a foto vai para a pasta dele', $q$insert into storage.objects (bucket_id, name) values ('entregadores', auth.uid()::text || '/foto.jpg')$q$);
select pg_temp.bloqueado('a foto não vai para a pasta de outro', $q$insert into storage.objects (bucket_id, name) values ('entregadores', (select id from quem where email = 'outro')::text || '/foto.jpg')$q$);
reset role;

-- Quem não é entregador não guarda perfil.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.bloqueado('a cliente não guarda perfil de entregador', $q$insert into public.courier_details (user_id, vehicle) values (auth.uid(), 'a-pe')$q$);
select pg_temp.bloqueado('a cliente não põe foto de entregador', $q$insert into storage.objects (bucket_id, name) values ('entregadores', auth.uid()::text || '/foto.jpg')$q$);
select pg_temp.bloqueado('ninguém muda o perfil de outro', $q$update public.courier_details set plate = 'XYZ1A23' where true$q$);
-- A Marina é dona do Mercado Sol, que só mandou o convite: não vê nada.
select pg_temp.conta('convite sem resposta: não vê o perfil', $q$select 1 from public.courier_details$q$, 0);
select pg_temp.conta('convite sem resposta: não vê a chave', $q$select 1 from public.courier_pix$q$, 0);
select pg_temp.conta('convite sem resposta: não vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/foto.jpg'$q$, 0);
reset role;

-- A loja onde ele trabalha vê tudo.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('a loja onde ele trabalha vê o perfil', $q$select 1 from public.courier_details where plate = 'ABC1234'$q$, 1);
select pg_temp.conta('a loja onde ele trabalha vê a chave', $q$select 1 from public.courier_pix where pix_key = 'rafael@exemplo.com'$q$, 1);
select pg_temp.conta('a loja onde ele trabalha vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/foto.jpg'$q$, 1);
select pg_temp.bloqueado('a loja não muda o perfil', $q$update public.courier_details set plate = 'XYZ1A23' where true$q$);
select pg_temp.bloqueado('a loja não muda a chave', $q$update public.courier_pix set pix_key = 'outra' where true$q$);
reset role;

-- Outro entregador não vê nada do Rafael.
select pg_temp.entra('outro');
select pg_temp.conta('outro entregador não vê o perfil', $q$select 1 from public.courier_details$q$, 0);
select pg_temp.conta('outro entregador não vê a chave', $q$select 1 from public.courier_pix$q$, 0);
select pg_temp.conta('outro entregador não vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/foto.jpg'$q$, 0);
reset role;

-- A Zupt vê tudo.
select pg_temp.entra('dono@exemplo.com');
select pg_temp.conta('a Zupt vê o perfil', $q$select 1 from public.courier_details where plate = 'ABC1234'$q$, 1);
select pg_temp.conta('a Zupt vê a chave', $q$select 1 from public.courier_pix where pix_key = 'rafael@exemplo.com'$q$, 1);
reset role;

-- Com o pedido do Rafael para entrar no Mercado Sol, a Marina vê a foto e o perfil, sem a chave.
insert into public.courier_requests (store_slug, phone_digits, phone)
  select 'mercado-sol', regexp_replace(phone, '\D', '', 'g'), phone from public.courier_profiles
  where user_id = (select id from quem where email = 'entregador@exemplo.com')
  on conflict do nothing;
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('pedido para entrar: vê o perfil', $q$select 1 from public.courier_details$q$, 1);
select pg_temp.conta('pedido para entrar: vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/foto.jpg'$q$, 1);
select pg_temp.conta('pedido para entrar: não vê a chave', $q$select 1 from public.courier_pix$q$, 0);
reset role;

-- Os dados de teste: só a Zupt recarrega.
select pg_temp.entra('loja@exemplo.com');
select pg_temp.responde('a loja não recarrega o perfil de teste', $q$select public.seed_test_courier_details('[{"email": "entregador@exemplo.com", "vehicle": "a-pe"}]')::text$q$, 'erro');
reset role;
select pg_temp.entra('dono@exemplo.com');
select pg_temp.responde('a Zupt recarrega o perfil de teste', $q$select coalesce(public.seed_test_courier_details('[{"email": "entregador@exemplo.com", "vehicle": "moto", "vehicleModel": "Honda CG preta", "plate": "ABC1D23", "pixKey": "rafael@exemplo.com"}]')::text, 'feito')$q$, 'feito');
reset role;
select pg_temp.vale('o perfil de teste volta sem foto', $q$select photo is null and plate = 'ABC1D23' from public.courier_details where user_id = (select id from quem where email = 'entregador@exemplo.com')$q$);

-- Excluir minha conta (entregador) apaga o perfil e a chave.
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.responde('o entregador exclui a conta', $q$select coalesce(public.delete_my_account('entregador')::text, 'feito')$q$, 'feito');
reset role;
select pg_temp.conta('excluída: o perfil some', $q$select 1 from public.courier_details where user_id = (select id from quem where email = 'entregador@exemplo.com')$q$, 0);
select pg_temp.conta('excluída: a chave some', $q$select 1 from public.courier_pix where user_id = (select id from quem where email = 'entregador@exemplo.com')$q$, 0);

select json_agg(r order by n) as resultado from r;
