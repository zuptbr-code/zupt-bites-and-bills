-- Fechamento, Etapa 4 (23/12/2026): a lista de todas as permissões do banco, para comparar o banco
-- de teste com o de verdade. Só lê. Rodar nos dois bancos: as duas listas têm que ser iguais.
-- Cada linha: o que é | quem recebe | a permissão (tabelas, sequências, funções, esquemas,
-- colunas e o que as tabelas novas ganham sozinhas).
select coalesce(json_agg(x order by x), '[]') as permissoes from (
  select 'tabela|' || n.nspname || '.' || c.relname || '|' || c.relkind::text || '|'
    || coalesce(r.rolname, 'PUBLIC') || '|' || a.privilege_type as x
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  cross join lateral aclexplode(coalesce(c.relacl, acldefault(
    case when c.relkind = 'S' then 's'::"char" else 'r'::"char" end, c.relowner))) a
  left join pg_roles r on r.oid = a.grantee
  where n.nspname in ('public', 'private', 'storage') and c.relkind in ('r', 'v', 'm', 'S', 'f', 'p')
  union all
  select 'padrao|' || coalesce(n.nspname, '*') || '|' || r0.rolname || '|' || d.defaclobjtype::text
    || '|' || coalesce(r.rolname, 'PUBLIC') || '|' || a.privilege_type
  from pg_default_acl d left join pg_namespace n on n.oid = d.defaclnamespace
  join pg_roles r0 on r0.oid = d.defaclrole
  cross join lateral aclexplode(d.defaclacl) a left join pg_roles r on r.oid = a.grantee
  union all
  select 'funcao|' || n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid)
    || ')|' || coalesce(r.rolname, 'PUBLIC') || '|' || a.privilege_type
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  cross join lateral aclexplode(coalesce(p.proacl, acldefault('f'::"char", p.proowner))) a
  left join pg_roles r on r.oid = a.grantee
  where n.nspname in ('public', 'private')
  union all
  select 'esquema|' || n.nspname || '|' || coalesce(r.rolname, 'PUBLIC') || '|' || a.privilege_type
  from pg_namespace n
  cross join lateral aclexplode(coalesce(n.nspacl, acldefault('n'::"char", n.nspowner))) a
  left join pg_roles r on r.oid = a.grantee
  where n.nspname in ('public', 'private', 'storage', 'extensions', 'graphql', 'graphql_public')
  union all
  select 'coluna|' || n.nspname || '.' || c.relname || '.' || at.attname || '|'
    || coalesce(r.rolname, 'PUBLIC') || '|' || a.privilege_type
  from pg_attribute at join pg_class c on c.oid = at.attrelid
  join pg_namespace n on n.oid = c.relnamespace
  cross join lateral aclexplode(at.attacl) a left join pg_roles r on r.oid = a.grantee
  where n.nspname in ('public', 'private', 'storage') and at.attacl is not null
) t;
