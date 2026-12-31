-- Etapa 112 (docs/plano-cidades.md): o app do cliente por cidade, no banco de TESTE.
--
-- A função do pedido (supabase/functions/pedido) roda com a chave do servidor e agora lê as
-- cidades liberadas para conferir a cidade da loja e a do endereço: a loja de cidade não liberada
-- (ou pausada) não recebe pedido novo, e a entrega vai só para a cidade da loja (a retirada, de
-- qualquer cidade). Só leitura: liberar e pausar continua só com o dono, pelo app.
--
-- O endereço do cliente guarda a cidade no texto "city", como a lista escreve ("Londrina - PR"):
-- public.addresses não ganha coluna nova, e o app publicado continua igual com o banco de verdade.
grant select on table public.cities to service_role;
