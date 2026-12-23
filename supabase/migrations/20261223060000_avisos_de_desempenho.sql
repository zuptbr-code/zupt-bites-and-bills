-- Fechamento, Etapa 5 (docs/fechamento.md, 23/12/2026): os avisos de desempenho do Supabase.
--
-- 1. As 4 ligações entre tabelas que não tinham índice ganham um (o Supabase avisa que, sem ele,
--    apagar uma conta ou uma loja e ler por essas colunas fica lento quando o banco cresce).
-- 2. As 13 regras de quem vê e muda o quê que liam a conta de quem chamou em cada linha
--    (auth.uid()) passam a ler uma vez só por consulta, "(select auth.uid())", como o Supabase
--    recomenda. O sentido de cada regra é exatamente o mesmo; só muda o jeito de escrever. As
--    outras regras já estavam escritas assim.
--
-- Fica como está (de propósito): os 3 avisos de "duas regras para a mesma coisa" (courier_profiles,
-- owner_settings e store_billing), porque juntar exigiria reescrever regras que estão certas, e os
-- índices ainda sem uso no banco de verdade (só não foram usados porque ele ainda tem poucos dados).
-- Nenhum dado muda.

create index favorite_stores_store_slug on public.favorite_stores (store_slug);
create index order_events_by_user on public.order_events (by_user);
create index order_messages_sent_by on public.order_messages (sent_by);
create index push_subscriptions_user_id on public.push_subscriptions (user_id);

alter policy "o cliente desmarca as suas favoritas" on public.favorite_stores
  using ((user_id = (select auth.uid())));

alter policy "o cliente marca as suas favoritas" on public.favorite_stores
  with check ((user_id = (select auth.uid())));

alter policy "o cliente vê as suas favoritas" on public.favorite_stores
  using ((user_id = (select auth.uid())));

alter policy "a loja cria os seus itens" on public.menu_items
  with check ((EXISTS ( SELECT 1
   FROM public.stores s
  WHERE ((s.slug = menu_items.store_slug) AND ((s.owner_id = (select auth.uid())) OR private.is_dono())))));

alter policy "a loja muda os seus itens" on public.menu_items
  using ((EXISTS ( SELECT 1
   FROM public.stores s
  WHERE ((s.slug = menu_items.store_slug) AND ((s.owner_id = (select auth.uid())) OR private.is_dono())))))
  with check ((EXISTS ( SELECT 1
   FROM public.stores s
  WHERE ((s.slug = menu_items.store_slug) AND ((s.owner_id = (select auth.uid())) OR private.is_dono())))));

alter policy "o cliente marca os seus avisos como lidos" on public.notices
  using ((user_id = (select auth.uid())))
  with check ((user_id = (select auth.uid())));

alter policy "o cliente vê os seus avisos" on public.notices
  using ((user_id = (select auth.uid())));

alter policy "cada um escreve do seu lado" on public.order_messages
  with check ((private.my_side(number, side) AND (sent_by = (select auth.uid()))));

alter policy "quem participa vê o pedido" on public.orders
  using (((customer_id = (select auth.uid())) OR private.owns_store(store_slug) OR private.is_dono() OR private.courier_sees_order(store_slug, status, data)));

alter policy "cada um cuida dos seus avisos" on public.push_subscriptions
  using ((user_id = (select auth.uid())))
  with check ((user_id = (select auth.uid())));

alter policy "a loja cria a sua loja" on public.stores
  with check ((private.is_dono() OR ((owner_id = (select auth.uid())) AND (EXISTS ( SELECT 1
   FROM public.user_roles
  WHERE ((user_roles.user_id = (select auth.uid())) AND (user_roles.role = 'loja'::text)))))));

alter policy "a loja e o dono mudam a loja" on public.stores
  using (((owner_id = (select auth.uid())) OR private.is_dono()))
  with check (((owner_id = (select auth.uid())) OR private.is_dono()));

alter policy "todos veem as lojas aprovadas" on public.stores
  using (((status = ANY (ARRAY['aprovada'::text, 'suspensa'::text])) OR (owner_id = (select auth.uid())) OR private.is_dono()));
