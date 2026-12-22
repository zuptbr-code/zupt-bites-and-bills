-- Etapa 59 (S5): os avisos de segurança do Supabase zerados.
--
-- 1. As funções que o app chama (pelo endereço /rest/v1/rpc) rodavam com o poder do banco
--    (security definer) direto no esquema público, e o Supabase avisa disso. Cada uma passa
--    para o esquema private, que o app não enxerga, com o mesmo conteúdo (todas conferem por
--    dentro quem chamou). No esquema público fica só uma porta, que roda como quem chamou e
--    chama a função de dentro. Para o app, nada muda: o mesmo nome e os mesmos campos.
-- 2. app_settings: o app pode ler só se o banco é o de teste (para mostrar ou esconder os
--    quadros "Para testar" e o "Recarregar dados de teste"). O resto continua fechado.
-- 3. test_examples: fechado para o app, agora com a regra escrita.
-- O aviso da senha vazada só some no plano pago do Supabase (fica com a Etapa 59 do dono).

do $$
declare
  f text;
  fn oid;
  def text;
  call_args text;
  roles text[];
  r text;
begin
  foreach f in array array['accept_terms', 'add_my_role', 'add_notices', 'become_courier',
    'courier_phone_taken', 'delete_my_account', 'reload_test_data', 'save_order',
    'test_sms_code'] loop
    fn := ('public.' || f)::regproc::oid;
    -- A função de dentro: o mesmo conteúdo, no esquema private.
    def := pg_get_functiondef(fn);
    def := replace(def, 'CREATE OR REPLACE FUNCTION public.' || f || '(',
                   'CREATE OR REPLACE FUNCTION private.' || f || '(');
    execute def;
    select coalesce(string_agg(quote_ident(n), ', ' order by i), '')
      into call_args
      from unnest((select proargnames from pg_proc where oid = fn)) with ordinality as a(n, i);
    roles := case f
      when 'courier_phone_taken' then array['anon', 'authenticated']
      when 'save_order' then array['authenticated', 'service_role']
      else array['authenticated'] end;
    execute format('revoke all on function private.%I(%s) from public, anon, authenticated',
                   f, pg_get_function_identity_arguments(fn));
    foreach r in array roles loop
      execute format('grant execute on function private.%I(%s) to %I',
                     f, pg_get_function_identity_arguments(fn), r);
    end loop;
    -- A porta no esquema público: roda como quem chamou.
    execute format(
      'create or replace function public.%I(%s) returns %s language sql security invoker '
      'set search_path = '''' as $body$ select private.%I(%s) $body$',
      f, pg_get_function_arguments(fn), pg_get_function_result(fn), f, call_args);
  end loop;
end;
$$;

-- 2. Só a chave "banco_de_teste" pode ser lida pelo app.
grant select on public.app_settings to anon, authenticated;
create policy "o app sabe se o banco é o de teste" on public.app_settings
  for select to anon, authenticated using (key = 'banco_de_teste');

-- 3. Os exemplos do "Recarregar dados de teste": só o banco usa.
create policy "ninguém lê pelo app" on public.test_examples
  for select to anon, authenticated using (false);
