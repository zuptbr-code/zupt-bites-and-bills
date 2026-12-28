-- Etapa 82 (plano do perfil do entregador): teste do que o cliente vê do entregador, no banco
-- de TESTE. A foto, o veículo e a placa só para o cliente do pedido e só durante a entrega
-- ("saiu" e "chegou"). Tudo roda dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com',
                  'dono@exemplo.com');
grant select on quem to anon, authenticated;

-- Um pedido da Marina na Brasa do Bairro, com o Rafael levando.
create temp table p on commit drop as
  select number from public.orders
  where store_slug = 'brasa-do-bairro'
    and data -> 'courier' ->> 'name' = 'Rafael'
  order by number desc limit 1;
grant select on p to anon, authenticated;
update public.orders set status = 'saiu', customer_id = (select id from quem where email = 'marina@exemplo.com')
  where number = (select number from p);

-- O Rafael com foto, de moto.
insert into public.courier_details (user_id, photo, vehicle, vehicle_model, plate)
  select id, id::text || '/teste.jpg', 'moto', 'Honda CG preta', 'ABC1D23' from quem
  where email = 'entregador@exemplo.com'
  on conflict (user_id) do update set photo = excluded.photo, vehicle = 'moto',
    vehicle_model = 'Honda CG preta', plate = 'ABC1D23';
insert into storage.objects (bucket_id, name)
  select 'entregadores', id::text || '/teste.jpg' from quem where email = 'entregador@exemplo.com';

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



create function pg_temp.status(p_status text) returns void language sql as $$
  update public.orders set status = p_status where number = (select number from p);
$$;

-- Saiu para entrega: a Marina vê.
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('saiu: a cliente vê o perfil', $q$select 1 from public.order_courier_profile((select number from p)) where plate = 'ABC1D23' and vehicle = 'moto'$q$, 1);
select pg_temp.conta('saiu: a cliente vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/teste.jpg'$q$, 1);
select pg_temp.conta('a cliente não lê a tabela do perfil', $q$select 1 from public.courier_details$q$, 0);
select pg_temp.conta('a cliente não vê a chave Pix', $q$select 1 from public.courier_pix$q$, 0);
select pg_temp.bloqueado('a cliente não põe foto na pasta dele', $q$insert into storage.objects (bucket_id, name) values ('entregadores', (select id from quem where email = 'entregador@exemplo.com')::text || '/x.jpg')$q$);
reset role;

-- Outra pessoa (a Zupt entra como cliente aqui, sem ser dona do pedido) não vê pelo pedido.
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('outra pessoa: o pedido não mostra o perfil', $q$select 1 from public.order_courier_profile((select number from p))$q$, 0);
reset role;
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('a loja: o pedido não mostra o perfil (a loja usa a tela dela)', $q$select 1 from public.order_courier_profile((select number from p))$q$, 0);
reset role;

-- Chegou: ainda vê.
select pg_temp.status('chegou');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('chegou: a cliente vê o perfil', $q$select 1 from public.order_courier_profile((select number from p))$q$, 1);
reset role;

-- Antes e depois da entrega: não vê.
select pg_temp.status('preparando');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('preparando: não vê o perfil', $q$select 1 from public.order_courier_profile((select number from p))$q$, 0);
select pg_temp.conta('preparando: não vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/teste.jpg'$q$, 0);
reset role;
select pg_temp.status('entregue');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('entregue: não vê o perfil', $q$select 1 from public.order_courier_profile((select number from p))$q$, 0);
select pg_temp.conta('entregue: não vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/teste.jpg'$q$, 0);
reset role;
select pg_temp.status('cancelado');
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('cancelado: não vê o perfil', $q$select 1 from public.order_courier_profile((select number from p))$q$, 0);
reset role;

-- O entregador que não trabalha com a loja pelo app: nada.
select pg_temp.status('saiu');
delete from public.courier_links where store_slug = 'brasa-do-bairro';
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('sem o app na loja: não vê o perfil', $q$select 1 from public.order_courier_profile((select number from p))$q$, 0);
select pg_temp.conta('sem o app na loja: não vê a foto', $q$select 1 from storage.objects where bucket_id = 'entregadores' and name like '%/teste.jpg'$q$, 0);
reset role;

-- Sem entrar: a função não abre.
set local role anon;
select pg_temp.bloqueado('sem entrar: a função não abre', $q$select * from public.order_courier_profile(1)$q$);
reset role;

select json_agg(r order by n) as resultado from r;
