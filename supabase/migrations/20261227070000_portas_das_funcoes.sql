-- Plano de polimento, Etapa F2 (docs/plano-polimento.md, 27/12/2026): os avisos de segurança do
-- Supabase voltam para 1 (só o da senha vazada, que depende do plano pago).
--
-- As 8 funções novas do bloqueio de cliente (Etapas 64 e 65) e do "Cheguei na loja" (Etapa 72)
-- rodavam com o poder do banco (security definer) direto no esquema público, e o Supabase avisa
-- disso. Como na Etapa 59 (20261222080000_avisos_de_seguranca.sql), cada uma passa para o esquema
-- private, que o app não enxerga, com o mesmo conteúdo (todas conferem por dentro quem chamou).
-- No esquema público fica só uma porta, que roda como quem chamou e chama a função de dentro.
-- Para o app, nada muda: o mesmo nome, os mesmos campos e a mesma resposta. Nenhum dado muda;
-- nada é apagado nem renomeado. Só quem já podia chamar (quem entrou na conta) pode chamar.

do $$
declare
  f text;
  fn oid;
  def text;
  call_args text;
  vol text;
begin
  foreach f in array array['am_i_blocked', 'block_customer', 'my_block', 'pickup_arrival_seen',
    'pickup_arrived', 'unblock_customer', 'zupt_block_customer', 'zupt_unblock_customer'] loop
    fn := ('public.' || f)::regproc::oid;
    -- A função de dentro: o mesmo conteúdo, no esquema private.
    def := pg_get_functiondef(fn);
    def := replace(def, 'CREATE OR REPLACE FUNCTION public.' || f || '(',
                   'CREATE OR REPLACE FUNCTION private.' || f || '(');
    execute def;
    select coalesce(string_agg(quote_ident(n), ', ' order by i), '')
      into call_args
      from unnest((select proargnames from pg_proc where oid = fn)) with ordinality as a(n, i);
    select case provolatile when 's' then 'stable' when 'i' then 'immutable' else 'volatile' end
      into vol from pg_proc where oid = fn;
    execute format('revoke all on function private.%I(%s) from public, anon, authenticated',
                   f, pg_get_function_identity_arguments(fn));
    execute format('grant execute on function private.%I(%s) to authenticated',
                   f, pg_get_function_identity_arguments(fn));
    -- A porta no esquema público: roda como quem chamou. As permissões dela continuam as de
    -- antes (só authenticated).
    execute format(
      'create or replace function public.%I(%s) returns %s language sql %s security invoker '
      'set search_path = '''' as $body$ select private.%I(%s) $body$',
      f, pg_get_function_arguments(fn), pg_get_function_result(fn), vol, f, call_args);
  end loop;
end;
$$;
