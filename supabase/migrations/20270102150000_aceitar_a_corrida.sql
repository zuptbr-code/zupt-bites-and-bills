-- Etapa 117 do plano do "Aceitar" e "Recusar" no aviso do entregador (docs/plano-aceitar-recusar.md,
-- caminho B; o dono aprovou em 02/01/2027: "Pode fazer o caminho B, aceitar a corrida"). Primeiro
-- no banco de teste ("zupt-teste"); no de verdade ("zupt") só com a permissão do dono, pedida no
-- chat na hora. Nenhuma tabela muda e nenhum dado muda: o pedido guarda as duas coisas novas
-- dentro dos dados que ele já tem.
--
-- - "accepted": o entregador que aceitou a corrida (nome, celular e hora). Com o pedido pronto,
--   quem foi chamado aceita; quem aceita primeiro fica com a corrida, e ela some para os outros.
--   "Peguei o pedido" continua igual, e a corrida que outro aceitou não pode ser pega.
-- - "declined": quem avisou "Não posso agora" (nome, celular e hora), para a loja ver e chamar
--   outro. Pelo app ou pelo botão "Recusar" do aviso, sem abrir o app (a função de avisos chama
--   decline_by_push, que só ela pode usar).
-- - Quando a loja chama de novo (os mesmos ou outros), os dois começam vazios.
-- O nome e o celular vêm da conta do entregador; a hora, do servidor.

-- A lista sem este entregador (o celular só com os números).
create or replace function private.without_courier(p_list jsonb, p_phone text)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_agg(item), '[]'::jsonb)
  from jsonb_array_elements(case when jsonb_typeof(p_list) = 'array' then p_list else '[]'::jsonb end) as item
  where private.digits(item ->> 'phone') <> p_phone
$$;

-- A corrida que outro entregador aceitou some para os outros, como o pedido que outro pegou.
create or replace function private.courier_sees_order(p_slug text, p_status text, p_data jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  -- Etapa 117: outro entregador já aceitou a corrida.
  if private.digits(p_data -> 'accepted' ->> 'phone') not in ('', mine) then
    return false;
  end if;
  return p_status in ('pronto', 'cancelado')
    and (called = '"todos"'::jsonb
         or regexp_replace(coalesce(called ->> 'phone', ''), '\D', '', 'g') = mine)
    and exists (select 1 from public.store_couriers
                where store_slug = p_slug and phone_digits = mine)
    and exists (select 1 from public.courier_links
                where store_slug = p_slug and phone_digits = mine and state = 'vinculado');
end;
$function$;

-- A função que grava o pedido, com o aceitar a corrida e o "Não posso agora" (marcados "Etapa 117").
create or replace function private.save_order(p_number integer, p_patch jsonb, p_from text, p_actor text, p_code text, p_notices jsonb DEFAULT '[]'::jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  me_name text;
  me_phone text;
  me_available boolean;
  accepted_phone text;
begin
  if p_actor not in ('cliente', 'loja', 'entregador', 'dono') then
    raise exception 'não permitido';
  end if;
  mine := private.my_courier_phone();
  if not private.can_see_order(p_number) then
    -- "Quem pegar primeiro leva" (Etapa 55): o pedido já é de outro entregador.
    if p_actor = 'entregador' and mine is not null and exists (
      select 1 from public.orders x
      where x.number = p_number
        and (x.status <> p_from
             -- Etapa 117: outro entregador já aceitou a corrida.
             or private.digits(x.data -> 'accepted' ->> 'phone') not in ('', mine))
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
                           'cancelReason', 'noCodeReason', 'called', 'courierCents', 'ratings',
                           'accepted', 'declined']
    when 'entregador' then array['status', 'times', 'courier', 'picked', 'courierCents', 'ratings',
                                 'accepted', 'declined']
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
    -- Etapa 117: a corrida que outro entregador aceitou fica com ele.
    if p_actor = 'entregador' and next_status = 'saiu'
       and private.digits(o.data -> 'accepted' ->> 'phone') not in ('', mine) then
      return 'mudou';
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
        -- Etapa 57: 5 códigos errados no mesmo pedido param as tentativas por 15 minutos.
        delete from private.code_tries
          where number = p_number and first_at < now() - interval '15 minutes';
        if coalesce((select wrong from private.code_tries where number = p_number), 0) >= 5 then
          return 'tentativas';
        end if;
        if coalesce(p_code, '') <> coalesce(
             (select code from public.order_codes where number = p_number), '') then
          insert into private.code_tries (number, wrong) values (p_number, 1)
          on conflict (number) do update set wrong = private.code_tries.wrong + 1;
          return 'codigo';
        end if;
        delete from private.code_tries where number = p_number;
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
    -- Etapa 117: quem aceitou e quem não pode só mudam sem mudar de etapa (abaixo); ao ficar
    -- pronto, ninguém aceitou e ninguém recusou ainda.
    patch := patch - 'accepted' - 'declined';
    if next_status = 'pronto' then
      patch := patch || '{"accepted": null, "declined": null}'::jsonb;
    end if;
  else
    -- Sem mudar de etapa: só "Chamar de novo" com o pedido pronto, as avaliações e o relato.
    patch := patch - 'status' - 'times' - 'arrival' - 'courier' - 'picked' - 'courierCents'
                   - 'refusalReason' - 'cancelReason' - 'noCodeReason';
    if (patch ? 'called') and o.status <> 'pronto' then
      raise exception 'não permitido';
    end if;
    -- Etapa 117: aceitar a corrida e "Não posso agora".
    if (patch ? 'accepted') or (patch ? 'declined') then
      if p_actor = 'loja' then
        -- A loja só limpa os dois, quando chama de novo.
        if o.status <> 'pronto'
           or coalesce(jsonb_typeof(patch -> 'accepted'), 'null') <> 'null'
           or coalesce(jsonb_typeof(patch -> 'declined'), 'null') <> 'null' then
          raise exception 'não permitido';
        end if;
      else
        if (patch ? 'accepted') and (patch ? 'declined') then
          raise exception 'não permitido';
        end if;
        -- O pedido já mudou de etapa (pegaram, a loja cancelou): o app mostra o que houve.
        if o.status <> 'pronto' then
          return 'mudou';
        end if;
        -- Só quem foi chamado, numa entrega (a retirada não chama entregador).
        if coalesce(o.data ->> 'pickup', '') = 'true'
           or not (o.data -> 'called' = '"todos"'::jsonb
                   or private.digits(o.data -> 'called' ->> 'phone') = mine) then
          raise exception 'não permitido';
        end if;
        -- O nome e o celular vêm da conta do entregador, não do celular; a hora, do servidor.
        select c.name, c.phone, coalesce(c.available, false)
          into me_name, me_phone, me_available
          from public.courier_profiles c where c.user_id = auth.uid();
        accepted_phone := private.digits(o.data -> 'accepted' ->> 'phone');
        if patch ? 'accepted' then
          if jsonb_typeof(patch -> 'accepted') <> 'object' or not me_available then
            raise exception 'não permitido';
          end if;
          if accepted_phone not in ('', mine) then
            return 'mudou';
          end if;
          if accepted_phone = mine then
            -- Já era dele: fica a hora em que aceitou.
            patch := patch - 'accepted';
          else
            patch := patch || jsonb_build_object(
              'accepted', jsonb_build_object('name', me_name, 'phone', me_phone,
                                             'at', to_char(now_br, 'HH24:MI')),
              'declined', private.without_courier(o.data -> 'declined', mine));
          end if;
        else
          if accepted_phone = mine then
            raise exception 'não permitido';
          end if;
          if accepted_phone <> '' then
            return 'mudou';
          end if;
          patch := patch || jsonb_build_object(
            'declined', private.without_courier(o.data -> 'declined', mine)
              || jsonb_build_array(jsonb_build_object('name', me_name, 'phone', me_phone,
                                                      'at', to_char(now_br, 'HH24:MI'))));
        end if;
      end if;
    end if;
    -- Etapa 117: chamar de novo (os mesmos ou outros) começa de novo: ninguém aceitou e ninguém
    -- recusou.
    if patch ? 'called' then
      patch := patch || '{"accepted": null, "declined": null}'::jsonb;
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
          or ((o.data -> 'problem') - 'answer') <> ((patch -> 'problem') - 'answer')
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
$function$;

-- "Recusar" no aviso, sem abrir o app: só a função de avisos chama, depois de conferir a senha do
-- aviso (só vale para aquele pedido e aquele entregador, por uma hora). Devolve "ok", ou o motivo de não
-- mudar nada.
create or replace function public.decline_by_push(p_number integer, p_user uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders%rowtype;
  me_name text;
  me_phone text;
  mine text;
  accepted_phone text;
  now_br timestamp := now() at time zone 'America/Sao_Paulo';
begin
  select c.name, c.phone into me_name, me_phone
    from public.courier_profiles c where c.user_id = p_user;
  mine := private.digits(me_phone);
  if mine = '' then
    return 'entregador';
  end if;
  select * into o from public.orders where number = p_number for update;
  if not found or o.status <> 'pronto' or coalesce(o.data ->> 'pickup', '') = 'true' then
    return 'mudou';
  end if;
  if not ((o.data -> 'called' = '"todos"'::jsonb
           or private.digits(o.data -> 'called' ->> 'phone') = mine)
          and exists (select 1 from public.store_couriers
                      where store_slug = o.store_slug and phone_digits = mine)
          and exists (select 1 from public.courier_links
                      where store_slug = o.store_slug and phone_digits = mine
                        and state = 'vinculado')) then
    return 'chamado';
  end if;
  accepted_phone := private.digits(o.data -> 'accepted' ->> 'phone');
  if accepted_phone = mine then
    return 'aceito';
  end if;
  if accepted_phone <> '' then
    return 'mudou';
  end if;
  update public.orders
    set data = data || jsonb_build_object(
          'declined', private.without_courier(o.data -> 'declined', mine)
            || jsonb_build_array(jsonb_build_object('name', me_name, 'phone', me_phone,
                                                    'at', to_char(now_br, 'HH24:MI')))),
        updated_at = now()
    where number = p_number;
  return 'ok';
end;
$$;
revoke all on function public.decline_by_push(integer, uuid) from public, anon, authenticated;
grant execute on function public.decline_by_push(integer, uuid) to service_role;
