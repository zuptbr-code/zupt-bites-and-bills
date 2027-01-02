-- Ajuste dos avisos com o app fechado (conferência de 02/01/2027, fonte da verdade 7.282; o dono
-- aprovou em 02/01/2027: "Pode fazer o ajuste dos avisos sim"). Primeiro no banco de teste
-- ("zupt-teste"); no de verdade ("zupt") só com a permissão do dono, pedida no chat na hora.
--
-- Cada celular recebe os avisos de uma área (loja, entregador ou cliente) só da conta que o
-- guardou. Até aqui, quando outra conta já tinha guardado o mesmo celular na mesma área, a conta
-- que está usando o app nele agora não conseguia guardá-lo (cada conta só mexe na linha dela), e
-- o celular continuava com os avisos da outra. Agora o celular passa para a conta que está usando
-- o app nele: a linha antiga do mesmo celular, na mesma área, sai, e a nova entra. Só consegue
-- quem está com o celular, porque o endereço do aviso só o próprio celular sabe. As linhas das
-- outras áreas e dos outros celulares não mudam, e nenhuma tabela muda.
create or replace function private.push_subscription_changes_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  -- Só quando a linha nova é da própria conta que está guardando: a linha em nome de outra conta
  -- o banco recusa logo depois, e nada sai.
  if me is not null and new.user_id = me then
    delete from public.push_subscriptions
    where endpoint = new.endpoint
      and area = new.area
      and user_id <> me;
  end if;
  return new;
end;
$$;
revoke all on function private.push_subscription_changes_account() from public, anon, authenticated;

create trigger push_subscription_changes_account
  before insert on public.push_subscriptions
  for each row execute function private.push_subscription_changes_account();
