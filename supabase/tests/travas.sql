-- Etapa 55 (S1): teste das travas no banco de TESTE. Cada conta de exemplo tenta ler e mudar o
-- que é dos outros. Tudo roda dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
-- Antes de rodar: "Recarregar dados de teste" no Painel da Zupt. O teste usa o último pedido
-- de exemplo, que ainda não pode ter a nota do entregador para a loja.
begin;
select set_config('zupt.dados_de_teste', 'sim', true);
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

-- Quem testa: as contas de exemplo e uma segunda loja, criada só aqui.
create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com',
                  'dono@exemplo.com');
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at,
                        updated_at)
values ('00000000-0000-4000-8000-000000000055', '00000000-0000-0000-0000-000000000000',
        'authenticated', 'authenticated', 'outra.loja@exemplo.com',
        '{"area": "loja", "name": "Outra loja", "phone": ""}', now(), now());
insert into quem values ('outra.loja@exemplo.com', '00000000-0000-4000-8000-000000000055');
grant select on quem to anon, authenticated;

-- A loja da outra conta: uma aprovada, com um pedido da Marina e a foto do problema, e uma
-- esperando a aprovação.
insert into public.stores (slug, owner_id, owner_email, name, kind, category, minutes, status)
values ('outra-loja', '00000000-0000-4000-8000-000000000055', 'outra.loja@exemplo.com',
        'Outra loja', 'comida', 'Lanches', 30, 'aprovada'),
       ('outra-loja-nova', '00000000-0000-4000-8000-000000000055', 'outra.loja@exemplo.com',
        'Outra loja nova', 'comida', 'Lanches', 30, 'aguardando');
insert into public.store_billing (store_slug, billing)
values ('cantina-da-nona', '{"percent": 10}'), ('outra-loja', '{"percent": 12}');
insert into public.orders (number, store_slug, customer_id, status, data)
values (99055, 'outra-loja', (select id from quem where email = 'marina@exemplo.com'),
        'entregue', '{"problem": {"reason": "Veio frio"}}');
insert into storage.objects (bucket_id, name, owner)
values ('problemas', '99055/teste.jpg', (select id from quem where email = 'marina@exemplo.com'));
insert into public.order_hidden_ratings (number, kind, rating)
select max(number), 'entregador-loja', '{"stars": 2}' from public.orders
where store_slug = 'cantina-da-nona' and number <> 99055;
create temp table pedido_da_cantina on commit drop as
  select max(number) as number from public.orders where store_slug = 'cantina-da-nona';
grant select on pedido_da_cantina to anon, authenticated;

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

-- Cliente (Marina)
select pg_temp.entra('marina@exemplo.com');
select pg_temp.conta('cliente: só os pedidos dela',
  'select 1 from public.orders where customer_id is distinct from auth.uid()', 0);
select pg_temp.conta('cliente: não vê a cobrança das lojas', 'select 1 from public.store_billing', 0);
select pg_temp.conta('cliente: não vê os fechamentos', 'select 1 from public.commission_records', 0);
select pg_temp.conta('cliente: não vê os lançamentos', 'select 1 from public.ledger_entries', 0);
select pg_temp.conta('cliente: não vê os pagamentos aos entregadores',
  'select 1 from public.courier_payments', 0);
select pg_temp.conta('cliente: não vê a nota do entregador para a loja',
  'select 1 from public.order_hidden_ratings', 0);
select pg_temp.conta('cliente: não vê loja esperando aprovação',
  'select 1 from public.stores where status not in (''aprovada'', ''suspensa'')', 0);
select pg_temp.conta('cliente: não vê o perfil dos outros',
  'select 1 from public.profiles where id <> auth.uid()', 0);
select pg_temp.conta('cliente: vê a foto do problema do pedido dela',
  'select 1 from storage.objects where bucket_id = ''problemas'' and name = ''99055/teste.jpg''', 1);
select pg_temp.bloqueado('cliente: não escreve na conversa como loja',
  'insert into public.order_messages (id, number, side, text, time, sent_by)
   values (''t55'', 99055, ''loja'', ''oi'', ''10:00'', auth.uid())');
select pg_temp.bloqueado('cliente: não muda a loja',
  'update public.stores set name = ''x'' where slug = ''cantina-da-nona''');
select pg_temp.bloqueado('cliente: não cria loja',
  'insert into public.stores (slug, owner_id, owner_email, name, kind, category, minutes)
   values (''loja-falsa'', auth.uid(), ''marina@exemplo.com'', ''x'', ''comida'', ''x'', 30)');
select pg_temp.bloqueado('cliente: não muda pedido direto',
  'update public.orders set status = ''entregue'' where customer_id = auth.uid()');
reset role;

-- Loja (loja@exemplo.com, dona das lojas de exemplo)
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('loja: não vê pedido de outra loja',
  'select 1 from public.orders where store_slug = ''outra-loja''', 0);
select pg_temp.conta('loja: não vê a loja nova de outra conta',
  'select 1 from public.stores where slug = ''outra-loja-nova''', 0);
select pg_temp.conta('loja: vê a cobrança só das lojas dela',
  'select 1 from public.store_billing where store_slug = ''outra-loja''', 0);
select pg_temp.conta('loja: não vê a nota do entregador para ela',
  'select 1 from public.order_hidden_ratings', 0);
select pg_temp.conta('loja: não vê os lançamentos da Zupt', 'select 1 from public.ledger_entries', 0);
select pg_temp.conta('loja: não vê a foto do problema de outra loja',
  'select 1 from storage.objects where bucket_id = ''problemas'' and name = ''99055/teste.jpg''', 0);
-- Etapa 98 (plano final): o app salva uma loja que já existe sem a conta e sem o motivo.
select pg_temp.passa('loja: salva a própria loja como o app (gravar ou atualizar)',
  $q$insert into public.stores (slug, name, kind, category, minutes, status, rating, reviews,
                              about)
     select slug, name, kind, category, minutes, status, rating, reviews, 'Nova'
     from public.stores where slug = 'cantina-da-nona'
     on conflict (slug) do update set about = excluded.about$q$);
select pg_temp.passa('loja: avisa que pagou a comissão',
  $q$insert into public.commission_records (store_slug, month, informed)
     values ('cantina-da-nona', '2030-01', '2030-02-05')$q$);
select pg_temp.bloqueado('loja: não muda a Situação da loja',
  'update public.stores set status = ''suspensa'' where slug = ''cantina-da-nona''');
select pg_temp.bloqueado('loja: não muda a nota da loja',
  'update public.stores set rating = ''5,0'' where slug = ''cantina-da-nona''');
select pg_temp.bloqueado('loja: não muda a cobrança',
  'update public.store_billing set billing = ''{"percent": 0}'' where store_slug = ''cantina-da-nona''');
select pg_temp.bloqueado('loja: não marca a comissão como recebida',
  'insert into public.commission_records (store_slug, month, received)
   values (''cantina-da-nona'', ''2030-01'', ''{"way": "pix"}'')');
select pg_temp.bloqueado('loja: não muda loja de outra conta',
  'update public.stores set name = ''x'' where slug = ''outra-loja''');
select pg_temp.bloqueado('loja: não escreve na conversa como cliente',
  'insert into public.order_messages (id, number, side, text, time, sent_by)
   select ''t55b'', number, ''cliente'', ''oi'', ''10:00'', auth.uid() from pedido_da_cantina');
reset role;

-- Outra loja
select pg_temp.entra('outra.loja@exemplo.com');
select pg_temp.conta('outra loja: não abre os pedidos da Cantina da Nona',
  'select 1 from public.orders where store_slug = ''cantina-da-nona''', 0);
select pg_temp.conta('outra loja: não vê a conversa dos pedidos da Cantina',
  'select 1 from public.order_messages m join pedido_da_cantina p on p.number = m.number', 0);
select pg_temp.conta('outra loja: vê a loja nova dela',
  'select 1 from public.stores where slug = ''outra-loja-nova''', 1);
select pg_temp.bloqueado('outra loja: não cria loja já aprovada',
  'insert into public.stores (slug, owner_id, owner_email, name, kind, category, minutes, status)
   values (''aprovada-sozinha'', auth.uid(), ''outra.loja@exemplo.com'', ''x'', ''comida'', ''x'', 30,
           ''aprovada'')');
select pg_temp.bloqueado('outra loja: não se aprova sozinha',
  'update public.stores set status = ''aprovada'' where slug = ''outra-loja-nova''');
select pg_temp.bloqueado('outra loja: não muda o pedido da Cantina',
  'select public.save_order((select number from pedido_da_cantina), ''{"note": "x"}'', ''entregue'',
     ''loja'', null)');
reset role;

-- Entregador
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('entregador: só as entregas dele e os chamados para ele',
  $q$select 1 from public.orders
     where regexp_replace(coalesce(data -> 'courier' ->> 'phone', ''), '\D', '', 'g')
           <> (select regexp_replace(phone, '\D', '', 'g') from public.courier_profiles
               where user_id = auth.uid())
       and status not in ('pronto', 'cancelado')$q$, 0);
select pg_temp.conta('entregador: não vê os outros entregadores',
  'select 1 from public.courier_profiles where user_id <> auth.uid()', 0);
select pg_temp.conta('entregador: não vê a cobrança das lojas', 'select 1 from public.store_billing', 0);
select pg_temp.conta('entregador: não vê os lançamentos', 'select 1 from public.ledger_entries', 0);
select pg_temp.bloqueado('entregador: não se põe na lista de uma loja',
  $q$insert into public.store_couriers (store_slug, phone_digits, name, phone)
     select 'outra-loja', regexp_replace(phone, '\D', '', 'g'), name, phone
     from public.courier_profiles where user_id = auth.uid()$q$);
select pg_temp.bloqueado('entregador: não se liga a uma loja que não convidou',
  $q$insert into public.courier_links (store_slug, phone_digits, phone, state)
     select 'outra-loja', regexp_replace(phone, '\D', '', 'g'), phone, 'vinculado'
     from public.courier_profiles where user_id = auth.uid()$q$);
select pg_temp.bloqueado('entregador: não marca pagamento para si',
  $q$insert into public.courier_payments (store_slug, id, courier, phone_digits, cents, way, day)
     values ('cantina-da-nona', 't55', '{}', '0', 100, 'pix', '2026-12-22')$q$);
reset role;

-- Dono da Zupt
select pg_temp.entra('dono@exemplo.com');
select pg_temp.passa('dono: aprova a loja nova como o app (gravar ou atualizar)',
  $q$insert into public.stores (slug, owner_email, name, kind, category, minutes, status)
     values ('outra-loja-nova', 'outra.loja@exemplo.com', 'Outra loja nova', 'comida', 'Lanches',
             30, 'aprovada')
     on conflict (slug) do update set status = excluded.status$q$);
select pg_temp.passa('dono: dá uma regra própria para a loja',
  $q$insert into public.store_billing (store_slug, billing) values ('outra-loja-nova', '{}')$q$);
select pg_temp.passa('dono: marca a comissão como recebida',
  $q$update public.commission_records set received = '{"way": "pix"}'
     where store_slug = 'cantina-da-nona' and month = '2030-01'$q$);
select pg_temp.conta('dono: vê todos os pedidos',
  'select 1 from public.orders', (select count(*)::integer from public.orders));
select pg_temp.conta('dono: vê a nota do entregador para a loja',
  'select 1 from public.order_hidden_ratings', 1);
select pg_temp.conta('dono: vê as lojas de todas as contas',
  $q$select 1 from public.stores where slug like 'outra-loja%'$q$, 2);
reset role;

-- Sem conta (quem só abre o site)
select set_config('request.jwt.claims', '{"role": "anon"}', true);
set local role anon;
select pg_temp.conta('sem conta: nenhum pedido', 'select 1 from public.orders', 0);
select pg_temp.conta('sem conta: só lojas aprovadas',
  'select 1 from public.stores where status not in (''aprovada'', ''suspensa'')', 0);
select pg_temp.conta('sem conta: nenhuma foto de problema',
  'select 1 from storage.objects where bucket_id = ''problemas''', 0);
reset role;

insert into r (teste, ok, detalhe)
select 'as fotos dos problemas ficam fechadas', not public, '' from storage.buckets
where id = 'problemas';

select json_agg(r order by n) as resultado from r;
