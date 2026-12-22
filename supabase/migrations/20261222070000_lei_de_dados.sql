-- Etapa 58 (S4): lei de dados (LGPD), no banco de TESTE.
--
-- 1. O que o entregador vê do cliente (seção 15, Etapa 28): antes de pegar, só o bairro; depois
--    de pegar e até entregar, o nome, o celular e o endereço completo; depois de entregue, só a
--    loja, o dia, o bairro e o valor. Até aqui o banco mandava tudo para o entregador que via o
--    pedido. Agora o nome, o celular e o endereço do cliente ficam numa tabela à parte
--    (order_contacts), que o entregador só lê durante a entrega. No pedido fica só o bairro e a
--    cidade. Quem grava o pedido não muda: uma trava tira esses dados do pedido e guarda à parte.
-- 2. A conversa e o que cada lado leu: só o cliente, a loja e a Zupt (o entregador não vê).
-- 3. Excluir a conta guardando só o que a lei manda: os pedidos ficam com a loja sem o nome, o
--    celular e o endereço (só o bairro e a cidade); somem também os códigos do celular e os
--    avisos no celular da pessoa.
-- 4. Os aceites com data: o aceite dos Termos de uso e da Política de privacidade ao criar a
--    conta (cliente, loja e entregador), com a versão do texto e a data.

-- 1. Os dados do cliente no pedido, à parte.
create table public.order_contacts (
  number integer primary key references public.orders (number) on delete cascade,
  customer jsonb,
  address text,
  place jsonb,
  updated_at timestamptz not null default now()
);
alter table public.order_contacts enable row level security;
revoke all on public.order_contacts from anon, authenticated;
grant select on public.order_contacts to authenticated;
grant select on public.order_contacts to service_role;

-- Quem vê o nome, o celular e o endereço do cliente: o próprio cliente, a loja do pedido, a Zupt
-- e o entregador do pedido só enquanto o pedido está com ele (Saiu para entrega ou Chegou).
create function private.can_see_contact(p_number integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    where o.number = p_number
      and (o.customer_id = auth.uid()
           or private.owns_store(o.store_slug)
           or private.is_dono()
           or (o.status in ('saiu', 'chegou')
               and private.my_courier_phone() is not null
               and regexp_replace(coalesce(o.data -> 'courier' ->> 'phone', ''), '\D', '', 'g')
                   = private.my_courier_phone()))
  );
$$;
revoke all on function private.can_see_contact(integer) from public, anon;
grant execute on function private.can_see_contact(integer) to authenticated;

create policy "quem cuida do pedido vê o cliente" on public.order_contacts
  for select to authenticated using (private.can_see_contact(number));

-- No pedido, o endereço fica só com o bairro e a cidade (os outros campos vazios, para o app
-- continuar lendo o bairro do mesmo jeito).
create function private.place_district(p_place jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select case when jsonb_typeof(p_place) = 'object' then jsonb_build_object(
    'street', '', 'number', '', 'complement', '', 'reference', '',
    'district', coalesce(p_place ->> 'district', ''),
    'city', coalesce(p_place ->> 'city', '')) end;
$$;

-- A trava: o nome, o celular e o endereço saem do pedido e vão para order_contacts.
create function private.hide_contact()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  has_place boolean := jsonb_typeof(new.data -> 'place') = 'object'
    and new.data -> 'place' is distinct from private.place_district(new.data -> 'place');
begin
  if not (new.data ? 'customer' or new.data ? 'address' or has_place) then
    return new;
  end if;
  insert into public.order_contacts (number, customer, address, place)
  values (new.number, new.data -> 'customer', new.data ->> 'address',
          case when has_place then new.data -> 'place' end)
  on conflict (number) do update set
    customer = case when new.data ? 'customer' then excluded.customer
                    else public.order_contacts.customer end,
    address = case when new.data ? 'address' then excluded.address
                   else public.order_contacts.address end,
    place = case when has_place then excluded.place else public.order_contacts.place end,
    updated_at = now();
  new.data := (new.data - 'customer' - 'address')
    || case when jsonb_typeof(new.data -> 'place') = 'object'
            then jsonb_build_object('place', private.place_district(new.data -> 'place'))
            else '{}'::jsonb end;
  return new;
end;
$$;
create trigger hide_contact before update on public.orders
  for each row execute function private.hide_contact();

-- O pedido novo (feito pelo servidor ou pelo "Recarregar dados de teste") é gravado de novo
-- logo depois, para os dados do cliente saírem dele (como as avaliações escondidas, Etapa 55).
create function private.hide_contact_new()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.data ? 'customer' or new.data ? 'address'
     or (jsonb_typeof(new.data -> 'place') = 'object'
         and new.data -> 'place' is distinct from private.place_district(new.data -> 'place')) then
    update public.orders set data = data where number = new.number;
  end if;
  return null;
end;
$$;
create trigger hide_contact_new after insert on public.orders
  for each row execute function private.hide_contact_new();

-- Os pedidos que já existem.
update public.orders set data = data
  where data ? 'customer' or data ? 'address' or jsonb_typeof(data -> 'place') = 'object';

alter publication supabase_realtime add table public.order_contacts;

-- 2. A conversa: só o cliente, a loja e a Zupt.
create function private.can_see_chat(p_number integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders o
    where o.number = p_number
      and (o.customer_id = auth.uid() or private.owns_store(o.store_slug) or private.is_dono())
  );
$$;
revoke all on function private.can_see_chat(integer) from public, anon;
grant execute on function private.can_see_chat(integer) to authenticated;

drop policy "quem participa vê a conversa" on public.order_messages;
create policy "o cliente, a loja e a Zupt veem a conversa" on public.order_messages
  for select to authenticated using (private.can_see_chat(number));
drop policy "quem participa vê o que já foi lido" on public.chat_reads;
create policy "o cliente, a loja e a Zupt veem o que já foi lido" on public.chat_reads
  for select to authenticated using (private.can_see_chat(number));

-- 4. Os aceites com data. O aceite dos Termos e da Política guarda a versão do texto.
alter table public.consents add column if not exists version text;
alter table public.consents drop constraint consents_kind_check;
alter table public.consents add constraint consents_kind_check check (kind in ('whatsapp', 'termos'));

create function public.accept_terms(p_version text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'sem conta';
  end if;
  if coalesce(p_version, '') !~ '^[0-9a-z.\-]{1,20}$' then
    raise exception 'versão inválida';
  end if;
  insert into public.consents (user_id, kind, accepted, decided_at, version)
  values (auth.uid(), 'termos', true, now(), p_version)
  on conflict (user_id, kind) do update
    set accepted = true, decided_at = now(), version = excluded.version;
end;
$$;
revoke all on function public.accept_terms(text) from public, anon;
grant execute on function public.accept_terms(text) to authenticated;

-- O app só grava o aceite dos avisos pelo WhatsApp; o dos Termos, só por accept_terms (com a
-- data do servidor).
drop policy "os seus aceites" on public.consents;
create policy "os seus aceites (ver)" on public.consents
  for select to authenticated using (user_id = (select auth.uid()));
create policy "os seus aceites (WhatsApp)" on public.consents
  for insert to authenticated
  with check (user_id = (select auth.uid()) and kind = 'whatsapp');
create policy "os seus aceites (WhatsApp, mudar)" on public.consents
  for update to authenticated
  using (user_id = (select auth.uid()) and kind = 'whatsapp')
  with check (user_id = (select auth.uid()) and kind = 'whatsapp');

-- 3. Excluir a conta guardando só o que a lei manda.
create or replace function public.delete_my_account(area text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  digits text := private.my_courier_phone();
begin
  if me is null or area not in ('cliente', 'loja', 'entregador') then
    raise exception 'não permitido';
  end if;
  if area = 'cliente' then
    delete from public.addresses where user_id = me;
    delete from public.notices where user_id = me;
    delete from public.consents where user_id = me and kind = 'whatsapp';
    delete from public.favorite_stores where user_id = me;
    -- Os pedidos ficam com a loja (o registro dela), sem o nome, o celular e o endereço: só o
    -- bairro e a cidade.
    update public.order_contacts c
      set customer = '{"name": "Cliente", "phone": ""}'::jsonb,
          address = '',
          place = private.place_district(c.place),
          updated_at = now()
      from public.orders o
      where o.number = c.number and o.customer_id = me;
    update public.orders
      set data = data || '{"deletedAccount": true}'::jsonb,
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
  delete from public.push_subscriptions where user_id = me and push_subscriptions.area = delete_my_account.area;
  delete from public.user_roles where user_id = me and role = delete_my_account.area;
  if not exists (select 1 from public.user_roles where user_id = me) then
    delete from public.consents where user_id = me;
    delete from public.push_subscriptions where user_id = me;
    delete from private.sms_codes where user_id = me;
    delete from auth.users where id = me;
  end if;
end;
$$;
