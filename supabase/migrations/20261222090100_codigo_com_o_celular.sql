-- Correção da Etapa 57, achada na contraprova da Etapa F4 (22/12/2026): o gancho de SMS guardava
-- o código sem o celular. Na troca de celular, o Supabase manda o número novo no campo
-- "new_phone" (e não "phone_change"), e o "phone" vem vazio. Sem o celular, o "Mandar pelo
-- WhatsApp" do Painel da Zupt abria sem o número, e o código não saía da lista depois de
-- confirmado. Agora o gancho lê o número novo onde ele vem.
create or replace function private.send_sms(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into private.sms_codes (user_id, phone, code)
  values (
    (event -> 'user' ->> 'id')::uuid,
    coalesce(nullif(event -> 'user' ->> 'new_phone', ''),
             nullif(event -> 'user' ->> 'phone_change', ''),
             nullif(event -> 'user' ->> 'phone', ''), ''),
    event -> 'sms' ->> 'otp'
  );
  -- Guarda só os códigos dos últimos dias.
  delete from private.sms_codes where created_at < now() - interval '2 days';
  return '{}'::jsonb;
end;
$$;
revoke all on function private.send_sms(jsonb) from public, anon, authenticated;
grant execute on function private.send_sms(jsonb) to supabase_auth_admin;
