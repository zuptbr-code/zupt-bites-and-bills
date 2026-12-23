-- Polimento 9 (fonte da verdade 7.43, pedido do dono, 23/12/2026): as avaliações das lojas
-- para todos os clientes.
--
-- Cada um só lê os pedidos de que participa (a trava "quem participa vê o pedido"). Por isso a
-- nota da loja e os comentários feitos no app só apareciam para quem participou do pedido: o
-- cliente novo via sempre "Nova no Zupt". Aqui o banco passa a dar para qualquer um (com ou
-- sem conta) só o que as telas da loja mostram:
--   1. store_ratings(): de cada loja, quantas avaliações do app contam e a soma das estrelas;
--   2. store_comments(loja): as avaliações com comentário, da mais nova para a mais antiga (até
--      100), com as estrelas, o primeiro nome de quem pediu, a data do pedido e o comentário.
-- Contam as mesmas que o app conta (src/lib/sales.ts): a avaliação do cliente para a loja que a
-- Zupt não tirou. Não sai o número do pedido, o telefone, o endereço nem a conta de quem avaliou;
-- do nome (guardado à parte desde a Etapa 58), só o primeiro. Só aparecem as lojas que quem
-- pergunta já vê (as aprovadas; a loja ainda não aprovada, só para a sua conta e para a Zupt).
--
-- Como as outras funções que o app chama (Etapa 59): a de dentro fica no esquema private e roda
-- com o poder do banco; no esquema público fica só a porta, que roda como quem chamou.
-- Só ganha funções: nenhuma tabela e nenhum dado mudam.

-- A avaliação que conta: a do cliente para a loja, que a Zupt não tirou ("removed" vazio).
create or replace function private.store_ratings()
returns table (store_slug text, ratings integer, stars integer)
language sql
stable
security definer
set search_path = ''
as $$
  select o.store_slug,
         count(*)::integer,
         coalesce(sum(case when jsonb_typeof(o.data -> 'rating' -> 'stars') = 'number'
                           then (o.data -> 'rating' ->> 'stars')::numeric end), 0)::integer
  from public.orders o
  where jsonb_typeof(o.data -> 'rating') = 'object'
    and coalesce(o.data -> 'rating' -> 'removed', 'null'::jsonb)
        in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
  group by o.store_slug
  order by o.store_slug
$$;

create or replace function private.store_comments(p_slug text)
returns table (stars integer, name text, date text, comment text)
language sql
stable
security definer
set search_path = ''
as $$
  select case when jsonb_typeof(o.data -> 'rating' -> 'stars') = 'number'
              then (o.data -> 'rating' ->> 'stars')::numeric::integer else 0 end,
         coalesce(nullif(split_part(btrim(regexp_replace(
           coalesce(c.customer ->> 'name', o.data -> 'customer' ->> 'name', ''),
           '\s+', ' ', 'g')), ' ', 1), ''), 'Cliente'),
         coalesce(o.data ->> 'date', ''),
         btrim(regexp_replace(o.data -> 'rating' ->> 'comment', '^\s+|\s+$', '', 'g'))
  from public.orders o
  left join public.order_contacts c on c.number = o.number
  where o.store_slug = p_slug
    and jsonb_typeof(o.data -> 'rating') = 'object'
    and coalesce(o.data -> 'rating' -> 'removed', 'null'::jsonb)
        in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb)
    and jsonb_typeof(o.data -> 'rating' -> 'comment') = 'string'
    and btrim(regexp_replace(o.data -> 'rating' ->> 'comment', '\s+', ' ', 'g')) <> ''
  order by o.number desc
  limit 100
$$;

revoke all on function private.store_ratings() from public, anon, authenticated;
revoke all on function private.store_comments(text) from public, anon, authenticated;
grant execute on function private.store_ratings() to anon, authenticated;
grant execute on function private.store_comments(text) to anon, authenticated;

-- As portas no esquema público: rodam como quem chamou, e só dão as lojas que ele vê.
create or replace function public.store_ratings()
returns table (store_slug text, ratings integer, stars integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select r.store_slug, r.ratings, r.stars
  from private.store_ratings() r
  where exists (select 1 from public.stores s where s.slug = r.store_slug)
$$;

create or replace function public.store_comments(p_slug text)
returns table (stars integer, name text, date text, comment text)
language sql
stable
security invoker
set search_path = ''
as $$
  select r.stars, r.name, r.date, r.comment
  from private.store_comments(p_slug) r
  where exists (select 1 from public.stores s where s.slug = p_slug)
$$;

revoke all on function public.store_ratings() from public;
revoke all on function public.store_comments(text) from public;
grant execute on function public.store_ratings() to anon, authenticated;
grant execute on function public.store_comments(text) to anon, authenticated;
