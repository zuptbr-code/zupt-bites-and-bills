-- Teste no celular de 31/12/2026 (pedido do dono): "Limpar avisos" na tela Avisos do app do
-- cliente. Cada cliente apaga só os seus avisos; ninguém apaga os de outra pessoa, e quem não
-- entrou na conta não apaga nada. Os pedidos não mudam.
grant delete on public.notices to authenticated;

create policy "o cliente apaga os seus avisos"
  on public.notices for delete
  to authenticated
  using (user_id = (select auth.uid()));
