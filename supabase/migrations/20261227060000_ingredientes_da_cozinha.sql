-- Polimento 73 a 81, item 75 (aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da
-- impressora no automático"): os ingredientes de cada item para a via da cozinha.
-- Ficam numa tabela à parte, que só a conta de loja dona da loja (e a Zupt) lê: o cliente
-- nunca vê. Só acrescenta: nenhuma tabela, coluna ou dado existente muda.

create table if not exists public.item_kitchen (
  item_id text primary key references public.menu_items (id) on delete cascade on update cascade,
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  ingredients text not null default '' check (char_length(ingredients) <= 300),
  updated_at timestamptz not null default now()
);

create index if not exists item_kitchen_store_slug on public.item_kitchen (store_slug);

alter table public.item_kitchen enable row level security;

drop policy if exists "a loja e a zupt veem os ingredientes" on public.item_kitchen;
create policy "a loja e a zupt veem os ingredientes" on public.item_kitchen
  for select to authenticated
  using (private.owns_store(store_slug) or private.is_dono());

drop policy if exists "a loja guarda os ingredientes dos seus itens" on public.item_kitchen;
create policy "a loja guarda os ingredientes dos seus itens" on public.item_kitchen
  for all to authenticated
  using (private.owns_store(store_slug))
  with check (
    private.owns_store(store_slug)
    and exists (
      select 1 from public.menu_items m where m.id = item_id and m.store_slug = item_kitchen.store_slug
    )
  );

revoke all on table public.item_kitchen from anon, public;
grant select, insert, update, delete on table public.item_kitchen to authenticated;
