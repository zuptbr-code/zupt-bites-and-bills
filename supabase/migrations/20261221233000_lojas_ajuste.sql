-- Etapa 50 (B2): ajuste da função que grava as lojas de exemplo. O Supabase não deixa apagar
-- sem dizer quais linhas ("DELETE requires a WHERE clause"); "where true" diz que são todas.
-- Só no banco de teste (a função confere a trava banco_de_teste).

-- Grava as lojas e os itens de exemplo, a partir de public.test_examples ('catalogo').
create or replace function public.seed_test_catalog()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((select value from public.app_settings where key = 'banco_de_teste'), 'false'::jsonb)
    <> 'true'::jsonb then
    raise exception 'só no banco de teste';
  end if;
  delete from public.favorite_stores where true;
  delete from public.menu_items where true;
  delete from public.stores where true;

  insert into public.stores (
    slug, owner_email, position, name, kind, category, rating, reviews, minutes,
    delivery_cents, min_order_cents, courier_cents, photo, cover, alt, sections, open,
    open_until, about, address, phone, hours, status, status_reason, payments,
    new_order_sound, district_fees, billing, whatsapp
  )
  select
    slug, owner_email, position, name, kind, category, rating, reviews, minutes,
    delivery_cents, min_order_cents, courier_cents, photo, cover, alt, sections, open,
    open_until, about, address, phone, hours, status, status_reason, payments,
    new_order_sound, district_fees, billing, whatsapp
  from jsonb_populate_recordset(
    null::public.stores,
    (select data -> 'stores' from public.test_examples where key = 'catalogo')
  );

  update public.stores s set owner_id = u.id
    from auth.users u where lower(u.email) = lower(s.owner_email);

  insert into public.menu_items (
    id, store_slug, position, section, name, description, price_cents, photo, alt,
    available, removed, options, weight_step
  )
  select
    id, store_slug, position, section, name, description, price_cents, photo, alt,
    available, removed, options, weight_step
  from jsonb_populate_recordset(
    null::public.menu_items,
    (select data -> 'items' from public.test_examples where key = 'catalogo')
  );
end;
$$;
