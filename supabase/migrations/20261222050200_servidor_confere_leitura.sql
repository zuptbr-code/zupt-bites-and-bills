-- Etapa 56 (S2): a função "pedido" lê, com a chave do servidor (guardada só no Supabase), o que
-- precisa para refazer o pedido: os itens, a cobrança das lojas, a regra geral, o endereço e o
-- perfil de quem pede. Só leitura; quem grava o pedido é place_checked_order.
grant select on public.menu_items, public.store_billing, public.owner_settings, public.addresses,
  public.profiles to service_role;
