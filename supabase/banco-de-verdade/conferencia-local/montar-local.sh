#!/usr/bin/env bash
# Conferência local do roteiro do banco de verdade (Etapa 59): monta tudo do zero num Postgres 17
# vazio e separado, na máquina de quem confere. Nunca aponta para o Supabase.
#
# Uso: PGBIN=<pasta bin do Postgres 17> PGPORT=<porta> PGDATA_NOVO=<pasta nova> BASE=<pasta com os
#      4 scripts de início do Supabase> ./montar-local.sh
# Os 4 scripts de início ficam em github.com/supabase/postgres, migrations/db/init-scripts
# (00000000000000-initial-schema, -01-auth-schema, -02-storage-schema, -03-post-setup).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../.." && pwd)"
: "${PGBIN:?}" "${PGPORT:?}" "${BASE:?}"
psql_run() { psql -X -q -v ON_ERROR_STOP=1 -h 127.0.0.1 -p "$PGPORT" -U postgres -d postgres "$@"; }

# O pg_net de conferência (guarda os pedidos em vez de mandar).
ext="$("$PGBIN/pg_config" --sharedir 2>/dev/null || echo "$PGBIN/../share/postgresql")/extension"
cp "$here/pg_net.control" "$here/pg_net--0.0.sql" "$ext/"

echo "== base do Supabase"
psql_run -c "create role supabase_admin login superuser"
for f in 00000000000000-initial-schema 00000000000001-auth-schema 00000000000002-storage-schema \
         00000000000003-post-setup; do
  psql_run -1 -f "$BASE/$f.sql"
done
psql_run -1 -f "$here/base-supabase.sql"

echo "== as mudanças do Zupt, em ordem"
for f in "$repo"/supabase/migrations/*.sql; do
  echo "   $(basename "$f")"
  psql_run -1 -f "$f"
done

echo "== o acerto final sem trocar o código do projeto (tem que recusar)"
if psql_run -1 -f "$repo/supabase/banco-de-verdade/acerto-final.sql" 2>/dev/null; then
  echo "ERRO: o acerto final aceitou PROJETO_NOVO"; exit 1
fi
echo "   recusou, como deve"

echo "== o acerto final com um código de projeto de exemplo"
sed 's/PROJETO_NOVO/abcdefghijklmnopqrst/' "$repo/supabase/banco-de-verdade/acerto-final.sql" \
  | psql_run -1

echo "== a conferência"
psql_run -At -f "$repo/supabase/banco-de-verdade/conferir.sql" \
  | python3 -c '
import json, sys
text = sys.stdin.read()
rows = json.loads(text[text.index("["):text.rindex("]") + 1])
for r in rows:
    print(("ok   " if r["ok"] else "FALHA"), r["teste"], ("(" + r["detalhe"] + ")") if r["detalhe"] else "")
bad = [r for r in rows if not r["ok"]]
print(f"{len(rows) - len(bad)} de {len(rows)} conferências ok")
sys.exit(1 if bad else 0)'
