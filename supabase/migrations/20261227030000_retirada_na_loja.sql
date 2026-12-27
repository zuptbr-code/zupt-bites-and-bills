-- Polimento 67 (seção 12, item 67; pedido do dono em 27/12/2026): retirada na loja. A loja liga
-- "Aceito retirada" em Dados da loja; na sacola, o cliente escolhe Entrega ou Retirar na loja.
-- Primeiro no banco de teste ("zupt-teste"), depois no de verdade ("zupt"), os dois da
-- organização "zupt". Só acrescenta: uma coluna nova, desligada em todas as lojas; nada é
-- apagado nem renomeado. A loja muda o seu "Aceito retirada" como muda as outras escolhas (as
-- travas da loja continuam as mesmas). O pedido de retirada é conferido e gravado pela mesma
-- função do servidor ("pedido"), com a entrega zero e sem o endereço do cliente.
alter table public.stores
  add column if not exists pickup boolean not null default false;
