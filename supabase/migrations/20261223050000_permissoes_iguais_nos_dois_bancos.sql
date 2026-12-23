-- Fechamento, Etapa 4 (docs/fechamento.md, 23/12/2026): as permissões do banco de verdade iguais
-- às do banco de teste.
--
-- O projeto do banco de verdade foi criado em 22/12/2026 com o jeito novo do Supabase de dar
-- acesso automático às tabelas novas (anon, authenticated e service_role ganhavam tudo em cada
-- tabela criada). O banco de teste, onde o app foi todo testado, não tem isso: cada tabela só tem
-- o que as mudanças desta pasta dão. As travas por conta (RLS) já eram as mesmas nos dois e
-- seguravam tudo; agora as permissões também são as mesmas, e o que funciona no banco de teste
-- funciona igual no de verdade.
--
-- Aqui sai só o que o banco de teste não tem (comparado nos dois em 23/12/2026); nada é dado e
-- nenhum dado muda. No banco de teste, nada muda (ele não tem nada disto). As tabelas que ainda
-- forem criadas também deixam de ganhar acesso automático (o mesmo do banco de teste).
--
-- Fica como está: o que o app e as funções do servidor usam (conferido um por um: ler e gravar
-- direto nas tabelas, as portas do esquema público e a função place_checked_order).

revoke select, insert, update, delete on table public.addresses from anon;
revoke insert, update, delete on table public.addresses from service_role;
revoke insert, update, delete on table public.app_settings from anon;
revoke insert, update, delete on table public.app_settings from authenticated;
revoke select, insert, update, delete on table public.app_settings from service_role;
revoke select, insert, update, delete on table public.chat_reads from anon;
revoke delete on table public.chat_reads from authenticated;
revoke select, insert, update, delete on table public.chat_reads from service_role;
revoke select, insert, update, delete on table public.commission_records from anon;
revoke select, insert, update, delete on table public.commission_records from service_role;
revoke select, insert, update, delete on table public.consents from anon;
revoke select, insert, update, delete on table public.consents from service_role;
revoke select, insert, update, delete on table public.courier_links from anon;
revoke insert, update, delete on table public.courier_links from service_role;
revoke select, insert, update, delete on table public.courier_payments from anon;
revoke delete on table public.courier_payments from authenticated;
revoke select, insert, update, delete on table public.courier_payments from service_role;
revoke select, insert, update, delete on table public.courier_profiles from anon;
revoke insert, update, delete on table public.courier_profiles from service_role;
revoke select, insert, update, delete on table public.courier_requests from anon;
revoke select, insert, update, delete on table public.courier_requests from service_role;
revoke select, insert, update, delete on table public.favorite_stores from anon;
revoke update on table public.favorite_stores from authenticated;
revoke select, insert, update, delete on table public.favorite_stores from service_role;
revoke select, insert, update, delete on table public.ledger_entries from anon;
revoke select, insert, update, delete on table public.ledger_entries from service_role;
revoke insert, update, delete on table public.menu_items from anon;
revoke delete on table public.menu_items from authenticated;
revoke insert, update, delete on table public.menu_items from service_role;
revoke select, insert, update, delete on table public.notices from anon;
revoke insert, delete on table public.notices from authenticated;
revoke select, insert, update, delete on table public.notices from service_role;
revoke select, insert, update, delete on table public.order_codes from anon;
revoke insert, update, delete on table public.order_codes from authenticated;
revoke select, insert, update, delete on table public.order_codes from service_role;
revoke insert, update, delete on table public.order_contacts from service_role;
revoke select, insert, update, delete on table public.order_events from anon;
revoke insert, update, delete on table public.order_events from authenticated;
revoke select, insert, update, delete on table public.order_events from service_role;
revoke select, insert, update, delete on table public.order_hidden_ratings from anon;
revoke insert, update, delete on table public.order_hidden_ratings from authenticated;
revoke select, insert, update, delete on table public.order_hidden_ratings from service_role;
revoke select, insert, update, delete on table public.order_messages from anon;
revoke update, delete on table public.order_messages from authenticated;
revoke select, insert, update, delete on table public.order_messages from service_role;
revoke select, insert, update, delete on table public.orders from anon;
revoke insert, update, delete on table public.orders from authenticated;
revoke insert, update, delete on table public.orders from service_role;
revoke insert, update, delete on table public.owner_settings from anon;
revoke delete on table public.owner_settings from authenticated;
revoke insert, update, delete on table public.owner_settings from service_role;
revoke select, insert, update, delete on table public.profiles from anon;
revoke insert, update, delete on table public.profiles from service_role;
revoke select, insert, update, delete on table public.push_subscriptions from anon;
revoke insert, update on table public.push_subscriptions from service_role;
revoke select, insert, update, delete on table public.store_billing from anon;
revoke insert, update, delete on table public.store_billing from service_role;
revoke select, insert, update, delete on table public.store_couriers from anon;
revoke select, insert, update, delete on table public.store_couriers from service_role;
revoke insert, update, delete on table public.stores from anon;
revoke delete on table public.stores from authenticated;
revoke insert, update, delete on table public.stores from service_role;
revoke select, insert, update, delete on table public.test_examples from anon;
revoke select, insert, update, delete on table public.test_examples from authenticated;
revoke select, insert, update, delete on table public.test_examples from service_role;
revoke select, insert, update, delete on table public.user_roles from anon;
revoke insert, update, delete on table public.user_roles from authenticated;
revoke select, insert, update, delete on table public.user_roles from service_role;
revoke select, update, usage on sequence public.order_events_id_seq from anon;
revoke select, update, usage on sequence public.order_events_id_seq from authenticated;
revoke select, update, usage on sequence public.order_events_id_seq from service_role;
revoke select, update, usage on sequence public.order_numbers from anon;
revoke select, update, usage on sequence public.order_numbers from authenticated;
revoke select, update, usage on sequence public.order_numbers from service_role;
revoke execute on function public.accept_terms(p_version text) from service_role;
revoke execute on function public.add_my_role(area text) from service_role;
revoke execute on function public.add_notices(p_number integer, p_notices jsonb) from service_role;
revoke execute on function public.become_courier(p_name text, p_phone text) from service_role;
revoke execute on function public.courier_phone_taken(p_phone text) from service_role;
revoke execute on function public.delete_my_account(area text) from service_role;
revoke execute on function public.handle_new_user() from service_role;
revoke execute on function public.phone_codes_for_owner() from service_role;
revoke execute on function public.push_for_order() from service_role;
revoke execute on function public.reload_test_data(p_orders jsonb, p_notices jsonb, p_notices_email text, p_couriers jsonb, p_money jsonb) from service_role;
revoke execute on function public.seed_test_accounts() from service_role;
revoke execute on function public.seed_test_catalog() from service_role;
revoke execute on function public.seed_test_couriers(p_couriers jsonb) from service_role;
revoke execute on function public.seed_test_money(p_money jsonb) from service_role;
revoke execute on function public.seed_test_orders(p_orders jsonb, p_notices jsonb, p_notices_email text) from service_role;
revoke execute on function public.test_sms_code() from service_role;
alter default privileges for role postgres in schema public revoke select, update, usage on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke select, insert, update, delete on tables from anon, authenticated, service_role;
