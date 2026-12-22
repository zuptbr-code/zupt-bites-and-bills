-- Etapa 55 (S1): o app grava a loja com "gravar ou atualizar". O banco confere a regra de criar
-- loja também quando a loja já existe; então:
-- - o dono pode gravar qualquer loja (aprovar, suspender, a cobrança);
-- - a regra de loja nova (Aguardando, sem nota) só vale quando a loja ainda não existe; uma loja
--   que já existe segue a regra de mudar.
drop policy "a loja cria a sua loja" on public.stores;
create policy "a loja cria a sua loja" on public.stores
  for insert to authenticated
  with check (private.is_dono() or (owner_id = auth.uid() and exists (
    select 1 from public.user_roles where user_id = auth.uid() and role = 'loja')));

create or replace function private.store_exists(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.stores where slug = p_slug);
$$;
revoke execute on function private.store_exists(text) from public;
grant execute on function private.store_exists(text) to anon, authenticated, service_role;

create or replace function private.guard_store()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') or private.is_dono() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if private.store_exists(new.slug) then
      -- Vai virar uma mudança: quem confere é a regra de mudar.
      return new;
    end if;
    if new.status <> 'aguardando' or new.status_reason <> '' or new.reviews <> 0
       or new.rating not in ('', 'Nova')
       or lower(new.owner_email) <> lower(coalesce(auth.jwt() ->> 'email', '')) then
      raise exception 'não permitido';
    end if;
    return new;
  end if;
  if new.owner_id is distinct from old.owner_id or new.owner_email <> old.owner_email
     or new.rating <> old.rating or new.reviews <> old.reviews then
    raise exception 'não permitido';
  end if;
  if new.status <> old.status then
    if not (old.status = 'nao-aprovada' and new.status = 'aguardando') then
      raise exception 'não permitido';
    end if;
  elsif new.status_reason <> old.status_reason then
    raise exception 'não permitido';
  end if;
  return new;
end;
$$;
