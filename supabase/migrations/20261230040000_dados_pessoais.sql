-- Etapa 98 do plano final (docs/plano-final.md; ordem do dono em 30/12/2026: "Então vamos fazer
-- as etapas"): os dados pessoais que um visitante lia no banco passam a ser lidos só por quem
-- precisa deles. Os detalhes ficam fora do repositório, que é público.
--
-- Ordem (Parte 7.5 do plano): no banco de verdade, só depois que o app novo estiver publicado no
-- Lovable e na Vercel, porque o app antigo lê e salva as lojas do jeito antigo.
--
-- Cuidado para as próximas mudanças: a leitura das lojas agora vai coluna por coluna. Uma coluna
-- nova em public.stores precisa entrar no "grant select (...)" abaixo (numa mudança nova), senão
-- ninguém lê.

-- 1. A conta de cada loja e o motivo da Situação: só a loja dona e o dono da Zupz leem, por esta
--    função. O app novo usa ela; enquanto ela não existe, lê as colunas como antes. Como a
--    public.store_ratings: a de fora (public) só chama a de dentro (private), que lê as colunas.
create or replace function private.store_private_fields()
returns table (slug text, owner_email text, status_reason text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.slug, s.owner_email, s.status_reason
  from public.stores s
  where s.owner_id = (select auth.uid()) or private.is_dono();
$$;
revoke all on function private.store_private_fields() from public, anon;
grant execute on function private.store_private_fields() to authenticated;

create or replace function public.store_private_fields()
returns table (slug text, owner_email text, status_reason text)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.store_private_fields();
$$;
revoke all on function public.store_private_fields() from public, anon;
grant execute on function public.store_private_fields() to authenticated;

-- 2. A página da loja continua igual para todos: nome, fotos, cardápio, endereço, telefone,
--    WhatsApp, horário. Só a conta da loja e o motivo saem da leitura direta. Mudar a loja
--    continua igual (o app novo manda a conta só ao criar a loja, e o motivo só como o dono).
revoke select on public.stores from anon, authenticated;
grant select (
  slug, owner_id, position, name, kind, category, rating, reviews, minutes, delivery_cents,
  min_order_cents, courier_cents, photo, cover, alt, sections, open, open_until, about, address,
  phone, hours, status, payments, new_order_sound, district_fees, whatsapp, created_at,
  updated_at, gallery, pickup
) on public.stores to anon, authenticated;

-- 3. A chave Pix e o nome de quem recebe: só o dono e as lojas aprovadas (ou suspensas), que
--    pagam a mensalidade e a comissão no Financeiro da loja.
drop policy if exists "todos veem a regra geral e a chave Pix" on public.owner_settings;
drop policy if exists "o dono e as lojas aprovadas veem as configurações" on public.owner_settings;
create policy "o dono e as lojas aprovadas veem as configurações"
on public.owner_settings
for select
to authenticated
using (
  private.is_dono()
  or exists (
    select 1
    from public.stores s
    where s.owner_id = (select auth.uid()) and s.status in ('aprovada', 'suspensa')
  )
);
