-- Etapa 56 (S2, plano do banco): o servidor confere.
--
-- 1. A hora do servidor: o app pergunta a hora ao banco (server_now) e conta os prazos por ela.
-- 2. O pedido é feito pelo servidor: a Edge Function "pedido" refaz o preço com as regras do app
--    e só ela grava o pedido (place_checked_order). O app não grava mais o pedido direto.
-- 3. O código de entrega fica só com o cliente do pedido (e o dono).
-- 4. save_order confere quem muda cada etapa, o que cada um pode mudar, as avaliações (uma por
--    pedido, até 7 dias) e a hora de cada etapa (a do servidor). Os avisos de cada etapa vão
--    junto e só entram se a mudança entrou.
-- 5. add_notices só aceita o aviso de mensagem da loja e a resposta da Zupt.
-- 6. Os pagamentos aos entregadores: o valor é o das entregas dele naquela loja, sem pagar a
--    mesma entrega duas vezes; desfazer só marca a hora em que foi desfeito.

-- 1. A hora do servidor --------------------------------------------------------------------
create or replace function public.server_now()
returns timestamptz
language sql
stable
set search_path = ''
as $$ select now() $$;
revoke all on function public.server_now() from public;
grant execute on function public.server_now() to anon, authenticated, service_role;

-- 2. O pedido feito pelo servidor -----------------------------------------------------------
create or replace function public.place_checked_order(p_customer uuid, p_order jsonb)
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
  if p_customer is null or not exists (select 1 from auth.users where id = p_customer) then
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
    'times', jsonb_build_object('aguardando', to_char(now_br, 'HH24:MI')),
    'arrival', null,
    'courier', null,
    'refusalReason', null,
    'rating', null,
    'problem', null
  );
  insert into public.orders (number, store_slug, customer_id, status, data)
  values (n, v_slug, p_customer, 'aguardando', saved);
  insert into public.order_codes (number, code) values (n, code);
  insert into public.order_events (number, status, actor, by_user)
  values (n, 'aguardando', 'cliente', p_customer);
  return jsonb_build_object('order', saved, 'code', code);
end;
$$;
revoke all on function public.place_checked_order(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.place_checked_order(uuid, jsonb) to service_role;

drop function if exists public.place_order(jsonb);

-- 3. O código de entrega, só para o cliente do pedido e o dono -----------------------------
drop policy if exists "quem participa vê o código" on public.order_codes;
create policy "só o cliente do pedido e a Zupt veem o código" on public.order_codes
  for select to authenticated
  using (
    exists (select 1 from public.orders o
            where o.number = order_codes.number and o.customer_id = (select auth.uid()))
    or private.is_dono()
  );

-- 4. save_order confere --------------------------------------------------------------------
-- As únicas mudanças de etapa (as mesmas de src/lib/orders.ts, "moves"; um teste confere).
create or replace function private.order_move_ok(p_from text, p_to text, p_actor text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select (p_from, p_to, p_actor) in (
    -- moves:início
    ('aguardando', 'aceito', 'loja'),
    ('aguardando', 'recusado', 'loja'),
    ('aguardando', 'cancelado', 'cliente'),
    ('aceito', 'preparando', 'loja'),
    ('preparando', 'pronto', 'loja'),
    ('pronto', 'saiu', 'loja'),
    ('pronto', 'saiu', 'entregador'),
    ('saiu', 'chegou', 'loja'),
    ('saiu', 'chegou', 'entregador'),
    ('chegou', 'entregue', 'loja'),
    ('chegou', 'entregue', 'entregador'),
    ('aceito', 'cancelado', 'loja'),
    ('preparando', 'cancelado', 'loja'),
    ('pronto', 'cancelado', 'loja'),
    ('saiu', 'cancelado', 'loja'),
    ('chegou', 'cancelado', 'loja')
    -- moves:fim
  )
$$;

-- Só os números do celular.
create or replace function private.digits(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$ select regexp_replace(coalesce(p_text, ''), '\D', '', 'g') $$;

-- Uma avaliação nova está certa: de 1 a 5 estrelas, os botões em lista e o comentário só do
-- cliente para a loja (até 300 letras). O dia é o do servidor.
create or replace function private.new_rating(p_kind text, p_rating jsonb, p_today text)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
begin
  if jsonb_typeof(p_rating) <> 'object'
     or jsonb_typeof(p_rating -> 'stars') <> 'number'
     or (p_rating ->> 'stars')::numeric not in (1, 2, 3, 4, 5)
     or jsonb_typeof(coalesce(p_rating -> 'tags', '[]')) <> 'array'
     or p_rating ? 'removed'
     or (p_kind <> 'cliente-loja' and coalesce(p_rating ->> 'comment', '') <> '')
     or length(coalesce(p_rating ->> 'comment', '')) > 300 then
    raise exception 'não permitido';
  end if;
  return p_rating || jsonb_build_object('day', p_today);
end;
$$;

drop function if exists public.save_order(integer, jsonb, text, text, text);

create function public.save_order(
  p_number integer, p_patch jsonb, p_from text, p_actor text, p_code text,
  p_notices jsonb default '[]'
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders%rowtype;
  mine text;
  next_status text;
  moving boolean;
  why text := '';
  now_br timestamp := now() at time zone 'America/Sao_Paulo';
  today text := to_char(now_br, 'YYYY-MM-DD');
  allowed text[];
  k text;
  patch jsonb := coalesce(p_patch, '{}') - 'deliveryCode' - 'otherCustomer' - 'number';
  old_ratings jsonb;
  new_ratings jsonb;
  old_r jsonb;
  new_r jsonb;
  kinds text[];
  stars_kinds text[];
  minutes integer;
begin
  if p_actor not in ('cliente', 'loja', 'entregador', 'dono') then
    raise exception 'não permitido';
  end if;
  mine := private.my_courier_phone();
  if not private.can_see_order(p_number) then
    -- "Quem pegar primeiro leva" (Etapa 55): o pedido já é de outro entregador.
    if p_actor = 'entregador' and mine is not null and exists (
      select 1 from public.orders x
      where x.number = p_number and x.status <> p_from
        and exists (select 1 from public.store_couriers
                    where store_slug = x.store_slug and phone_digits = mine)
        and exists (select 1 from public.courier_links
                    where store_slug = x.store_slug and phone_digits = mine
                      and state = 'vinculado')
    ) then
      return 'mudou';
    end if;
    raise exception 'não permitido';
  end if;

  select * into o from public.orders where number = p_number for update;

  -- Quem fala por cada lado é quem cuida dele no pedido.
  if (p_actor = 'cliente' and o.customer_id is distinct from auth.uid())
     or (p_actor = 'loja' and not private.owns_store(o.store_slug))
     or (p_actor = 'dono' and not private.is_dono())
     or (p_actor = 'entregador' and mine is null) then
    raise exception 'não permitido';
  end if;

  -- O que cada um pode mudar no pedido.
  allowed := case p_actor
    when 'cliente' then array['status', 'times', 'problem', 'rating', 'ratings']
    when 'loja' then array['status', 'times', 'arrival', 'courier', 'refusalReason',
                           'cancelReason', 'noCodeReason', 'called', 'courierCents', 'ratings']
    when 'entregador' then array['status', 'times', 'courier', 'picked', 'courierCents', 'ratings']
    else array['rating', 'ratings', 'problem']
  end;
  for k in select jsonb_object_keys(patch) loop
    if not k = any(allowed) then
      raise exception 'não permitido';
    end if;
  end loop;

  next_status := coalesce(patch ->> 'status', o.status);
  moving := next_status <> o.status;
  if (patch ? 'status') and moving and o.status <> p_from then
    return 'mudou';
  end if;

  if moving then
    if not private.order_move_ok(o.status, next_status, p_actor) then
      raise exception 'não permitido';
    end if;
    if next_status = 'recusado' and btrim(coalesce(patch ->> 'refusalReason', '')) = '' then
      raise exception 'não permitido';
    end if;
    if next_status = 'cancelado' and p_actor = 'loja'
       and btrim(coalesce(patch ->> 'cancelReason', '')) = '' then
      raise exception 'não permitido';
    end if;
    if next_status = 'saiu' then
      if jsonb_typeof(patch -> 'courier') <> 'object' then
        raise exception 'não permitido';
      end if;
      -- O entregador só sai com o pedido no nome dele.
      if p_actor = 'entregador' and private.digits(patch -> 'courier' ->> 'phone') <> mine then
        raise exception 'não permitido';
      end if;
      -- O valor da entrega para o entregador (Etapa 29) é o do banco, não o do celular.
      patch := patch - 'picked' || jsonb_build_object('courierCents', (
        select case when coalesce((o.data ->> 'deliveryCents')::integer, 0) > 0
                    then (o.data ->> 'deliveryCents')::integer
                    else coalesce(s.courier_cents, 0) end
        from public.stores s where s.slug = o.store_slug));
      if p_actor = 'entregador' then
        patch := patch || jsonb_build_object('picked', true);
      end if;
    end if;
    -- Chegou e Entregue pelo entregador: só o entregador que está com o pedido.
    if p_actor = 'entregador' and next_status in ('chegou', 'entregue')
       and private.digits(o.data -> 'courier' ->> 'phone') <> mine then
      raise exception 'não permitido';
    end if;
    if next_status = 'entregue' then
      if p_actor = 'entregador' or btrim(coalesce(patch ->> 'noCodeReason', '')) = '' then
        patch := patch - 'noCodeReason';
        if coalesce(p_code, '') <> coalesce(
             (select code from public.order_codes where number = p_number), '') then
          return 'codigo';
        end if;
      end if;
    end if;
    -- A hora de cada etapa é a do servidor.
    patch := patch || jsonb_build_object(
      'times', coalesce(o.data -> 'times', '{}') || jsonb_build_object(next_status, to_char(now_br, 'HH24:MI'))
    );
    if next_status = 'aceito' then
      select s.minutes into minutes from public.stores s where s.slug = o.store_slug;
      patch := patch || jsonb_build_object(
        'arrival', to_char(now_br + make_interval(mins => coalesce(minutes, 0)), 'HH24:MI'));
    else
      patch := patch - 'arrival';
    end if;
    if next_status <> 'saiu' then
      patch := patch - 'courier' - 'picked' - 'courierCents';
    end if;
    if next_status <> 'recusado' then patch := patch - 'refusalReason'; end if;
    if next_status <> 'cancelado' then patch := patch - 'cancelReason'; end if;
    if next_status <> 'pronto' then patch := patch - 'called'; end if;
  else
    -- Sem mudar de etapa: só "Chamar de novo" com o pedido pronto, as avaliações e o relato.
    patch := patch - 'status' - 'times' - 'arrival' - 'courier' - 'picked' - 'courierCents'
                   - 'refusalReason' - 'cancelReason' - 'noCodeReason';
    if (patch ? 'called') and o.status <> 'pronto' then
      raise exception 'não permitido';
    end if;
  end if;

  -- As avaliações: uma de cada tipo por pedido, até 7 dias depois do dia do pedido.
  if (patch ? 'rating') or (patch ? 'ratings') then
    old_ratings := coalesce(o.data -> 'ratings', '{}') || coalesce(
      (select jsonb_object_agg(kind, rating) from public.order_hidden_ratings
       where number = p_number), '{}');
    new_ratings := case when patch ? 'ratings'
                        then coalesce(patch -> 'ratings', '{}') else old_ratings end;
    if jsonb_typeof(new_ratings) <> 'object' then
      raise exception 'não permitido';
    end if;
    -- O app de quem não vê a avaliação escondida manda as avaliações sem ela: ela fica.
    if not (new_ratings ? 'entregador-loja') and (old_ratings ? 'entregador-loja')
       and p_actor not in ('dono', 'entregador') then
      new_ratings := new_ratings || jsonb_build_object('entregador-loja', old_ratings -> 'entregador-loja');
    end if;
    kinds := array['cliente-loja', 'cliente-entregador', 'loja-entregador', 'entregador-loja'];
    stars_kinds := case p_actor
      when 'cliente' then array['cliente-loja', 'cliente-entregador']
      when 'loja' then array['loja-entregador']
      when 'entregador' then array['entregador-loja']
      else array[]::text[]
    end;
    foreach k in array kinds loop
      if k = 'cliente-loja' then
        old_r := o.data -> 'rating';
        new_r := case when patch ? 'rating' then patch -> 'rating' else old_r end;
      else
        old_r := old_ratings -> k;
        new_r := new_ratings -> k;
      end if;
      if jsonb_typeof(old_r) = 'null' then old_r := null; end if;
      if jsonb_typeof(new_r) = 'null' then new_r := null; end if;
      continue when old_r is not distinct from new_r;
      if p_actor = 'dono' then
        -- Tirar avaliação e Devolver: só o motivo muda.
        if old_r is null or new_r is null or (old_r - 'removed') <> (new_r - 'removed') then
          raise exception 'não permitido';
        end if;
      else
        if old_r is not null or new_r is null or not k = any(stars_kinds)
           or o.status <> 'entregue'
           or (o.data ->> 'day') is null
           or today > to_char((o.data ->> 'day')::date + 7, 'YYYY-MM-DD')
           or (k <> 'cliente-loja' and jsonb_typeof(o.data -> 'courier') <> 'object') then
          raise exception 'não permitido';
        end if;
        new_r := private.new_rating(k, new_r, today);
      end if;
      if k = 'cliente-loja' then
        patch := patch || jsonb_build_object('rating', new_r);
      else
        new_ratings := new_ratings || jsonb_build_object(k, new_r);
      end if;
    end loop;
    if patch ? 'ratings' then
      patch := patch || jsonb_build_object('ratings', new_ratings);
    end if;
  end if;

  -- O relato do problema: o cliente manda (a foto na pasta do pedido); a Zupt só responde.
  if patch ? 'problem' then
    if p_actor = 'cliente' then
      if jsonb_typeof(patch -> 'problem') <> 'object'
         or btrim(coalesce(patch -> 'problem' ->> 'reason', '')) = ''
         or jsonb_typeof(patch -> 'problem' -> 'answer') not in ('null')
         or (coalesce(patch -> 'problem' ->> 'photo', '') <> ''
             and coalesce(patch -> 'problem' ->> 'photo', '') not like 'problemas:' || p_number || '/%') then
        raise exception 'não permitido';
      end if;
    elsif jsonb_typeof(o.data -> 'problem') <> 'object'
          or jsonb_typeof(patch -> 'problem') <> 'object'
          or (o.data -> 'problem' - 'answer') <> (patch -> 'problem' - 'answer')
          or btrim(coalesce(patch -> 'problem' ->> 'answer', '')) = '' then
      raise exception 'não permitido';
    end if;
  end if;

  update public.orders
    set data = data || patch,
        status = next_status,
        updated_at = now()
    where number = p_number;
  if moving then
    why := coalesce(case next_status
      when 'recusado' then patch ->> 'refusalReason'
      when 'cancelado' then patch ->> 'cancelReason'
      when 'entregue' then patch ->> 'noCodeReason'
    end, '');
    insert into public.order_events (number, status, actor, reason, by_user)
    values (p_number, next_status, p_actor, why, auth.uid());
    -- Os avisos desta etapa para o cliente.
    if o.customer_id is not null and jsonb_typeof(p_notices) = 'array' then
      insert into public.notices (user_id, id, data, read)
      select o.customer_id, item ->> 'id', item || jsonb_build_object('orderNumber', p_number::text), false
      from jsonb_array_elements(p_notices) as item
      where item ->> 'id' in (p_number || '-' || next_status,
                              case when next_status = 'entregue' then p_number || '-avaliar' end)
      on conflict (user_id, id) do update
        set data = excluded.data, read = false, created_at = now();
    end if;
  end if;
  return 'ok';
end;
$$;
revoke all on function public.save_order(integer, jsonb, text, text, text, jsonb) from public, anon;
grant execute on function public.save_order(integer, jsonb, text, text, text, jsonb)
  to authenticated, service_role;

-- 5. Os outros avisos: a mensagem da loja e a resposta da Zupt ------------------------------
create or replace function public.add_notices(p_number integer, p_notices jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders%rowtype;
  item jsonb;
  v_id text;
begin
  select * into o from public.orders where number = p_number;
  if not found or not private.can_see_order(p_number) then
    raise exception 'não permitido';
  end if;
  if o.customer_id is null then
    return;
  end if;
  for item in select * from jsonb_array_elements(coalesce(p_notices, '[]')) loop
    v_id := item ->> 'id';
    if v_id like p_number || '-mensagem-%' then
      if not private.owns_store(o.store_slug) or not exists (
        select 1 from public.order_messages
        where number = p_number and side = 'loja'
          and id = substr(v_id, length(p_number || '-mensagem-') + 1)
      ) then
        raise exception 'não permitido';
      end if;
    elsif v_id = p_number || '-resposta' then
      if not private.is_dono()
         or btrim(coalesce(o.data -> 'problem' ->> 'answer', '')) = '' then
        raise exception 'não permitido';
      end if;
    else
      raise exception 'não permitido';
    end if;
    insert into public.notices (user_id, id, data, read)
    values (o.customer_id, v_id, item || jsonb_build_object('orderNumber', p_number::text), false)
    on conflict (user_id, id) do update
      set data = excluded.data, read = false, created_at = now();
  end loop;
end;
$$;

-- 6. Os pagamentos aos entregadores --------------------------------------------------------
create or replace function private.guard_courier_payment()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  due integer;
  found_orders integer;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    if new is not distinct from old then
      return new;
    end if;
    -- Desfazer: só a hora em que foi desfeito e a troca do nome, nada mais.
    if old.undone_at is not null or new.undone_at is null
       or new.id not like old.id || '~%'
       or new.store_slug <> old.store_slug or new.phone_digits <> old.phone_digits
       or new.orders <> old.orders or new.cents <> old.cents or new.way <> old.way
       or new.day <> old.day or new.courier <> old.courier then
      raise exception 'não permitido';
    end if;
    new.undone_at := now();
    return new;
  end if;
  -- O mesmo pagamento mandado de novo (gravar ou atualizar) passa sem mudar nada.
  if exists (select 1 from public.courier_payments p
             where p.store_slug = new.store_slug and p.id = new.id) then
    return new;
  end if;
  if new.undone_at is not null or coalesce(array_length(new.orders, 1), 0) = 0
     or new.way not in ('pix', 'dinheiro')
     or private.digits(new.courier ->> 'phone') <> new.phone_digits then
    raise exception 'não permitido';
  end if;
  select count(*), coalesce(sum(case
           when jsonb_typeof(x.data -> 'courierCents') = 'number'
             then (x.data ->> 'courierCents')::integer
           when coalesce((x.data ->> 'deliveryCents')::integer, 0) > 0
             then (x.data ->> 'deliveryCents')::integer
           else s.courier_cents end), 0)
    into found_orders, due
    from public.orders x
    join public.stores s on s.slug = x.store_slug
    where x.number::text = any(new.orders)
      and x.store_slug = new.store_slug
      and x.status = 'entregue'
      and private.digits(x.data -> 'courier' ->> 'phone') = new.phone_digits
      and not exists (select 1 from public.courier_payments p
                      where p.store_slug = new.store_slug and p.undone_at is null
                        and x.number::text = any(p.orders));
  if found_orders <> array_length(new.orders, 1)
     or found_orders <> (select count(distinct v) from unnest(new.orders) v)
     or due <> new.cents then
    raise exception 'não permitido';
  end if;
  new.day := to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM-DD');
  return new;
end;
$$;
drop trigger if exists guard_courier_payment on public.courier_payments;
create trigger guard_courier_payment
  before insert or update on public.courier_payments
  for each row execute function private.guard_courier_payment();
