-- Etapa 59: a conferência do banco de verdade, logo depois de montado (veja o README desta
-- pasta). Só lê: tudo roda dentro de uma transação desfeita no fim e nada fica gravado.
-- A resposta é a lista das conferências; todas precisam dar ok = true.
begin;
create temp table r (n serial, teste text, ok boolean, detalhe text) on commit drop;

-- 1. Não é o banco de teste, e os avisos vão para a função deste projeto.
insert into r (teste, ok, detalhe)
select 'o banco não é o de teste', coalesce(value = 'false'::jsonb, false), coalesce(value::text, '')
from (select (select value from public.app_settings where key = 'banco_de_teste') as value) s;

insert into r (teste, ok, detalhe)
select 'os avisos vão para a função deste projeto',
  coalesce(url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/avisos$'
           and url not like '%ajgludnzgjplxvoaltom%', false),
  coalesce(url, '')
from (select (select value #>> '{}' from public.app_settings where key = 'avisos_url') as url) s;

insert into r (teste, ok, detalhe)
select 'só as duas configurações do banco',
  array_agg(key order by key) = array['avisos_url', 'banco_de_teste'],
  array_to_string(array_agg(key order by key), ', ')
from public.app_settings;

-- 2. Nenhum dado: nenhuma conta, e as tabelas do app e as internas vazias.
insert into r (teste, ok, detalhe)
select 'nenhuma conta', count(*) = 0, count(*)::text from auth.users;

do $$
declare
  t record;
  total bigint;
begin
  for t in
    select n.nspname, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where c.relkind = 'r' and n.nspname in ('public', 'private')
      and not (n.nspname = 'public' and c.relname = 'app_settings')
    order by 1, 2
  loop
    execute format('select count(*) from %I.%I', t.nspname, t.relname) into total;
    insert into r (teste, ok, detalhe)
    values (format('%s.%s vazia', t.nspname, t.relname), total = 0, total::text);
  end loop;
end;
$$;

insert into r (teste, ok, detalhe)
select 'nenhuma foto guardada', count(*) = 0, count(*)::text from storage.objects;

-- 3. As pastas de fotos: a das lojas aberta, a dos problemas fechada.
insert into r (teste, ok, detalhe)
select 'as fotos das lojas ficam abertas', coalesce(bool_and(public), false), count(*)::text
from storage.buckets where id = 'fotos';
insert into r (teste, ok, detalhe)
select 'as fotos dos problemas ficam fechadas', coalesce(bool_and(not public), false),
  count(*)::text
from storage.buckets where id = 'problemas';

-- 4. Toda tabela do app com as travas ligadas.
insert into r (teste, ok, detalhe)
select 'as travas ligadas em todas as tabelas do app', count(*) filter (where not relrowsecurity) = 0,
  coalesce(string_agg(relname, ', ') filter (where not relrowsecurity), '')
from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r';

-- 5. As coisas de teste recusam: recarregar os exemplos e mostrar o código do celular.
do $$
begin
  begin
    perform public.seed_test_accounts();
    insert into r (teste, ok, detalhe) values ('recusa criar as contas de exemplo', false, '');
  exception when others then
    insert into r (teste, ok, detalhe)
    values ('recusa criar as contas de exemplo', true, sqlerrm);
  end;
  begin
    perform public.reload_test_data('[]', '[]', '', '[]', '{}');
    insert into r (teste, ok, detalhe) values ('recusa recarregar os dados de teste', false, '');
  exception when others then
    insert into r (teste, ok, detalhe)
    values ('recusa recarregar os dados de teste', true, sqlerrm);
  end;
end;
$$;
insert into r (teste, ok, detalhe)
select 'não mostra código do celular', public.test_sms_code() is null, '';

-- 6. O pedido chega na hora: as tabelas que avisam os aparelhos.
insert into r (teste, ok, detalhe)
select 'as tabelas que avisam na hora', count(*) >= 10,
  string_agg(tablename, ', ' order by tablename)
from pg_publication_tables where pubname = 'supabase_realtime';

select json_agg(r order by n) as resultado from r;
rollback;
