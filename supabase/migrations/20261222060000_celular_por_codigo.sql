-- Etapa 57 (S3, plano do banco): celular confirmado por código.
--
-- O Supabase manda o código de 6 números quando a pessoa confirma o celular (troca do celular
-- da conta). Quem entrega o código é esta função (o "gancho de SMS" do Supabase):
--   - enquanto o envio de SMS não está ligado (o dono ainda vai escolher o serviço), o código
--     fica guardado no banco, numa tabela que o app não lê;
--   - no banco de TESTE, a própria pessoa vê o seu código na caixa "Para testar" (test_sms_code),
--     como as outras caixas "Para testar"; isso sai na Etapa 59.
-- O celular confirmado fica na conta (auth.users.phone, com a hora da confirmação). A partir
-- daqui, o entregador só é reconhecido pelo celular confirmado.

create table if not exists private.sms_codes (
  id bigserial primary key,
  user_id uuid not null,
  phone text not null,
  code text not null,
  created_at timestamptz not null default now()
);
create index if not exists sms_codes_user on private.sms_codes (user_id, created_at desc);
revoke all on private.sms_codes from public, anon, authenticated;

-- O gancho de SMS: o Supabase chama com a conta e o código.
create or replace function private.send_sms(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into private.sms_codes (user_id, phone, code)
  values (
    (event -> 'user' ->> 'id')::uuid,
    coalesce(nullif(event -> 'user' ->> 'phone_change', ''), event -> 'user' ->> 'phone', ''),
    event -> 'sms' ->> 'otp'
  );
  -- Guarda só os códigos dos últimos dias.
  delete from private.sms_codes where created_at < now() - interval '2 days';
  return '{}'::jsonb;
end;
$$;
grant usage on schema private to supabase_auth_admin;
revoke all on function private.send_sms(jsonb) from public, anon, authenticated;
grant execute on function private.send_sms(jsonb) to supabase_auth_admin;
grant all on private.sms_codes to supabase_auth_admin;
grant usage, select on sequence private.sms_codes_id_seq to supabase_auth_admin;

-- "Para testar" (só no banco de teste): o último código mandado para a própria conta.
create or replace function public.test_sms_code()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select code from private.sms_codes
  where user_id = auth.uid()
    and created_at > now() - interval '10 minutes'
    and coalesce((select value from public.app_settings where key = 'banco_de_teste'),
                 'false'::jsonb) = 'true'::jsonb
  order by created_at desc
  limit 1
$$;
revoke all on function public.test_sms_code() from public, anon;
grant execute on function public.test_sms_code() to authenticated;

-- O celular confirmado da conta, só com os números e sem o 55 do Brasil.
create or replace function private.confirmed_phone()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select nullif(regexp_replace(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), '^55', ''), '')
  from auth.users
  where id = auth.uid() and phone_confirmed_at is not null
$$;
revoke all on function private.confirmed_phone() from public;
grant execute on function private.confirmed_phone() to anon, authenticated, service_role;

-- O entregador é reconhecido só pelo celular confirmado: o do cadastro de entregador tem que
-- ser o mesmo que ele confirmou por código.
create or replace function private.my_courier_phone()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select nullif(regexp_replace(c.phone, '\D', '', 'g'), '')
  from public.courier_profiles c
  where c.user_id = auth.uid()
    and regexp_replace(c.phone, '\D', '', 'g') = private.confirmed_phone()
$$;

-- As contas de exemplo do banco de teste já nascem com o celular confirmado.
update auth.users u
  set phone = '55' || regexp_replace(p.phone, '\D', '', 'g'), phone_confirmed_at = now()
  from public.profiles p
  where p.id = u.id
    and u.email in ('marina@exemplo.com', 'entregador@exemplo.com')
    and regexp_replace(coalesce(p.phone, ''), '\D', '', 'g') <> '';

-- As contas de exemplo voltam com o celular confirmado a cada "Recarregar dados de teste".
create or replace function public.seed_test_accounts()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  account jsonb;
  address jsonb;
  uid uuid;
  pos integer;
begin
  if coalesce((select value from public.app_settings where key = 'banco_de_teste'), 'false'::jsonb)
    <> 'true'::jsonb then
    raise exception 'só no banco de teste';
  end if;
  for account in
    select jsonb_array_elements(data -> 'accounts') from public.test_examples where key = 'contas'
  loop
    select id into uid from auth.users where email = account ->> 'email';
    if uid is null then
      uid := gen_random_uuid();
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change, email_change_token_new
      ) values (
        '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
        account ->> 'email', extensions.crypt('123456', extensions.gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(),
        '', '', '', ''
      );
      insert into auth.identities (
        id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
      ) values (
        gen_random_uuid(), uid::text, uid,
        jsonb_build_object('sub', uid::text, 'email', account ->> 'email', 'email_verified', true),
        'email', now(), now(), now()
      );
    else
      update auth.users
        set encrypted_password = extensions.crypt('123456', extensions.gen_salt('bf')),
            email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
        where id = uid;
    end if;

    insert into public.profiles (id, name, phone, email)
    values (uid, account ->> 'name', account ->> 'phone', account ->> 'email')
    on conflict (id) do update set name = excluded.name, phone = excluded.phone,
      email = excluded.email, updated_at = now();

    -- Etapa 57: as contas de exemplo têm o celular confirmado (no banco de teste, quem tiver
    -- o mesmo celular perde a confirmação).
    if regexp_replace(coalesce(account ->> 'phone', ''), '\D', '', 'g') <> '' then
      update auth.users set phone = null, phone_confirmed_at = null
        where phone = '55' || regexp_replace(account ->> 'phone', '\D', '', 'g') and id <> uid;
      update auth.users
        set phone = '55' || regexp_replace(account ->> 'phone', '\D', '', 'g'),
            phone_confirmed_at = now()
        where id = uid;
    end if;

    delete from public.user_roles where user_id = uid;
    insert into public.user_roles (user_id, role)
      select uid, value from jsonb_array_elements_text(account -> 'roles');

    delete from public.addresses where user_id = uid;
    pos := 0;
    for address in select jsonb_array_elements(account -> 'addresses') loop
      insert into public.addresses (
        user_id, id, label, street, number, complement, district, city, reference, position
      ) values (
        uid, address ->> 'id', address ->> 'label', address ->> 'street', address ->> 'number',
        address ->> 'complement', address ->> 'district', address ->> 'city',
        address ->> 'reference', pos
      );
      pos := pos + 1;
    end loop;

    delete from public.consents where user_id = uid;
    delete from public.courier_profiles where user_id = uid;
    if account -> 'courier' is not null and jsonb_typeof(account -> 'courier') = 'object' then
      insert into public.courier_profiles (user_id, name, phone, available, screen_on)
      values (
        uid, account ->> 'name', account ->> 'phone',
        (account -> 'courier' ->> 'available')::boolean,
        (account -> 'courier' ->> 'screenOn')::boolean
      );
    end if;
  end loop;
end;
$function$;
