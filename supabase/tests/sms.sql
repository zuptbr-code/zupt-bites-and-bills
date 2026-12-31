-- Etapa 104 do plano final: teste do gancho de SMS, no banco de TESTE. Tudo roda dentro de uma
-- transação desfeita no fim: nada fica gravado, e nenhum pedido à função sai (o pg_net só manda o
-- que foi gravado). Precisa do segredo "sms_segredo" no cofre do banco. Rodar com a API de gestão
-- do Supabase (consulta SQL); a resposta é a lista dos testes.
begin;
create temp table r (n serial, teste text, ok boolean) on commit drop;

create temp table quem on commit drop as
  select id from auth.users where email = 'marina@exemplo.com';

create function pg_temp.gancho(p_celular text, p_codigo text) returns jsonb
language sql as $$
  select private.send_sms(jsonb_build_object(
    'user', jsonb_build_object('id', (select id from quem), 'phone', '', 'new_phone', p_celular),
    'sms', jsonb_build_object('otp', p_codigo)));
$$;
create function pg_temp.fila() returns bigint
language sql as $$ select count(*) from net.http_request_queue $$;
create function pg_temp.guardado(p_celular text, p_codigo text) returns boolean
language sql as $$
  select exists (select 1 from private.sms_codes where phone = p_celular and code = p_codigo);
$$;

-- 1. O envio desligado (sem o endereço da função), como o banco de teste fica.
delete from public.app_settings where key = 'sms_url';
create temp table antes on commit drop as select pg_temp.fila() as fila;
insert into r (teste, ok)
values ('desligado: o gancho responde como antes', pg_temp.gancho('5535900000101', '101101') = '{}'::jsonb);
insert into r (teste, ok)
values ('desligado: o código fica guardado para o WhatsApp', pg_temp.guardado('5535900000101', '101101'));
insert into r (teste, ok)
values ('desligado: nenhum pedido à função', pg_temp.fila() = (select fila from antes));

-- 2. O envio ligado, só dentro desta transação (o endereço não existe: nada sairia).
insert into public.app_settings (key, value)
values ('sms_url', '"https://sms.exemplo.invalid/functions/v1/sms"'::jsonb)
on conflict (key) do update set value = excluded.value;
insert into r (teste, ok)
values ('ligado: o gancho responde como antes', pg_temp.gancho('5535900000102', '102102') = '{}'::jsonb);
insert into r (teste, ok)
values ('ligado: o código fica guardado para o WhatsApp', pg_temp.guardado('5535900000102', '102102'));
insert into r (teste, ok)
values ('ligado: um pedido à função', pg_temp.fila() = (select fila from antes) + 1);
insert into r (teste, ok)
select 'ligado: o pedido vai ao endereço, com o segredo, o celular e o código',
       q.url = 'https://sms.exemplo.invalid/functions/v1/sms'
       and q.method = 'POST'
       and q.headers ->> 'x-sms-segredo'
         = (select decrypted_secret from vault.decrypted_secrets where name = 'sms_segredo')
       and convert_from(q.body, 'UTF8')::jsonb
         = '{"phone": "5535900000102", "code": "102102"}'::jsonb
from (select * from net.http_request_queue order by id desc limit 1) q;

-- 3. Celular de fora do Brasil: guarda, mas não pede SMS.
insert into r (teste, ok)
values ('de fora: o gancho responde como antes', pg_temp.gancho('14155550100', '103103') = '{}'::jsonb);
insert into r (teste, ok)
values ('de fora: o código fica guardado', pg_temp.guardado('14155550100', '103103'));
insert into r (teste, ok)
values ('de fora: nenhum pedido a mais', pg_temp.fila() = (select fila from antes) + 1);

select json_agg(r order by n) as resultado from r;
