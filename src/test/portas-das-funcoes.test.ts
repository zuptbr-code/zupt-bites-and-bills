// Plano de polimento, Etapa F2 (docs/plano-polimento.md, 27/12/2026): as 8 funções novas do banco
// no jeito seguro da Etapa 59. A mudança só põe cada uma no esquema private e deixa a porta no
// público; nenhum dado muda e nada é apagado nem renomeado.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migration = readFileSync("supabase/migrations/20261227070000_portas_das_funcoes.sql", "utf8");
const names = [
  "am_i_blocked",
  "block_customer",
  "my_block",
  "pickup_arrival_seen",
  "pickup_arrived",
  "unblock_customer",
  "zupt_block_customer",
  "zupt_unblock_customer",
];

describe("Etapa F2: as portas das 8 funções", () => {
  it("as 8 funções, no jeito da Etapa 59", () => {
    for (const name of names) expect(migration).toContain(`'${name}'`);
    expect(migration).toContain("'CREATE OR REPLACE FUNCTION private.' || f || '('");
    expect(migration).toContain("language sql %s security invoker");
    expect(migration).toContain("from public, anon, authenticated");
    expect(migration).toContain("to authenticated");
  });

  it("nenhum dado muda: nada é apagado, renomeado nem gravado", () => {
    const code = migration.replace(/^--.*$/gm, "");
    expect(code).not.toMatch(/\b(drop|rename|delete|truncate|insert|update)\b/i);
    expect(code).not.toMatch(/grant execute[^;]*\banon\b/i);
  });
});
