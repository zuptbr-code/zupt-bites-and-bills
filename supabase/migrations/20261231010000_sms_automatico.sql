-- Etapa 104 do plano final (o dono, em 30/12/2026: "Vamos deixar o SMS funcional?"): o código do
-- celular vai sozinho por SMS.
--
-- O gancho de SMS continua guardando o código, como desde a Etapa 57: o "Mandar pelo WhatsApp" do
-- Painel da Zupz continua, para quando o SMS não chegar. Agora, depois de guardar, ele também pede à
-- função "sms" que mande o código pela empresa de SMS (a Comtele), só quando:
--   - o envio está ligado neste banco: o endereço da função em app_settings ("sms_url"). Sem ele,
--     nada sai, como hoje. No banco de teste fica desligado, menos no teste combinado com o dono;
--   - o segredo que o banco e a função combinam está no cofre do banco ("sms_segredo"; na função,
--     "SMS_SEGREDO"), gravado direto no Supabase: nunca neste arquivo, no GitHub ou no chat;
--   - o celular é do Brasil e o código tem 6 números.
-- O pedido à função sai depois de o banco gravar (pg_net), sem atrasar a pessoa. Se der errado, o
-- código continua guardado, e a pessoa recebe pelo WhatsApp, como antes.
create or replace function private.send_sms(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  celular text := coalesce(nullif(event -> 'user' ->> 'new_phone', ''),
                           nullif(event -> 'user' ->> 'phone_change', ''),
                           nullif(event -> 'user' ->> 'phone', ''), '');
  codigo text := event -> 'sms' ->> 'otp';
  url text;
  segredo text;
begin
  insert into private.sms_codes (user_id, phone, code)
  values ((event -> 'user' ->> 'id')::uuid, celular, codigo);
  -- Guarda só os códigos dos últimos dias.
  delete from private.sms_codes where created_at < now() - interval '2 days';
  -- Etapa 104: o SMS.
  begin
    url := (select value #>> '{}' from public.app_settings where key = 'sms_url');
    segredo := (select decrypted_secret from vault.decrypted_secrets where name = 'sms_segredo');
    if url is not null and segredo is not null
      and celular ~ '^55[1-9][0-9]{9,10}$' and codigo ~ '^[0-9]{6}$' then
      perform net.http_post(
        url := url,
        body := jsonb_build_object('phone', celular, 'code', codigo),
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-sms-segredo', segredo)
      );
    end if;
  exception when others then
    -- O código já está guardado: a pessoa recebe pelo WhatsApp.
    null;
  end;
  return '{}'::jsonb;
end;
$$;
revoke all on function private.send_sms(jsonb) from public, anon, authenticated;
grant execute on function private.send_sms(jsonb) to supabase_auth_admin;
