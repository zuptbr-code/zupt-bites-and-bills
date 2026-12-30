-- Etapa 106 do plano final, parte 3: a marca do cardápio.
-- Um código curto que muda sempre que muda alguma coisa do cardápio que a conta pode ver (as lojas,
-- os itens, a cobrança das lojas e os ingredientes da cozinha). O aparelho pergunta a marca a cada
-- 30 segundos e baixa o cardápio inteiro só quando ela muda. A função roda com os direitos de quem
-- pergunta (security invoker), então a marca só cobre o que essa conta já pode ler, e só as colunas
-- que todos leem das lojas (as mesmas de STORE_PUBLIC_COLUMNS, em src/lib/catalog-db.ts).
create or replace function public.catalog_version()
returns text
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  parts text[] := array[]::text[];
begin
  parts := parts || coalesce((
    select md5(string_agg(md5(row(s.slug, s.position, s.name, s.kind, s.category, s.rating, s.reviews, s.minutes, s.delivery_cents, s.min_order_cents, s.courier_cents, s.photo, s.cover, s.alt, s.sections, s.open, s.open_until, s.about, s.address, s.phone, s.hours, s.status, s.payments, s.new_order_sound, s.district_fees, s.whatsapp, s.gallery, s.pickup)::text), ',' order by s.slug))
    from public.stores s), '');
  parts := parts || coalesce((
    select md5(string_agg(md5(row(m.id, m.store_slug, m.position, m.section, m.name, m.description, m.price_cents, m.photo, m.alt, m.available, m.removed, m.options, m.weight_step, m.badge)::text), ',' order by m.id))
    from public.menu_items m), '');
  if has_table_privilege('public.store_billing', 'select') then
    parts := parts || coalesce((
      select md5(string_agg(md5(row(b.store_slug, b.billing)::text), ',' order by b.store_slug))
      from public.store_billing b), '');
  end if;
  if has_table_privilege('public.item_kitchen', 'select') then
    parts := parts || coalesce((
      select md5(string_agg(md5(row(k.item_id, k.store_slug, k.ingredients)::text), ',' order by k.item_id))
      from public.item_kitchen k), '');
  end if;
  return md5(array_to_string(parts, '|'));
end;
$$;

revoke all on function public.catalog_version() from public;
grant execute on function public.catalog_version() to anon, authenticated;
