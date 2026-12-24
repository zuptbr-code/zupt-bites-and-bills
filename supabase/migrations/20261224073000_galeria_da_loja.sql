-- Polimento 18 (pedido do dono, 23/12/2026): a galeria da loja. A loja escolhe até 6 fotos no
-- Perfil da loja (fachada, cozinha, equipe, ambiente) e elas aparecem em Sobre a loja.
-- Primeiro no banco de teste ("zupt-teste"), depois no de verdade ("zupt"), os dois da
-- organização "zupt". Só acrescenta: uma coluna nova, vazia em todas as lojas; nada é apagado
-- nem renomeado. As fotos vão para a mesma pasta das outras fotos da loja (fotos/lojas), e a
-- loja muda a sua galeria como muda a capa (as travas da loja continuam as mesmas).
alter table public.stores
  add column if not exists gallery text[] not null default '{}'
    constraint stores_galeria_ate_6_fotos
    check (
      cardinality(gallery) <= 6
      and array_position(gallery, '') is null
      and array_position(gallery, null) is null
    );
