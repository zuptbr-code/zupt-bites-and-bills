-- Etapa 108 do plano final: a pergunta "este celular é de entregador?" só para quem entrou
-- (auditoria final, linha h11).
--
-- Antes, o app perguntava ao banco, antes de criar a conta de entregador, se o celular já era
-- de outro entregador, e qualquer visitante podia fazer essa pergunta para qualquer número.
-- Agora:
--   1. a conferência do cadastro acontece dentro do Supabase, logo antes de criar a conta nova
--      (o gancho "before user created" do Entrar). Se a conta é de entregador e o celular já é
--      de outro entregador, a conta não é criada e o app recebe "courier_phone_taken", que vira
--      o aviso de sempre ("Este celular já tem conta de entregador. Toque em Entrar."). Conta de
--      cliente, de loja e a entrada com o Google passam direto;
--   2. a pergunta courier_phone_taken continua para quem entrou numa conta (a tela Falta pouco
--      do entregador que entrou com o Google e a conta que já existe e vira entregador), mas não
--      responde mais a quem não entrou.
-- O banco já não deixa dois entregadores com o mesmo celular (o índice
-- courier_profiles_phone_key); isso não muda.
--
-- O gancho é ligado nas configurações do Entrar de cada banco (não por SQL):
--   hook_before_user_created_enabled = true
--   hook_before_user_created_uri = pg-functions://postgres/private/before_user_created
-- Ordem no banco de verdade: primeiro a função e o gancho (o app de antes continua igual),
-- depois o app novo publicado, e só então o "revoke" do fim deste arquivo (com o app de antes,
-- o cadastro do entregador daria "sem conexão").

create or replace function private.before_user_created(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  data jsonb := coalesce(event -> 'user' -> 'user_metadata', '{}'::jsonb);
  digits text := regexp_replace(coalesce(data ->> 'phone', ''), '\D', '', 'g');
begin
  if data ->> 'area' = 'entregador' and digits <> '' and exists (
    select 1 from public.courier_profiles
    where regexp_replace(phone, '\D', '', 'g') = digits
  ) then
    return jsonb_build_object(
      'error', jsonb_build_object('http_code', 409, 'message', 'courier_phone_taken')
    );
  end if;
  return '{}'::jsonb;
end;
$$;
grant usage on schema private to supabase_auth_admin;
revoke all on function private.before_user_created(jsonb) from public, anon, authenticated;
grant execute on function private.before_user_created(jsonb) to supabase_auth_admin;

-- Quem não entrou numa conta não pergunta mais.
revoke execute on function public.courier_phone_taken(text) from anon;
revoke execute on function private.courier_phone_taken(text) from anon;
