-- Etapa 50 (B2): lojas e cardápio no banco de TESTE (projeto "zupt-teste", organização "zupt").
-- Plano: docs/plano-banco.md, Etapa 50. Só ganha tabelas; nada é apagado ou renomeado.
-- As travas por papel completas ficam para a Etapa 55 (S1): aqui cada linha já diz de quem é.

-- Quem tem o papel de dono (Painel da Zupt).
create function public.is_dono()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles where user_id = auth.uid() and role = 'dono'
  );
$$;

-- As lojas: tudo o que a loja muda no Painel e o que o dono decide (Situação da loja, cobrança).
-- A impressora fica no aparelho da loja (plano do banco, seção 8).
create table public.stores (
  slug text primary key,
  owner_id uuid default auth.uid() references auth.users (id) on delete set null,
  owner_email text not null default '',
  position integer not null default 0,
  name text not null,
  kind text not null default '',
  category text not null,
  rating text not null default '',
  reviews integer not null default 0,
  minutes integer not null,
  delivery_cents integer not null default 0 check (delivery_cents >= 0),
  min_order_cents integer not null default 0 check (min_order_cents >= 0),
  courier_cents integer not null default 0 check (courier_cents >= 0),
  photo text not null default '',
  cover text not null default '',
  alt text not null default '',
  sections text[] not null default '{}',
  open boolean not null default false,
  open_until text,
  about text not null default '',
  address jsonb,
  phone text not null default '',
  hours jsonb,
  status text not null default 'aguardando'
    check (status in ('aguardando', 'aprovada', 'nao-aprovada', 'suspensa')),
  status_reason text not null default '',
  payments jsonb not null default '{"cartao": true, "dinheiro": true}'::jsonb,
  new_order_sound boolean not null default true,
  district_fees jsonb,
  billing jsonb,
  whatsapp jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index stores_owner_id on public.stores (owner_id);

-- Os itens do cardápio, com as opções e a venda por peso. Item apagado pela loja fica marcado
-- (removed), para os pedidos antigos continuarem com o nome.
create table public.menu_items (
  id text primary key,
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  position integer not null default 0,
  section text not null default '',
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  photo text not null default '',
  alt text not null default '',
  available boolean not null default true,
  removed boolean not null default false,
  options jsonb,
  weight_step integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index menu_items_store_slug on public.menu_items (store_slug);

-- As lojas favoritas do cliente.
create table public.favorite_stores (
  user_id uuid not null references auth.users (id) on delete cascade,
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, store_slug)
);

alter table public.stores enable row level security;
alter table public.menu_items enable row level security;
alter table public.favorite_stores enable row level security;

-- Todos veem as lojas e os itens (o app mostra só as aprovadas, seção 8).
create policy "todos veem as lojas" on public.stores
  for select to anon, authenticated using (true);
create policy "a loja cria a sua loja" on public.stores
  for insert to authenticated with check (owner_id = auth.uid());
create policy "a loja e o dono mudam a loja" on public.stores
  for update to authenticated
  using (owner_id = auth.uid() or public.is_dono())
  with check (owner_id = auth.uid() or public.is_dono());

create policy "todos veem os itens" on public.menu_items
  for select to anon, authenticated using (true);
create policy "a loja cria os seus itens" on public.menu_items
  for insert to authenticated
  with check (exists (
    select 1 from public.stores s
    where s.slug = store_slug and (s.owner_id = auth.uid() or public.is_dono())
  ));
create policy "a loja muda os seus itens" on public.menu_items
  for update to authenticated
  using (exists (
    select 1 from public.stores s
    where s.slug = store_slug and (s.owner_id = auth.uid() or public.is_dono())
  ))
  with check (exists (
    select 1 from public.stores s
    where s.slug = store_slug and (s.owner_id = auth.uid() or public.is_dono())
  ));

create policy "o cliente vê as suas favoritas" on public.favorite_stores
  for select to authenticated using (user_id = auth.uid());
create policy "o cliente marca as suas favoritas" on public.favorite_stores
  for insert to authenticated with check (user_id = auth.uid());
create policy "o cliente desmarca as suas favoritas" on public.favorite_stores
  for delete to authenticated using (user_id = auth.uid());

grant select on public.stores, public.menu_items to anon, authenticated;
grant insert, update on public.stores, public.menu_items to authenticated;
grant select, insert, delete on public.favorite_stores to authenticated;

-- As fotos das lojas (logo, capa e itens): guardadas no Supabase, abertas para todos verem.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "a loja envia fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = 'lojas');

-- Grava as lojas e os itens de exemplo, a partir de public.test_examples ('catalogo').
create function public.seed_test_catalog()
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
  delete from public.favorite_stores;
  delete from public.menu_items;
  delete from public.stores;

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

-- "Recarregar dados de teste" (Painel da Zupt) agora volta também as lojas e o cardápio.
create or replace function public.reload_test_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_dono() then
    raise exception 'só o dono';
  end if;
  perform public.seed_test_accounts();
  perform public.seed_test_catalog();
end;
$$;

revoke execute on function public.seed_test_catalog() from public, anon, authenticated;
revoke execute on function public.is_dono() from public;
grant execute on function public.is_dono() to anon, authenticated;
