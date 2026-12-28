-- Ideia 4 do cardápio (pedido do dono em 28/12/2026: "Sim, pode fazer o selo e as formas de
-- pagamento no automático"): o selo do item, escolhido pela loja ("Mais pedido", "Especial").
-- Só acrescenta uma coluna, vazia em todos os itens: nada é apagado nem renomeado.
alter table public.menu_items add column if not exists badge text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'menu_items_badge_tamanho'
  ) then
    alter table public.menu_items
      add constraint menu_items_badge_tamanho check (badge is null or char_length(badge) <= 20);
  end if;
end;
$$;
