-- Etapa 54 (B6): a função "avisos" (no servidor do Supabase, com a chave do servidor) só lê o que
-- precisa para mandar o aviso, e tira o endereço de um celular que não recebe mais.
grant select on public.orders, public.stores, public.courier_links, public.courier_profiles
  to service_role;
grant select, delete on public.push_subscriptions to service_role;
