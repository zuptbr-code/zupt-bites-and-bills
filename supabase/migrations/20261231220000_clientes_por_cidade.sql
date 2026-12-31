-- Etapa 113 do plano das cidades (docs/plano-cidades.md; o dono aprovou em 31/12/2026: "Pode
-- sim"). Só acréscimos: nenhuma tabela muda e nenhum dado muda.
--
-- A tela Cidades do Painel da Zupt mostra quantos clientes têm endereço em cada cidade. Só o
-- próprio cliente lê os endereços dele; estas duas funções, só para o dono, contam sem mostrar
-- endereço nenhum (nem rua, nem cliente):
-- 1. city_address_texts: as cidades escritas nos endereços, cada uma uma vez. O app acha a cidade
--    de cada uma pela lista do IBGE, com a mesma regra do app do cliente (Etapa 112).
-- 2. city_customer_counts: com as cidades que o app achou, quantos clientes por cidade (um cliente
--    com dois endereços na mesma cidade conta uma vez).
--
-- A cidade do entregador fica no celular dele, não no banco: assim a lista do que a Zupz guarda
-- dos entregadores, na Política de privacidade, continua a mesma.

create or replace function private.city_address_texts()
returns table (city text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_dono() then
    raise exception 'não permitido';
  end if;
  return query
    select distinct btrim(a.city)
    from public.addresses a
    where btrim(a.city) <> '';
end;
$$;
revoke all on function private.city_address_texts() from public, anon, authenticated;
grant execute on function private.city_address_texts() to authenticated;

create or replace function public.city_address_texts()
returns table (city text)
language sql
stable
security invoker
set search_path = ''
as $$
  select t.city from private.city_address_texts() t;
$$;
revoke all on function public.city_address_texts() from public;
grant execute on function public.city_address_texts() to authenticated;

create or replace function private.city_customer_counts(p_texts text[], p_codes integer[])
returns table (city_code integer, customers integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_dono() then
    raise exception 'não permitido';
  end if;
  if p_texts is null or p_codes is null
     or coalesce(array_length(p_texts, 1), 0) <> coalesce(array_length(p_codes, 1), 0)
     or coalesce(array_length(p_texts, 1), 0) > 20000 then
    raise exception 'não permitido';
  end if;
  return query
    select m.code, count(distinct a.user_id)::integer
    from unnest(p_texts, p_codes) as m (written, code)
    join public.addresses a on btrim(a.city) = m.written
    where private.city_uf(m.code) is not null
    group by m.code;
end;
$$;
revoke all on function private.city_customer_counts(text[], integer[]) from public, anon, authenticated;
grant execute on function private.city_customer_counts(text[], integer[]) to authenticated;

create or replace function public.city_customer_counts(p_texts text[], p_codes integer[])
returns table (city_code integer, customers integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.city_code, c.customers from private.city_customer_counts(p_texts, p_codes) c;
$$;
revoke all on function public.city_customer_counts(text[], integer[]) from public;
grant execute on function public.city_customer_counts(text[], integer[]) to authenticated;
