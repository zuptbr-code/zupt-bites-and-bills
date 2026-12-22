-- Etapa 59: o último passo do roteiro do banco de verdade (veja o README desta pasta).
-- Roda uma vez só, no projeto novo, depois de todas as mudanças de supabase/migrations.
-- Antes de rodar, troque PROJETO_NOVO pelo código do projeto novo (o que vem antes de
-- ".supabase.co" no endereço dele). Nunca rodar no "zupt-teste".

-- 1. Este banco não é o de teste: somem os quadros "Para testar" e o "Recarregar dados de
--    teste", e o banco recusa recarregar os exemplos e mostrar o código do celular.
update public.app_settings set value = 'false'::jsonb where key = 'banco_de_teste';

-- 2. Os avisos com o app fechado vão para a função "avisos" deste projeto, não para a do teste.
update public.app_settings
set value = to_jsonb('https://PROJETO_NOVO.supabase.co/functions/v1/avisos'::text)
where key = 'avisos_url';

-- 3. Se o código do projeto não foi trocado, nada fica gravado.
do $$
begin
  if (select value #>> '{}' from public.app_settings where key = 'avisos_url')
     !~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/avisos$'
     or (select value #>> '{}' from public.app_settings where key = 'avisos_url')
        like '%ajgludnzgjplxvoaltom%' then
    raise exception 'troque PROJETO_NOVO pelo código do projeto novo (e nunca o do zupt-teste)';
  end if;
end;
$$;
