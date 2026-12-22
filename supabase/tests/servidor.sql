-- Etapa 56 (S2): teste do servidor conferindo, no banco de TESTE. Cada conta de exemplo tenta
-- pular etapas, mudar o que não é dela, avaliar duas vezes, ver o código de entrega e pagar o
-- que não deve. Tudo roda dentro de uma transação desfeita no fim: nada fica gravado.
-- Rodar com a API de gestão do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
select set_config('zupt.dados_de_teste', 'sim', true);
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;
grant all on r to anon, authenticated;
grant usage, select on sequence r_n_seq to anon, authenticated;

create temp table quem on commit drop as
  select email, id from auth.users
  where email in ('marina@exemplo.com', 'loja@exemplo.com', 'entregador@exemplo.com',
                  'dono@exemplo.com');
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at,
                        updated_at)
values ('00000000-0000-4000-8000-000000000056', '00000000-0000-0000-0000-000000000000',
        'authenticated', 'authenticated', 'outra.loja@exemplo.com',
        '{"area": "loja", "name": "Outra loja", "phone": ""}', now(), now());
insert into quem values ('outra.loja@exemplo.com', '00000000-0000-4000-8000-000000000056');
grant select on quem to anon, authenticated;

-- Pedidos da Marina na Cantina, um em cada etapa, criados só aqui. O entregador Rafael
-- (35998123401) está ligado à Cantina.
create temp table hoje on commit drop as
  select to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as dia;
grant select on hoje to anon, authenticated;
insert into public.orders (number, store_slug, customer_id, status, data)
select n, 'cantina-da-nona', (select id from quem where email = 'marina@exemplo.com'), s,
       jsonb_build_object('day', d, 'times', '{}'::jsonb, 'deliveryCents', 0, 'totalCents', 3900,
                          'courier', c, 'called', 'todos', 'rating', null, 'problem', null)
from (values
  (99560, 'aguardando', (select dia from hoje), null::jsonb),
  (99561, 'chegou', (select dia from hoje), '{"name": "Rafael", "phone": "(35) 99812-3401"}'::jsonb),
  (99562, 'entregue', (select dia from hoje), '{"name": "Rafael", "phone": "(35) 99812-3401"}'::jsonb),
  (99563, 'entregue', to_char(now() - interval '10 days', 'YYYY-MM-DD'),
   '{"name": "Rafael", "phone": "(35) 99812-3401"}'::jsonb),
  (99565, 'aguardando', (select dia from hoje), null::jsonb),
  (99566, 'pronto', (select dia from hoje), null::jsonb),
  (99567, 'pronto', (select dia from hoje), null::jsonb),
  (99568, 'chegou', (select dia from hoje), '{"name": "Outro", "phone": "(35) 99734-2210"}'::jsonb),
  (99569, 'chegou', (select dia from hoje), '{"name": "Rafael", "phone": "(35) 99812-3401"}'::jsonb)
) as v(n, s, d, c);
update public.orders set data = data || '{"courierCents": 700}' where number = 99562;
insert into public.order_codes (number, code)
select n, '1234' from unnest(array[99560, 99561, 99562, 99563, 99565, 99566, 99567, 99568, 99569]) n;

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

-- Cliente (Marina)
select pg_temp.entra('marina@exemplo.com');
select pg_temp.responde('cliente: não grava o pedido sem passar pelo servidor',
  $q$select public.place_checked_order(auth.uid(), '{"storeSlug": "cantina-da-nona", "totalCents": 1}')::text$q$, 'erro');
select pg_temp.responde('cliente: o jeito antigo de gravar o pedido não existe mais',
  $q$select public.place_order('{"storeSlug": "cantina-da-nona"}')::text$q$, 'erro');
select pg_temp.conta('cliente: vê o código de entrega do pedido dela',
  'select 1 from public.order_codes where number = 99561', 1);
select pg_temp.responde('cliente: não aceita o próprio pedido',
  $q$select public.save_order(99560, '{"status": "aceito"}', 'aguardando', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: não fala como a loja',
  $q$select public.save_order(99560, '{"status": "aceito"}', 'aguardando', 'loja', null)$q$, 'erro');
select pg_temp.responde('cliente: não muda o preço do pedido',
  $q$select public.save_order(99560, '{"totalCents": 1}', 'aguardando', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: cancela o pedido antes da loja aceitar',
  $q$select public.save_order(99565, '{"status": "cancelado"}', 'aguardando', 'cliente', null)$q$, 'ok');
select pg_temp.responde('cliente: avalia a loja',
  $q$select public.save_order(99562, '{"rating": {"stars": 5, "tags": [], "comment": "Boa", "day": "2020-01-01"}}', 'entregue', 'cliente', null)$q$, 'ok');
select pg_temp.vale('cliente: a avaliação fica com o dia do servidor',
  $q$select (data -> 'rating' ->> 'day') = (select dia from hoje) from public.orders where number = 99562$q$);
select pg_temp.responde('cliente: não avalia a loja duas vezes',
  $q$select public.save_order(99562, '{"rating": {"stars": 1, "tags": ["Veio frio"]}}', 'entregue', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: não avalia depois dos 7 dias',
  $q$select public.save_order(99563, '{"rating": {"stars": 5, "tags": []}}', 'entregue', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: não dá a avaliação que é da loja',
  $q$select public.save_order(99562, '{"ratings": {"loja-entregador": {"stars": 5, "tags": []}}}', 'entregue', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: não dá 9 estrelas',
  $q$select public.save_order(99562, '{"ratings": {"cliente-entregador": {"stars": 9, "tags": []}}}', 'entregue', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: não manda foto de outra pasta no relato',
  $q$select public.save_order(99562, '{"problem": {"reason": "Veio frio", "photo": "problemas:1/x.jpg", "answer": null}}', 'entregue', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: não responde o próprio relato',
  $q$select public.save_order(99562, '{"problem": {"reason": "Veio frio", "answer": "Resolvido"}}', 'entregue', 'cliente', null)$q$, 'erro');
select pg_temp.responde('cliente: manda o relato do problema',
  $q$select public.save_order(99562, '{"problem": {"reason": "Veio frio", "text": "", "photo": "problemas:99562/a.jpg", "answer": null}}', 'entregue', 'cliente', null)$q$, 'ok');
reset role;

-- Loja (dona da Cantina)
select pg_temp.entra('loja@exemplo.com');
select pg_temp.conta('loja: não vê o código de entrega',
  'select 1 from public.order_codes where number in (99560, 99561)', 0);
select pg_temp.responde('loja: aceita o pedido',
  $q$select public.save_order(99560, '{"status": "aceito", "times": {"aguardando": "00:00", "aceito": "03:00"}, "arrival": "03:01"}', 'aguardando', 'loja', null)$q$, 'ok');
select pg_temp.vale('loja: a hora da etapa e a previsão são as do servidor',
  $q$select data -> 'times' ->> 'aceito' = to_char(now() at time zone 'America/Sao_Paulo', 'HH24:MI')
            and data ->> 'arrival' = to_char(now() at time zone 'America/Sao_Paulo'
                                             + interval '1 minute' * (select minutes from public.stores where slug = 'cantina-da-nona'), 'HH24:MI')
     from public.orders where number = 99560$q$);
select pg_temp.responde('loja: não pula etapas',
  $q$select public.save_order(99560, '{"status": "entregue"}', 'aceito', 'loja', null)$q$, 'erro');
select pg_temp.responde('loja: não recusa sem motivo',
  $q$select public.save_order(99560, '{"status": "cancelado"}', 'aceito', 'loja', null)$q$, 'erro');
select pg_temp.responde('loja: código errado não entrega',
  $q$select public.save_order(99561, '{"status": "entregue"}', 'chegou', 'loja', '9999')$q$, 'codigo');
select pg_temp.responde('loja: código certo entrega',
  $q$select public.save_order(99561, '{"status": "entregue"}', 'chegou', 'loja', '1234',
     '[{"id": "99561-entregue", "title": "Pedido entregue"}, {"id": "99561-avaliar"}, {"id": "99561-falso", "title": "Ganhou um prêmio"}]')$q$, 'ok');
select pg_temp.responde('loja: o mesmo pedido não muda de novo de um aparelho antigo',
  $q$select public.save_order(99561, '{"status": "entregue"}', 'chegou', 'loja', '1234')$q$, 'ok');
select pg_temp.responde('loja: sai com o pedido',
  $q$select public.save_order(99566, '{"status": "saiu", "courier": {"name": "Rafael", "phone": "(35) 99812-3401"}, "courierCents": 99999}', 'pronto', 'loja', null)$q$, 'ok');
select pg_temp.vale('loja: o valor da entrega para o entregador é o do banco',
  $q$select (data ->> 'courierCents')::integer <> 99999 and not (data ? 'picked')
     from public.orders where number = 99566$q$);
select pg_temp.responde('loja: não dá a avaliação do cliente',
  $q$select public.save_order(99562, '{"rating": {"stars": 1, "tags": []}}', 'entregue', 'loja', null)$q$, 'erro');
select pg_temp.responde('loja: não manda aviso inventado ao cliente',
  $q$select public.add_notices(99560, '[{"id": "99560-aceito", "title": "Ganhou um prêmio"}]')::text$q$, 'erro');
select pg_temp.responde('loja: paga o entregador pelo valor errado: não',
  $q$insert into public.courier_payments (store_slug, id, courier, phone_digits, orders, cents, way, day)
     values ('cantina-da-nona', 'pag-teste', '{"name": "Rafael", "phone": "(35) 99812-3401"}', '35998123401',
             array['99562'], 100, 'pix', '2020-01-01') returning 'ok'$q$, 'erro');
select pg_temp.responde('loja: paga o entregador pelo valor certo',
  $q$insert into public.courier_payments (store_slug, id, courier, phone_digits, orders, cents, way, day)
     values ('cantina-da-nona', 'pag-teste', '{"name": "Rafael", "phone": "(35) 99812-3401"}', '35998123401',
             array['99562'], 700, 'pix', '2020-01-01') returning 'ok'$q$, 'ok');
select pg_temp.vale('loja: o pagamento fica com o dia do servidor',
  $q$select day = (select dia from hoje) from public.courier_payments where id = 'pag-teste'$q$);
select pg_temp.responde('loja: não paga a mesma entrega duas vezes',
  $q$insert into public.courier_payments (store_slug, id, courier, phone_digits, orders, cents, way, day)
     values ('cantina-da-nona', 'pag-teste-2', '{"name": "Rafael", "phone": "(35) 99812-3401"}', '35998123401',
             array['99562'], 700, 'pix', '2020-01-01') returning 'ok'$q$, 'erro');
select pg_temp.bloqueado('loja: não muda o valor de um pagamento',
  $q$update public.courier_payments set cents = 1 where id = 'pag-teste'$q$);
select pg_temp.passa('loja: desfaz o pagamento',
  $q$update public.courier_payments set id = 'pag-teste~1', undone_at = now() where id = 'pag-teste'$q$);
reset role;
select pg_temp.vale('o cliente recebe só os avisos certos da etapa',
  $q$select count(*) = 2 from public.notices where id like '99561-%'$q$);

-- Outra loja
select pg_temp.entra('outra.loja@exemplo.com');
select pg_temp.responde('outra loja: não mexe no pedido da Cantina',
  $q$select public.save_order(99566, '{"status": "cancelado", "cancelReason": "x"}', 'saiu', 'loja', null)$q$, 'erro');
reset role;

-- Entregador (Rafael)
select pg_temp.entra('entregador@exemplo.com');
select pg_temp.conta('entregador: não vê o código de entrega',
  'select 1 from public.order_codes where number in (99561, 99567)', 0);
select pg_temp.responde('entregador: não pega o pedido no nome de outro',
  $q$select public.save_order(99567, '{"status": "saiu", "courier": {"name": "Outro", "phone": "(35) 99734-2210"}}', 'pronto', 'entregador', null)$q$, 'erro');
select pg_temp.responde('entregador: pega o pedido chamado',
  $q$select public.save_order(99567, '{"status": "saiu", "courier": {"name": "Rafael", "phone": "(35) 99812-3401"}, "courierCents": 99999}', 'pronto', 'entregador', null)$q$, 'ok');
select pg_temp.responde('entregador: não pula para Entregue',
  $q$select public.save_order(99567, '{"status": "entregue"}', 'saiu', 'entregador', '1234')$q$, 'erro');
select pg_temp.responde('entregador: não entrega o pedido de outro entregador',
  $q$select public.save_order(99568, '{"status": "entregue"}', 'chegou', 'entregador', '1234')$q$, 'erro');
select pg_temp.responde('entregador: não confirma sem o código, nem com motivo',
  $q$select public.save_order(99569, '{"status": "entregue", "noCodeReason": "Cliente sem celular"}', 'chegou', 'entregador', null)$q$, 'erro');
select pg_temp.responde('entregador: avalia a loja',
  $q$select public.save_order(99562, '{"ratings": {"entregador-loja": {"stars": 4, "tags": []}}}', 'entregue', 'entregador', null)$q$, 'ok');
select pg_temp.responde('entregador: não avalia a loja duas vezes',
  $q$select public.save_order(99562, '{"ratings": {"entregador-loja": {"stars": 1, "tags": []}}}', 'entregue', 'entregador', null)$q$, 'erro');
reset role;
select pg_temp.vale('entregador: o pedido pego fica com o valor do banco e "pegou"',
  $q$select (data ->> 'courierCents')::integer <> 99999 and data -> 'picked' = 'true'
     from public.orders where number = 99567$q$);

-- Dono
select pg_temp.entra('dono@exemplo.com');
select pg_temp.conta('dono: vê o código de entrega', 'select 1 from public.order_codes where number = 99561', 1);
select pg_temp.responde('dono: tira a avaliação com motivo',
  $q$select public.save_order(99562, (select jsonb_build_object('rating', (data -> 'rating') || '{"removed": "Ofensiva"}') from public.orders where number = 99562), 'entregue', 'dono', null)$q$, 'ok');
select pg_temp.responde('dono: não muda as estrelas da avaliação',
  $q$select public.save_order(99562, (select jsonb_build_object('rating', (data -> 'rating') || '{"stars": 1}') from public.orders where number = 99562), 'entregue', 'dono', null)$q$, 'erro');
select pg_temp.responde('dono: não muda a etapa do pedido',
  $q$select public.save_order(99567, '{"status": "chegou"}', 'saiu', 'dono', null)$q$, 'erro');
select pg_temp.responde('dono: responde o relato',
  $q$select public.save_order(99562, (select jsonb_build_object('problem', (data -> 'problem') || '{"answer": "Vamos ver com a loja."}') from public.orders where number = 99562), 'entregue', 'dono', null)$q$, 'ok');
reset role;

-- Sem conta
set role anon;
select pg_temp.vale('sem conta: pergunta a hora do servidor',
  $q$select abs(extract(epoch from public.server_now() - now())) < 5$q$);
reset role;

select json_agg(r order by n) as resultado from r;
