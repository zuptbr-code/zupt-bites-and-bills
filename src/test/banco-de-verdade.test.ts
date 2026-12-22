// Etapa 59: o roteiro do banco de verdade (supabase/banco-de-verdade) monta só a estrutura,
// sem os dados de teste. A conferência num banco vazio está em conferencia-local.
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const supabase = resolve(__dirname, "../../supabase");
const read = (path: string) => readFileSync(resolve(supabase, path), "utf8");
const migrations = readdirSync(resolve(supabase, "migrations"))
  .filter((name) => name.endsWith(".sql"))
  .sort();

/** The statements outside functions and comments: what runs once when the change is applied. */
function topLevel(sql: string) {
  return sql
    .replace(/\$([A-Za-z_]*)\$[\s\S]*?\$\1\$/g, "")
    .replace(/--[^\n]*/g, "")
    .split(";")
    .map((statement) => statement.replace(/\s+/g, " ").trim().toLowerCase())
    .filter(Boolean);
}

describe("o roteiro do banco de verdade", () => {
  it("as mudanças do banco não gravam dados de exemplo", () => {
    expect(migrations.length).toBeGreaterThan(0);
    for (const name of migrations) {
      for (const statement of topLevel(read(`migrations/${name}`))) {
        const table = /^insert into ([\w.]+)/.exec(statement)?.[1];
        if (!table) continue;
        // Só as configurações do banco, as pastas de fotos e a cópia (vazia num banco novo) da
        // cobrança das lojas.
        expect(["public.app_settings", "storage.buckets", "public.store_billing"], name).toContain(
          table,
        );
      }
    }
  });

  it("os exemplos ficam só no arquivo dos dados de teste, que o roteiro não usa", () => {
    const examples = topLevel(read("dados-de-teste.sql"));
    expect(
      examples.some((statement) => statement.startsWith("insert into public.test_examples")),
    ).toBe(true);
    expect(read("banco-de-verdade/README.md")).toMatch(/Fica de fora[\s\S]*dados-de-teste\.sql/);
  });

  it("o acerto final tira o banco do teste e recusa o projeto de teste", () => {
    const acerto = read("banco-de-verdade/acerto-final.sql");
    expect(acerto).toContain(
      "update public.app_settings set value = 'false'::jsonb where key = 'banco_de_teste'",
    );
    expect(acerto).toContain("https://PROJETO_NOVO.supabase.co/functions/v1/avisos");
    expect(acerto).toContain("raise exception");
    expect(acerto).toContain("ajgludnzgjplxvoaltom");
  });

  it("a conferência só lê: tudo é desfeito no fim", () => {
    const statements = topLevel(read("banco-de-verdade/conferir.sql"));
    expect(statements[0]).toBe("begin");
    expect(statements.at(-1)).toBe("rollback");
    expect(statements.some((statement) => statement.startsWith("commit"))).toBe(false);
  });

  it("nenhuma chave secreta nos arquivos do roteiro", () => {
    for (const name of ["README.md", "acerto-final.sql", "conferir.sql"]) {
      expect(read(`banco-de-verdade/${name}`), name).not.toMatch(/sb_secret_|eyJhbGci/);
    }
  });
});
