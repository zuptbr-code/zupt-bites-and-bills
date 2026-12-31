-- Etapa 111 do plano das cidades (docs/plano-cidades.md; o dono aprovou em 31/12/2026: "Pode
-- sim"). Só acréscimos: nenhuma tabela é apagada e nenhum dado muda.
--
-- 1. public.cities: as cidades que o dono liberou ou pausou no Painel da Zupt, pelo número do IBGE
--    (Londrina - PR é a 4113700), com o nome e o estado. Todos leem (o app do cliente usa a partir
--    da Etapa 112); só o dono grava; ninguém apaga (pausar é mudar a situação).
-- 2. public.city_requests: os pedidos de "Me avise quando chegar" (o botão entra na Etapa 112), um
--    por aparelho e cidade, sem dado pessoal: o aparelho manda um código feito ao acaso. Ninguém
--    lê nem grava direto: grava pela função ask_city, e só o dono vê quantos pediram, por cidade,
--    pela função city_request_counts.
-- 3. A cidade da loja fica no endereço da loja (address, que já é jsonb): "city" com "Londrina -
--    PR" e "cityCode" com o número. Por isso public.stores não ganha coluna nova (desde a Etapa 98
--    a leitura das lojas vai coluna por coluna).
--
-- Enquanto public.cities estiver vazia, nada muda para ninguém (docs/plano-cidades.md, seção 5).

-- O estado de um número do IBGE: os dois primeiros algarismos (41 é o Paraná).
create or replace function private.city_uf(p_code integer)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_code / 100000
    when 11 then 'RO' when 12 then 'AC' when 13 then 'AM' when 14 then 'RR' when 15 then 'PA'
    when 16 then 'AP' when 17 then 'TO' when 21 then 'MA' when 22 then 'PI' when 23 then 'CE'
    when 24 then 'RN' when 25 then 'PB' when 26 then 'PE' when 27 then 'AL' when 28 then 'SE'
    when 29 then 'BA' when 31 then 'MG' when 32 then 'ES' when 33 then 'RJ' when 35 then 'SP'
    when 41 then 'PR' when 42 then 'SC' when 43 then 'RS' when 50 then 'MS' when 51 then 'MT'
    when 52 then 'GO' when 53 then 'DF'
  end;
$$;
revoke all on function private.city_uf(integer) from public;
grant execute on function private.city_uf(integer) to anon, authenticated, service_role;

create table if not exists public.cities (
  code integer primary key check (code between 1100000 and 5399999),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  uf text not null check (coalesce(uf = private.city_uf(code), false)),
  status text not null default 'liberada' check (status in ('liberada', 'pausada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.touch_city()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.touch_city() from public, anon, authenticated;
create trigger touch_city before update on public.cities
  for each row execute function private.touch_city();

alter table public.cities enable row level security;
create policy "todos veem as cidades" on public.cities
  for select to anon, authenticated using (true);
create policy "o dono libera a cidade" on public.cities
  for insert to authenticated with check (private.is_dono());
create policy "o dono pausa e libera de novo" on public.cities
  for update to authenticated using (private.is_dono()) with check (private.is_dono());
revoke all on table public.cities from public, anon, authenticated, service_role;
grant select on table public.cities to anon, authenticated;
grant insert, update on table public.cities to authenticated;

create table if not exists public.city_requests (
  city_code integer not null check (city_code between 1100000 and 5399999),
  device text not null check (device ~ '^[A-Za-z0-9-]{8,64}$'),
  created_at timestamptz not null default now(),
  primary key (city_code, device)
);
alter table public.city_requests enable row level security;
-- Só as duas funções abaixo mexem nesta tabela; a regra escrita fecha a leitura pelo app (como a
-- de public.test_examples, para o aviso de segurança do Supabase ficar zerado).
create policy "ninguém lê pelo app" on public.city_requests
  for select to anon, authenticated using (false);
revoke all on table public.city_requests from public, anon, authenticated, service_role;

-- "Me avise quando chegar": um pedido por aparelho e cidade (pedir de novo não conta outra vez).
create or replace function private.ask_city(p_code integer, p_device text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_code is null or private.city_uf(p_code) is null
     or p_device is null or p_device !~ '^[A-Za-z0-9-]{8,64}$' then
    raise exception 'não permitido';
  end if;
  insert into public.city_requests (city_code, device)
  values (p_code, p_device)
  on conflict (city_code, device) do nothing;
end;
$$;
revoke all on function private.ask_city(integer, text) from public, anon, authenticated;
grant execute on function private.ask_city(integer, text) to anon, authenticated;

create or replace function public.ask_city(p_code integer, p_device text)
returns void
language sql
security invoker
set search_path = ''
as $$
  select private.ask_city(p_code, p_device);
$$;
revoke all on function public.ask_city(integer, text) from public;
grant execute on function public.ask_city(integer, text) to anon, authenticated;

-- Quantos pediram o aviso, por cidade: só o dono.
create or replace function private.city_request_counts()
returns table (city_code integer, requests integer)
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
    select r.city_code, count(*)::integer
    from public.city_requests r
    group by r.city_code;
end;
$$;
revoke all on function private.city_request_counts() from public, anon, authenticated;
grant execute on function private.city_request_counts() to authenticated;

create or replace function public.city_request_counts()
returns table (city_code integer, requests integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.city_request_counts();
$$;
revoke all on function public.city_request_counts() from public;
grant execute on function public.city_request_counts() to authenticated;
