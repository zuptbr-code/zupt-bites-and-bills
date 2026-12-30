-- Etapa 99 do plano final (ordem do dono em 30/12/2026: "Então vamos fazer as etapas"): o banco
-- passa a mandar à função de avisos o segredo que os dois combinam. O segredo fica no cofre do
-- banco (Vault, com o nome "avisos_segredo") e nos segredos da função ("AVISOS_SEGREDO"), gravados
-- direto no Supabase: nunca neste arquivo, no GitHub ou no chat.
--
-- Ordem (Parte 7.5 do plano), para nenhum aviso se perder: (1) os dois segredos gravados; (2) esta
-- mudança (a função de hoje ignora o segredo); (3) a função nova, que recusa quem não tem o
-- segredo. Fora o segredo, o gatilho continua igual ao da Etapa 73.
create or replace function public.push_for_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  url text := (select value #>> '{}' from public.app_settings where key = 'avisos_url');
  segredo text := (select decrypted_secret from vault.decrypted_secrets where name = 'avisos_segredo');
  headers jsonb := jsonb_build_object('Content-Type', 'application/json')
    || case when segredo is null then '{}'::jsonb else jsonb_build_object('x-avisos-segredo', segredo) end;
  kind text;
begin
  if url is null or coalesce(current_setting('zupt.dados_de_teste', true), '') = 'sim' then
    return new;
  end if;
  if tg_op = 'INSERT' and new.status = 'aguardando' then
    kind := 'novo';
  elsif tg_op = 'UPDATE' and new.status = 'pronto'
    and (new.data -> 'called') is distinct from (old.data -> 'called')
    and coalesce(new.data -> 'called', 'null'::jsonb) not in ('null'::jsonb, '"ninguem"'::jsonb) then
    kind := 'chamado';
  end if;
  if kind is not null then
    perform net.http_post(
      url := url,
      body := jsonb_build_object('number', new.number, 'kind', kind),
      headers := headers
    );
  end if;
  if tg_op = 'UPDATE' and new.customer_id is not null
    and new.status is distinct from old.status
    and (new.status in ('aceito', 'saiu', 'chegou', 'entregue', 'recusado')
      or (new.status = 'pronto' and coalesce(new.data ->> 'pickup', '') = 'true')
      or (new.status = 'cancelado' and old.status <> 'aguardando')) then
    perform net.http_post(
      url := url,
      body := jsonb_build_object('number', new.number, 'kind', 'cliente', 'status', new.status),
      headers := headers
    );
  end if;
  return new;
end;
$$;
