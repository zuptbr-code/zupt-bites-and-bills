-- Etapa 55 (S1): cada um vê só o seu. Banco de TESTE (projeto "zupt-teste", organização "zupt").
-- Plano: docs/plano-banco.md, seção 9, e a tabela "Quem vê o quê" (docs/analise-geral.md, 6.4).
-- A partir desta etapa o banco também pode perder ou mudar o que não serve mais.

-- 1. As funções que só as travas usam saem do alcance do app (ninguém as chama pela internet).
create schema if not exists private;
grant usage on schema private to anon, authenticated, service_role;

alter function public.is_dono() set schema private;
alter function public.owns_store(text) set schema private;
alter function public.my_courier_phone() set schema private;
alter function public.is_courier() set schema private;
alter function public.can_see_order(integer) set schema private;

-- As versões antigas que o app não usa mais.
drop function public.reload_test_data();
drop function public.reload_test_data(jsonb, jsonb, text);
drop function public.reload_test_data(jsonb, jsonb, text, jsonb);
drop function public.save_order(integer, jsonb, text, text);

-- 2. O entregador vê só as entregas dele: as que ele pegou e as que chamaram ele (todos os
-- disponíveis ou ele) numa loja à qual está ligado, enquanto estão prontas (ou canceladas).
create function private.courier_sees_order(p_slug text, p_status text, p_data jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  mine text := private.my_courier_phone();
  called jsonb := p_data -> 'called';
begin
  if mine is null then
    return false;
  end if;
  if regexp_replace(coalesce(p_data -> 'courier' ->> 'phone', ''), '\D', '', 'g') = mine then
    return true;
  end if;
  return p_status in ('pronto', 'cancelado')
    and (called = '"todos"'::jsonb
         or regexp_replace(coalesce(called ->> 'phone', ''), '\D', '', 'g') = mine)
    and exists (select 1 from public.store_couriers
                where store_slug = p_slug and phone_digits = mine)
    and exists (select 1 from public.courier_links
                where store_slug = p_slug and phone_digits = mine and state = 'vinculado');
end;
$$;

drop policy "quem participa vê o pedido" on public.orders;
create policy "quem participa vê o pedido" on public.orders
  for select to authenticated
  using (
    customer_id = auth.uid()
    or private.owns_store(store_slug)
    or private.is_dono()
    or private.courier_sees_order(store_slug, status, data)
  );

create or replace function private.can_see_order(p_number integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.orders o
    where o.number = p_number
      and (
        o.customer_id = auth.uid()
        or private.owns_store(o.store_slug)
        or private.is_dono()
        or private.courier_sees_order(o.store_slug, o.status, o.data)
      )
  );
$$;

drop function public.courier_sees(text, jsonb);

-- As funções que ainda chamam as travas pelo nome antigo passam a chamar pelo novo.
do $$
declare
  f record;
begin
  for f in
    select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private')
      and p.prosrc ~ 'public\.(is_dono|owns_store|can_see_order|my_courier_phone|is_courier)\('
  loop
    execute regexp_replace(
      pg_get_functiondef(f.oid),
      'public\.(is_dono|owns_store|can_see_order|my_courier_phone|is_courier)\(',
      'private.\1(', 'g');
  end loop;
end;
$$;

revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;

-- 3. Lojas: a cobrança de cada loja sai da tabela das lojas (o cliente não vê o financeiro).
create table public.store_billing (
  store_slug text primary key references public.stores (slug) on delete cascade on update cascade,
  billing jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.store_billing (store_slug, billing)
  select slug, billing from public.stores where billing is not null;
alter table public.stores drop column billing;
alter table public.store_billing enable row level security;
create policy "a loja e o dono veem a cobrança" on public.store_billing
  for select to authenticated using (private.owns_store(store_slug) or private.is_dono());
create policy "o dono muda a cobrança" on public.store_billing
  for all to authenticated using (private.is_dono()) with check (private.is_dono());
grant select, insert, update, delete on public.store_billing to authenticated;
alter publication supabase_realtime add table public.store_billing;

-- Lojas que ainda não foram aprovadas (ou não aprovadas): só a própria loja e o dono veem.
drop policy "todos veem as lojas" on public.stores;
create policy "todos veem as lojas aprovadas" on public.stores
  for select to anon, authenticated
  using (status in ('aprovada', 'suspensa')
         or owner_id = auth.uid() or private.is_dono());
drop policy "a loja cria a sua loja" on public.stores;
create policy "a loja cria a sua loja" on public.stores
  for insert to authenticated
  with check (owner_id = auth.uid() and exists (
    select 1 from public.user_roles where user_id = auth.uid() and role = 'loja'));

drop policy "todos veem os itens" on public.menu_items;
create policy "todos veem os itens das lojas que veem" on public.menu_items
  for select to anon, authenticated
  using (exists (select 1 from public.stores s where s.slug = store_slug));

-- A loja não muda a Situação, a nota nem de quem é a loja; só pede de novo a aprovação
-- (de "Não aprovada" para "Aguardando"). O dono muda tudo.
create function private.guard_store()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') or private.is_dono() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.status <> 'aguardando' or new.status_reason <> '' or new.reviews <> 0
       or new.rating not in ('', 'Nova')
       or lower(new.owner_email) <> lower(coalesce(auth.jwt() ->> 'email', '')) then
      raise exception 'não permitido';
    end if;
    return new;
  end if;
  if new.owner_id is distinct from old.owner_id or new.owner_email <> old.owner_email
     or new.rating <> old.rating or new.reviews <> old.reviews then
    raise exception 'não permitido';
  end if;
  if new.status <> old.status then
    if not (old.status = 'nao-aprovada' and new.status = 'aguardando') then
      raise exception 'não permitido';
    end if;
  elsif new.status_reason <> old.status_reason then
    raise exception 'não permitido';
  end if;
  return new;
end;
$$;
create trigger guard_store before insert or update on public.stores
  for each row execute function private.guard_store();

-- O "Recarregar dados de teste" grava a cobrança na tabela nova.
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
    new_order_sound, district_fees, whatsapp
  )
  select
    slug, owner_email, position, name, kind, category, rating, reviews, minutes,
    delivery_cents, min_order_cents, courier_cents, photo, cover, alt, sections, open,
    open_until, about, address, phone, hours, status, status_reason, payments,
    new_order_sound, district_fees, whatsapp
  from jsonb_populate_recordset(
    null::public.stores,
    (select data -> 'stores' from public.test_examples where key = 'catalogo')
  );
  insert into public.store_billing (store_slug, billing)
  select row ->> 'slug', row -> 'billing'
  from jsonb_array_elements((select data -> 'stores' from public.test_examples
                             where key = 'catalogo')) as row
  where jsonb_typeof(row -> 'billing') = 'object';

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
revoke execute on function public.seed_test_catalog() from public, anon, authenticated;

-- 4. Entregadores: a lista da loja só a loja muda (o entregador só sai dela); o entregador só
-- aceita ou recusa o convite de uma loja que o pôs na lista; o pedido para entrar é dele.
drop policy "loja e entregador mudam a lista" on public.store_couriers;
create policy "a loja muda a lista" on public.store_couriers
  for insert to authenticated with check (private.owns_store(store_slug) or private.is_dono());
create policy "a loja muda a lista (mudar)" on public.store_couriers
  for update to authenticated
  using (private.owns_store(store_slug) or private.is_dono())
  with check (private.owns_store(store_slug) or private.is_dono());
create policy "a loja tira e o entregador sai da lista" on public.store_couriers
  for delete to authenticated
  using (private.owns_store(store_slug) or phone_digits = private.my_courier_phone()
         or private.is_dono());

drop policy "loja e entregador mudam os vínculos" on public.courier_links;
create policy "a loja e o entregador convidado mudam o vínculo" on public.courier_links
  for insert to authenticated
  with check (private.owns_store(store_slug) or (
    phone_digits = private.my_courier_phone() and exists (
      select 1 from public.store_couriers sc
      where sc.store_slug = courier_links.store_slug
        and sc.phone_digits = courier_links.phone_digits)));
create policy "a loja e o entregador convidado mudam o vínculo (mudar)" on public.courier_links
  for update to authenticated
  using (private.owns_store(store_slug) or phone_digits = private.my_courier_phone())
  with check (private.owns_store(store_slug) or (
    phone_digits = private.my_courier_phone() and exists (
      select 1 from public.store_couriers sc
      where sc.store_slug = courier_links.store_slug
        and sc.phone_digits = courier_links.phone_digits)));
create policy "a loja e o entregador desfazem o vínculo" on public.courier_links
  for delete to authenticated
  using (private.owns_store(store_slug) or phone_digits = private.my_courier_phone());

drop policy "loja e entregador mudam os pedidos para entrar" on public.courier_requests;
create policy "o entregador pede para entrar" on public.courier_requests
  for insert to authenticated with check (phone_digits = private.my_courier_phone());
create policy "o entregador muda o seu pedido para entrar" on public.courier_requests
  for update to authenticated
  using (phone_digits = private.my_courier_phone())
  with check (phone_digits = private.my_courier_phone());
create policy "a loja responde e o entregador desiste" on public.courier_requests
  for delete to authenticated
  using (private.owns_store(store_slug) or phone_digits = private.my_courier_phone());

-- 5. A avaliação que o entregador dá para a loja: só a Zupt (e quem deu) vê. Ela sai do pedido
-- e fica numa tabela própria, sempre que o pedido é gravado.
create table public.order_hidden_ratings (
  number integer not null references public.orders (number) on delete cascade,
  kind text not null check (kind in ('entregador-loja')),
  rating jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (number, kind)
);
alter table public.order_hidden_ratings enable row level security;
create policy "o dono e quem avaliou veem" on public.order_hidden_ratings
  for select to authenticated
  using (private.is_dono() or exists (
    select 1 from public.orders o
    where o.number = order_hidden_ratings.number
      and regexp_replace(coalesce(o.data -> 'courier' ->> 'phone', ''), '\D', '', 'g')
          = private.my_courier_phone()));
grant select on public.order_hidden_ratings to authenticated;
alter publication supabase_realtime add table public.order_hidden_ratings;

create function private.hide_ratings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  hidden jsonb := new.data -> 'ratings' -> 'entregador-loja';
begin
  if hidden is null then
    return new;
  end if;
  new.data := jsonb_set(new.data, '{ratings}', (new.data -> 'ratings') - 'entregador-loja');
  insert into public.order_hidden_ratings (number, kind, rating)
  values (new.number, 'entregador-loja', hidden)
  on conflict (number, kind) do update set rating = excluded.rating, updated_at = now();
  return new;
end;
$$;
create trigger hide_ratings before update on public.orders
  for each row execute function private.hide_ratings();

-- Um pedido que já nasce com essa avaliação (os de exemplo): gravado de novo logo depois,
-- para ela sair dele.
create function private.hide_ratings_new()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.data -> 'ratings' ? 'entregador-loja' then
    update public.orders set data = data where number = new.number;
  end if;
  return null;
end;
$$;
create trigger hide_ratings_new after insert on public.orders
  for each row execute function private.hide_ratings_new();

-- As avaliações que já estão nos pedidos saem deles.
update public.orders set data = data where data -> 'ratings' ? 'entregador-loja';

-- 6. A conversa: cada um escreve e marca como lido só do seu lado do pedido.
create function private.my_side(p_number integer, p_side text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    where o.number = p_number
      and ((p_side = 'cliente' and o.customer_id = auth.uid())
           or (p_side = 'loja' and private.owns_store(o.store_slug)))
  );
$$;
drop policy "quem participa escreve na conversa" on public.order_messages;
create policy "cada um escreve do seu lado" on public.order_messages
  for insert to authenticated
  with check (private.my_side(number, side) and sent_by = auth.uid());
drop policy "quem participa marca o que leu" on public.chat_reads;
create policy "cada um marca o que leu do seu lado" on public.chat_reads
  for insert to authenticated with check (private.my_side(number, side));
create policy "cada um marca o que leu do seu lado (mudar)" on public.chat_reads
  for update to authenticated
  using (private.my_side(number, side)) with check (private.my_side(number, side));

-- 7. Fechamentos: a loja só avisa que pagou; "Recebida" é só do dono.
create function private.guard_commission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') or private.is_dono() then
    return new;
  end if;
  if new.received is distinct from (case when tg_op = 'UPDATE' then old.received end) then
    raise exception 'não permitido';
  end if;
  return new;
end;
$$;
create trigger guard_commission before insert or update on public.commission_records
  for each row execute function private.guard_commission();
drop policy "a loja e o dono mudam os fechamentos" on public.commission_records;
create policy "a loja avisa e o dono marca" on public.commission_records
  for insert to authenticated
  with check (private.owns_store(store_slug) or private.is_dono());
create policy "a loja avisa e o dono marca (mudar)" on public.commission_records
  for update to authenticated
  using (private.owns_store(store_slug) or private.is_dono())
  with check (private.owns_store(store_slug) or private.is_dono());
create policy "o dono tira um fechamento" on public.commission_records
  for delete to authenticated using (private.is_dono());

-- 8. As fotos dos problemas ficam fechadas: só o cliente do pedido, a loja e o dono veem.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('problemas', 'problemas', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false;

create function private.problem_photo(p_name text, p_write boolean)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  folder text := split_part(p_name, '/', 1);
begin
  if folder !~ '^\d{1,9}$' then
    return false;
  end if;
  return exists (
    select 1 from public.orders o
    where o.number = folder::integer
      and (o.customer_id = auth.uid()
           or (not p_write and (private.owns_store(o.store_slug) or private.is_dono())))
  );
end;
$$;
create policy "o cliente envia a foto do problema do pedido dele" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'problemas' and private.problem_photo(name, true));
create policy "quem cuida do pedido vê a foto do problema" on storage.objects
  for select to authenticated
  using (bucket_id = 'problemas' and private.problem_photo(name, false));
drop policy "o cliente envia a foto do problema" on storage.objects;

revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;
