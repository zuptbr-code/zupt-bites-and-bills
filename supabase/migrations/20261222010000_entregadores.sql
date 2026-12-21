-- Etapa 52 (B4): entregadores no banco de TESTE (projeto "zupt-teste", organização "zupt").
-- Plano: docs/plano-banco.md, Etapa 52. Só ganha tabelas; nada é apagado ou renomeado.
-- O vínculo entre a loja e o entregador é o celular (só os números contam), como no app.

-- O celular (só os números) da conta de entregador de quem está usando.
create function public.my_courier_phone()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select nullif(regexp_replace(phone, '\D', '', 'g'), '')
  from public.courier_profiles where user_id = auth.uid();
$$;

-- A loja é de quem está usando.
create function public.owns_store(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.stores where slug = p_slug and owner_id = auth.uid());
$$;

-- A lista de entregadores de cada loja (tela 39): pôr o celular na lista é o convite.
create table public.store_couriers (
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  phone_digits text not null check (phone_digits <> ''),
  name text not null,
  phone text not null,
  position integer not null default 0,
  primary key (store_slug, phone_digits)
);

-- O vínculo: aceito ("vinculado") ou convite recusado ("recusado"); um por loja e entregador.
create table public.courier_links (
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  phone_digits text not null check (phone_digits <> ''),
  phone text not null,
  state text not null check (state in ('vinculado', 'recusado')),
  updated_at timestamptz not null default now(),
  primary key (store_slug, phone_digits)
);

-- "Pedir para entregar" numa loja, esperando a loja.
create table public.courier_requests (
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  phone_digits text not null check (phone_digits <> ''),
  phone text not null,
  created_at timestamptz not null default now(),
  primary key (store_slug, phone_digits)
);

-- Os pagamentos da loja ao entregador (tela 65). Desfeito não some: fica com a data em que foi
-- desfeito.
create table public.courier_payments (
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  id text not null,
  courier jsonb not null,
  phone_digits text not null,
  orders text[] not null default '{}',
  cents integer not null check (cents >= 0),
  way text not null check (way in ('pix', 'dinheiro')),
  day text not null,
  undone_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (store_slug, id)
);

alter table public.store_couriers enable row level security;
alter table public.courier_links enable row level security;
alter table public.courier_requests enable row level security;
alter table public.courier_payments enable row level security;

-- A loja cuida das suas listas; o entregador, do que é do celular dele; o dono vê tudo.
create policy "loja, entregador e dono veem a lista" on public.store_couriers
  for select to authenticated
  using (public.owns_store(store_slug) or phone_digits = public.my_courier_phone()
         or public.is_dono());
create policy "loja e entregador mudam a lista" on public.store_couriers
  for all to authenticated
  using (public.owns_store(store_slug) or phone_digits = public.my_courier_phone())
  with check (public.owns_store(store_slug) or phone_digits = public.my_courier_phone());

create policy "loja, entregador e dono veem os vínculos" on public.courier_links
  for select to authenticated
  using (public.owns_store(store_slug) or phone_digits = public.my_courier_phone()
         or public.is_dono());
create policy "loja e entregador mudam os vínculos" on public.courier_links
  for all to authenticated
  using (public.owns_store(store_slug) or phone_digits = public.my_courier_phone())
  with check (public.owns_store(store_slug) or phone_digits = public.my_courier_phone());

create policy "loja, entregador e dono veem os pedidos para entrar" on public.courier_requests
  for select to authenticated
  using (public.owns_store(store_slug) or phone_digits = public.my_courier_phone()
         or public.is_dono());
create policy "loja e entregador mudam os pedidos para entrar" on public.courier_requests
  for all to authenticated
  using (public.owns_store(store_slug) or phone_digits = public.my_courier_phone())
  with check (public.owns_store(store_slug) or phone_digits = public.my_courier_phone());

create policy "loja, entregador e dono veem os pagamentos" on public.courier_payments
  for select to authenticated
  using (public.owns_store(store_slug) or phone_digits = public.my_courier_phone()
         or public.is_dono());
create policy "a loja marca e desfaz os pagamentos" on public.courier_payments
  for insert to authenticated with check (public.owns_store(store_slug));
create policy "a loja desfaz os pagamentos" on public.courier_payments
  for update to authenticated
  using (public.owns_store(store_slug)) with check (public.owns_store(store_slug));

-- A loja vê a conta (nome, celular, Disponível) dos entregadores da sua lista e dos que pediram
-- para entrar; o dono vê todas.
create policy "a loja vê os entregadores dela" on public.courier_profiles
  for select to authenticated
  using (
    public.is_dono()
    or exists (
      select 1 from public.store_couriers sc
      where sc.phone_digits = regexp_replace(courier_profiles.phone, '\D', '', 'g')
        and public.owns_store(sc.store_slug)
    )
    or exists (
      select 1 from public.courier_requests cr
      where cr.phone_digits = regexp_replace(courier_profiles.phone, '\D', '', 'g')
        and public.owns_store(cr.store_slug)
    )
  );

grant select, insert, update, delete on public.store_couriers, public.courier_links,
  public.courier_requests to authenticated;
grant select, insert, update on public.courier_payments to authenticated;

-- O entregador vê os pedidos das lojas em que trabalha e os que estão (ou estiveram) com ele.
-- Até a Etapa 51, todo entregador via todos.
create function public.courier_sees(p_slug text, p_data jsonb)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.my_courier_phone() is not null and (
    exists (
      select 1 from public.courier_links
      where store_slug = p_slug and phone_digits = public.my_courier_phone()
        and state = 'vinculado'
    )
    or regexp_replace(coalesce(p_data -> 'courier' ->> 'phone', ''), '\D', '', 'g')
       = public.my_courier_phone()
  ), false);
$$;

create or replace function public.can_see_order(p_number integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.orders o
    left join public.stores s on s.slug = o.store_slug
    where o.number = p_number
      and (
        o.customer_id = auth.uid()
        or s.owner_id = auth.uid()
        or public.is_dono()
        or public.courier_sees(o.store_slug, o.data)
      )
  );
$$;

alter policy "quem participa vê o pedido" on public.orders
  using (
    customer_id = auth.uid()
    or exists (select 1 from public.stores s where s.slug = store_slug and s.owner_id = auth.uid())
    or public.is_dono()
    or public.courier_sees(store_slug, data)
  );

-- Mudar o pedido, agora com o código de entrega conferido pelo banco. Responde "ok", "mudou"
-- (o pedido mudou em outro aparelho: por exemplo, outro entregador pegou primeiro) ou
-- "codigo" (o código de entrega não confere).
create function public.save_order(
  p_number integer, p_patch jsonb, p_from text, p_actor text, p_code text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
  next_status text;
  why text := '';
begin
  if p_actor not in ('cliente', 'loja', 'entregador', 'dono') then
    raise exception 'não permitido';
  end if;
  if not public.can_see_order(p_number) then
    raise exception 'não permitido';
  end if;
  select status into current_status from public.orders where number = p_number for update;
  next_status := coalesce(p_patch ->> 'status', current_status);
  if next_status <> current_status and current_status <> p_from then
    return 'mudou';
  end if;
  if next_status = 'entregue' and next_status <> current_status
     and coalesce(p_patch ->> 'noCodeReason', '') = ''
     and coalesce(p_code, '') <> coalesce(
       (select code from public.order_codes where number = p_number), '') then
    return 'codigo';
  end if;
  update public.orders
    set data = data || (p_patch - 'deliveryCode' - 'otherCustomer' - 'number'),
        status = next_status,
        updated_at = now()
    where number = p_number;
  if next_status <> current_status then
    why := coalesce(case next_status
      when 'recusado' then p_patch ->> 'refusalReason'
      when 'cancelado' then p_patch ->> 'cancelReason'
      when 'entregue' then p_patch ->> 'noCodeReason'
    end, '');
    insert into public.order_events (number, status, actor, reason)
    values (p_number, next_status, p_actor, why);
  end if;
  return 'ok';
end;
$$;

-- "Excluir minha conta" do entregador: os vínculos, convites recusados e pedidos para entrar
-- saem; as lojas guardam o nome na lista e os pedidos (vira "Sem app").
create or replace function public.delete_my_account(area text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  digits text := public.my_courier_phone();
begin
  if me is null or area not in ('cliente', 'loja', 'entregador') then
    raise exception 'não permitido';
  end if;
  if area = 'cliente' then
    delete from public.addresses where user_id = me;
    delete from public.consents where user_id = me;
    delete from public.notices where user_id = me;
    delete from public.favorite_stores where user_id = me;
    update public.orders
      set data = data || '{"deletedAccount": true, "customer": {"name": "Cliente", "phone": ""}}'::jsonb,
          customer_id = null,
          updated_at = now()
      where customer_id = me;
  elsif area = 'entregador' then
    if digits is not null then
      delete from public.courier_links where phone_digits = digits;
      delete from public.courier_requests where phone_digits = digits;
    end if;
    delete from public.courier_profiles where user_id = me;
  end if;
  delete from public.user_roles where user_id = me and role = area;
  if not exists (select 1 from public.user_roles where user_id = me) then
    delete from auth.users where id = me;
  end if;
end;
$$;

-- As listas, os vínculos e os pagamentos de exemplo, feitos pelo app com a data de hoje.
create function public.seed_test_couriers(p_couriers jsonb)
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
  delete from public.store_couriers where true;
  delete from public.courier_links where true;
  delete from public.courier_requests where true;
  delete from public.courier_payments where true;
  insert into public.store_couriers (store_slug, phone_digits, name, phone, position)
  select store_slug, phone_digits, name, phone, position
  from jsonb_populate_recordset(null::public.store_couriers, p_couriers -> 'storeCouriers');
  insert into public.courier_links (store_slug, phone_digits, phone, state)
  select store_slug, phone_digits, phone, state
  from jsonb_populate_recordset(null::public.courier_links, p_couriers -> 'links');
  insert into public.courier_requests (store_slug, phone_digits, phone)
  select store_slug, phone_digits, phone
  from jsonb_populate_recordset(null::public.courier_requests, p_couriers -> 'requests');
  insert into public.courier_payments (store_slug, id, courier, phone_digits, orders, cents, way, day)
  select store_slug, id, courier, phone_digits, orders, cents, way, day
  from jsonb_populate_recordset(null::public.courier_payments, p_couriers -> 'payments');
end;
$$;

-- "Recarregar dados de teste": agora também os entregadores das lojas e os pagamentos.
create function public.reload_test_data(
  p_orders jsonb, p_notices jsonb, p_notices_email text, p_couriers jsonb
)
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
  perform public.seed_test_orders(p_orders, p_notices, p_notices_email);
  perform public.seed_test_couriers(p_couriers);
end;
$$;

-- Ao vivo: os aparelhos sabem na hora quando um convite, vínculo, pedido para entrar,
-- pagamento ou o "Disponível" muda.
alter publication supabase_realtime add table public.store_couriers, public.courier_links,
  public.courier_requests, public.courier_payments, public.courier_profiles;

revoke execute on function public.seed_test_couriers(jsonb) from public, anon, authenticated;
revoke execute on function public.save_order(integer, jsonb, text, text, text) from public, anon;
revoke execute on function public.reload_test_data(jsonb, jsonb, text, jsonb) from public, anon;
revoke execute on function public.my_courier_phone() from public;
revoke execute on function public.owns_store(text) from public;
revoke execute on function public.courier_sees(text, jsonb) from public;
grant execute on function public.save_order(integer, jsonb, text, text, text) to authenticated;
grant execute on function public.reload_test_data(jsonb, jsonb, text, jsonb) to authenticated;
grant execute on function public.my_courier_phone() to authenticated;
grant execute on function public.owns_store(text) to authenticated;
grant execute on function public.courier_sees(text, jsonb) to authenticated;
