-- Etapa F4 da finalização (decisão D2 do dono, 22/12/2026): o código do celular chega pelo
-- WhatsApp, sem serviço de SMS pago. O gancho de SMS continua guardando o código no banco
-- (private.sms_codes); o dono da Zupt vê, no Painel da Zupt, os códigos pedidos nos últimos
-- 10 minutos e manda cada um pelo WhatsApp com um toque.
--
-- Só o dono vê: a função confere por dentro quem chamou. Mostra só o último código de cada
-- conta, e some quando o celular já foi confirmado com ele. O código continua valendo 10
-- minutos e o Supabase continua mandando no máximo um por minuto.

create or replace function private.phone_codes_for_owner()
returns table (phone text, code text, name text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select last.phone, last.code,
         coalesce(nullif(p.name, ''), c.name, '') as name,
         last.created_at
  from (
    select distinct on (s.user_id) s.user_id, s.phone, s.code, s.created_at
    from private.sms_codes s
    where s.created_at > now() - interval '10 minutes'
    order by s.user_id, s.created_at desc
  ) last
  join auth.users u on u.id = last.user_id
  left join public.profiles p on p.id = last.user_id
  left join public.courier_profiles c on c.user_id = last.user_id
  where private.is_dono()
    and not coalesce(u.phone = last.phone and u.phone_confirmed_at >= last.created_at, false)
  order by last.created_at desc
$$;
revoke all on function private.phone_codes_for_owner() from public, anon, authenticated;
grant execute on function private.phone_codes_for_owner() to authenticated;

-- A porta no esquema público, como as outras (Etapa 59): roda como quem chamou.
create or replace function public.phone_codes_for_owner()
returns table (phone text, code text, name text, created_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$ select * from private.phone_codes_for_owner() $$;
revoke all on function public.phone_codes_for_owner() from public, anon;
grant execute on function public.phone_codes_for_owner() to authenticated;
