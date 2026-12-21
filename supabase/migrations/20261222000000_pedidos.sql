-- Etapa 51 (B3): pedidos ao vivo, no banco de TESTE (projeto "zupt-teste", organização "zupt").
-- Plano: docs/plano-banco.md, Etapa 51. Só ganha tabelas; nada é apagado ou renomeado.
-- As travas por papel completas ficam para a Etapa 55 (S1) e o servidor conferindo preço e
-- código de entrega, para a Etapa 56 (S2).

-- Quem tem o papel de entregador. Até a Etapa 52, todo entregador vê os pedidos (os vínculos
-- com as lojas ainda ficam no aparelho).
create function public.is_courier()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles where user_id = auth.uid() and role = 'entregador'
  );
$$;

-- O número do pedido é dado pelo banco: dois pedidos ao mesmo tempo nunca têm o mesmo número.
-- Os pedidos de exemplo vão até 1042; o primeiro pedido novo é o 1043.
create sequence public.order_numbers start 1043;

-- O pedido inteiro como o app o mostra (itens com os preços do dia, opções e peso, endereço,
-- pagamento e troco, conta rachada, etapas, problema e avaliações), mais quem é o cliente.
create table public.orders (
  number integer primary key default nextval('public.order_numbers'),
  store_slug text not null references public.stores (slug) on delete cascade on update cascade,
  customer_id uuid references auth.users (id) on delete set null,
  status text not null check (status in (
    'aguardando', 'aceito', 'preparando', 'pronto', 'saiu', 'chegou', 'entregue', 'recusado',
    'cancelado'
  )),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter sequence public.order_numbers owned by public.orders.number;
create index orders_store_slug on public.orders (store_slug);
create index orders_customer_id on public.orders (customer_id);

-- O código de entrega, criado pelo banco e guardado à parte (na Etapa 56 ele fica escondido).
create table public.order_codes (
  number integer primary key references public.orders (number) on delete cascade,
  code text not null
);

-- Cada etapa do pedido: quem mudou, a data e a hora completas e o motivo.
create table public.order_events (
  id bigint generated always as identity primary key,
  number integer not null references public.orders (number) on delete cascade,
  status text not null,
  actor text not null check (actor in ('cliente', 'loja', 'entregador', 'dono')),
  reason text not null default '',
  by_user uuid default auth.uid() references auth.users (id) on delete set null,
  at timestamptz not null default now()
);
create index order_events_number on public.order_events (number);

-- A conversa entre o cliente e a loja.
create table public.order_messages (
  id text primary key,
  number integer not null references public.orders (number) on delete cascade,
  side text not null check (side in ('cliente', 'loja')),
  text text not null check (char_length(text) between 1 and 200),
  time text not null default '',
  sent_by uuid default auth.uid() references auth.users (id) on delete set null,
  sent_at timestamptz not null default now()
);
create index order_messages_number on public.order_messages (number);

-- Os avisos do cliente ("Seu pedido saiu…"), com lido ou não.
create table public.notices (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  data jsonb not null,
  read boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Quem pode ver o pedido: o cliente dele, a loja, o dono e, até a Etapa 52, os entregadores.
create function public.can_see_order(p_number integer)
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
        or public.is_courier()
      )
  );
$$;

alter table public.orders enable row level security;
alter table public.order_codes enable row level security;
alter table public.order_events enable row level security;
alter table public.order_messages enable row level security;
alter table public.notices enable row level security;

create policy "quem participa vê o pedido" on public.orders
  for select to authenticated
  using (
    customer_id = auth.uid()
    or exists (select 1 from public.stores s where s.slug = store_slug and s.owner_id = auth.uid())
    or public.is_dono()
    or public.is_courier()
  );
create policy "quem participa vê o código" on public.order_codes
  for select to authenticated using (public.can_see_order(number));
create policy "quem participa vê as etapas" on public.order_events
  for select to authenticated using (public.can_see_order(number));
create policy "quem participa vê a conversa" on public.order_messages
  for select to authenticated using (public.can_see_order(number));
create policy "quem participa escreve na conversa" on public.order_messages
  for insert to authenticated
  with check (public.can_see_order(number) and sent_by = auth.uid());
create policy "o cliente vê os seus avisos" on public.notices
  for select to authenticated using (user_id = auth.uid());
create policy "o cliente marca os seus avisos como lidos" on public.notices
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select on public.orders, public.order_codes, public.order_events to authenticated;
grant select, insert on public.order_messages to authenticated;
grant select, update on public.notices to authenticated;

-- Fazer o pedido, de uma vez só: o banco dá o número, a hora e o código de entrega. Se uma
-- parte falhar, nada é gravado.
create function public.place_order(p_order jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
  code text;
  now_br timestamp := now() at time zone 'America/Sao_Paulo';
  months text[] := array['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
    'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  v_slug text := p_order ->> 'storeSlug';
  saved jsonb;
begin
  if auth.uid() is null then
    raise exception 'entre na conta';
  end if;
  if not exists (select 1 from public.stores where slug = v_slug and status = 'aprovada') then
    raise exception 'loja não aprovada';
  end if;
  n := nextval('public.order_numbers');
  code := lpad(floor(random() * 10000)::integer::text, 4, '0');
  saved := (p_order - 'deliveryCode' - 'otherCustomer' - 'deletedAccount') || jsonb_build_object(
    'number', n::text,
    'status', 'aguardando',
    'day', to_char(now_br, 'YYYY-MM-DD'),
    'date', extract(day from now_br)::integer || ' de ' || months[extract(month from now_br)::integer],
    'times', jsonb_build_object('aguardando', to_char(now_br, 'HH24:MI'))
  );
  insert into public.orders (number, store_slug, customer_id, status, data)
  values (n, v_slug, auth.uid(), 'aguardando', saved);
  insert into public.order_codes (number, code) values (n, code);
  insert into public.order_events (number, status, actor) values (n, 'aguardando', 'cliente');
  return jsonb_build_object('order', saved, 'code', code);
end;
$$;

-- Mudar o pedido (etapa, chamado, avaliação, problema, resposta). Só as partes que mudaram
-- são gravadas. Uma etapa nova só vale se o pedido ainda estava na etapa que o aparelho viu:
-- se ele mudou em outro aparelho, nada é gravado e o aparelho lê o pedido de novo.
create function public.save_order(
  p_number integer, p_patch jsonb, p_from text, p_actor text
)
returns boolean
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
    return false;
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
  return true;
end;
$$;

-- Os avisos de um pedido vão para o cliente dele.
create function public.add_notices(p_number integer, p_notices jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  customer uuid;
begin
  if not public.can_see_order(p_number) then
    raise exception 'não permitido';
  end if;
  select customer_id into customer from public.orders where number = p_number;
  if customer is null then
    return;
  end if;
  insert into public.notices (user_id, id, data, read)
  select customer, item ->> 'id', item, false from jsonb_array_elements(p_notices) as item
  on conflict (user_id, id) do update
    set data = excluded.data, read = false, created_at = now();
end;
$$;

-- Os pedidos, as conversas e os avisos de exemplo, feitos pelo app com a data de hoje.
-- Cada pedido: {"order": {...}, "code": "1234", "customer_email": "marina@exemplo.com" ou null}.
create function public.seed_test_orders(p_orders jsonb, p_notices jsonb, p_notices_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  one jsonb;
  step record;
  n integer;
  v_day text;
  customer uuid;
begin
  if coalesce((select value from public.app_settings where key = 'banco_de_teste'), 'false'::jsonb)
    <> 'true'::jsonb then
    raise exception 'só no banco de teste';
  end if;
  delete from public.notices where true;
  delete from public.orders where true;
  for one in select jsonb_array_elements(p_orders) loop
    n := (one -> 'order' ->> 'number')::integer;
    v_day := one -> 'order' ->> 'day';
    customer := (select id from auth.users where lower(email) = lower(one ->> 'customer_email'));
    insert into public.orders (number, store_slug, customer_id, status, data, created_at)
    values (
      n, one -> 'order' ->> 'storeSlug', customer, one -> 'order' ->> 'status',
      (one -> 'order') - 'deliveryCode' - 'otherCustomer',
      (v_day || ' ' || coalesce(one -> 'order' -> 'times' ->> 'aguardando', '12:00'))::timestamp
        at time zone 'America/Sao_Paulo'
    );
    insert into public.order_codes (number, code) values (n, one ->> 'code');
    for step in select key, value from jsonb_each_text(one -> 'order' -> 'times') loop
      insert into public.order_events (number, status, actor, by_user, at)
      values (
        n, step.key,
        case when step.key in ('aguardando') then 'cliente' else 'loja' end,
        null,
        (v_day || ' ' || step.value)::timestamp at time zone 'America/Sao_Paulo'
      );
    end loop;
  end loop;
  customer := (select id from auth.users where lower(email) = lower(p_notices_email));
  if customer is not null then
    insert into public.notices (user_id, id, data, read)
    select customer, item ->> 'id', item, not coalesce((item ->> 'unread')::boolean, false)
    from jsonb_array_elements(p_notices) as item;
  end if;
  perform setval('public.order_numbers',
    greatest(coalesce((select max(number) from public.orders), 0), 1042));
end;
$$;

-- "Recarregar dados de teste" (Painel da Zupt): contas, lojas e cardápios, e agora os pedidos,
-- as conversas e os avisos de exemplo de hoje.
create function public.reload_test_data(p_orders jsonb, p_notices jsonb, p_notices_email text)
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
end;
$$;

-- "Excluir minha conta" do cliente: os pedidos ficam com a loja e a Zupt como "Cliente", sem o
-- celular (Etapa 14), e os avisos saem.
create or replace function public.delete_my_account(area text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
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
    delete from public.courier_profiles where user_id = me;
  end if;
  delete from public.user_roles where user_id = me and role = area;
  if not exists (select 1 from public.user_roles where user_id = me) then
    delete from auth.users where id = me;
  end if;
end;
$$;

-- A foto do problema relatado vai para o Supabase, na pasta "problemas".
create policy "o cliente envia a foto do problema" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = 'problemas');

-- O pedido chega na hora: o banco avisa os aparelhos quando um pedido, uma mensagem ou um
-- aviso muda.
alter publication supabase_realtime add table public.orders, public.order_messages, public.notices;

revoke execute on function public.seed_test_orders(jsonb, jsonb, text) from public, anon, authenticated;
revoke execute on function public.place_order(jsonb) from public, anon;
revoke execute on function public.save_order(integer, jsonb, text, text) from public, anon;
revoke execute on function public.add_notices(integer, jsonb) from public, anon;
revoke execute on function public.reload_test_data(jsonb, jsonb, text) from public, anon;
revoke execute on function public.can_see_order(integer) from public;
revoke execute on function public.is_courier() from public;
grant execute on function public.place_order(jsonb) to authenticated;
grant execute on function public.save_order(integer, jsonb, text, text) to authenticated;
grant execute on function public.add_notices(integer, jsonb) to authenticated;
grant execute on function public.reload_test_data(jsonb, jsonb, text) to authenticated;
grant execute on function public.can_see_order(integer) to authenticated;
grant execute on function public.is_courier() to authenticated;
