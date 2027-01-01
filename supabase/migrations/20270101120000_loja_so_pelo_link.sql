-- Etapa 114 do plano da loja só pelo link (docs/plano-so-pelo-link.md; o dono aprovou em
-- 01/01/2027: "Pode começar a etapa 114 sim"). Primeiro no banco de teste ("zupt-teste"); no de
-- verdade ("zupt") só na Etapa 116, com a permissão do dono, pedida no chat na hora. Só
-- acrescenta: duas colunas novas, desligadas em todas as lojas; nada é apagado nem renomeado.
--
-- link_only_allowed: o dono liberou a loja para ficar só pelo link (só o dono muda).
-- link_only: a loja ligou "Loja só pelo link" (a loja muda; sem a liberação, fica desligado).
-- Com as duas ligadas, a loja sai do Início, das categorias e da Buscar do app; o link e o QR
-- code continuam abrindo a loja para todos, e o pedido é o mesmo.
alter table public.stores
  add column if not exists link_only_allowed boolean not null default false,
  add column if not exists link_only boolean not null default false;

-- Todos leem as duas, como as outras colunas públicas da loja (desde a Etapa 98, a leitura das
-- lojas vai coluna por coluna). Mudar, a conta de loja e o dono já podem (a tabela toda); a trava
-- abaixo diz o quê.
grant select (link_only_allowed, link_only) on public.stores to anon, authenticated;

-- A trava da loja (a de 20261222040200_travas_ajuste_lojas.sql) ganha duas regras:
-- 1. só o dono libera: numa mudança feita por outra conta, a liberação fica a de antes;
-- 2. sem a liberação, a loja não fica só pelo link: link_only volta a falso (também quando o dono
--    tira a liberação).
-- Uma loja nova não nasce liberada. O resto da trava é o mesmo.
create or replace function private.guard_store()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  dono boolean;
begin
  if tg_op = 'INSERT' and private.store_exists(new.slug) then
    -- Vai virar uma mudança: quem confere é a regra de mudar.
    return new;
  end if;
  dono := current_user not in ('anon', 'authenticated') or private.is_dono();
  if tg_op = 'UPDATE' and not dono then
    new.link_only_allowed := old.link_only_allowed;
  end if;
  if not new.link_only_allowed then
    new.link_only := false;
  end if;
  if dono then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.status <> 'aguardando' or new.status_reason <> '' or new.reviews <> 0
       or new.rating not in ('', 'Nova') or new.link_only_allowed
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

-- A marca do cardápio (Etapa 106; a de 20261230060000_marca_do_cardapio.sql) passa a mudar também
-- quando a loja liga ou desliga, ou o dono libera ou tira: assim os outros celulares leem logo a
-- mudança. As mesmas partes de antes, mais uma com as duas colunas novas.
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
    select md5(string_agg(md5(row(s.slug, s.link_only_allowed, s.link_only)::text), ',' order by s.slug))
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
