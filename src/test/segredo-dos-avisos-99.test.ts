// Etapa 99 do plano final (U2): o que só o banco pede à função de avisos vem com o segredo que os
// dois combinam. O que o app pede (o aviso de teste e o Chamar de novo) continua pedindo a entrada
// da pessoa, como na Etapa 96.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { SECRET_HEADER, sameSecret } from "../../supabase/functions/avisos/segredo";

const avisos = readFileSync(resolve(__dirname, "../../supabase/functions/avisos/index.ts"), "utf8");
const gatilho = readFileSync(
  resolve(__dirname, "../../supabase/migrations/20261230050000_segredo_dos_avisos.sql"),
  "utf8",
);

describe("Etapa 99: o segredo dos avisos", () => {
  it("passa só com o mesmo segredo", () => {
    expect(sameSecret("abc123", "abc123")).toBe(true);
    expect(sameSecret("abc124", "abc123")).toBe(false);
    expect(sameSecret("abc12", "abc123")).toBe(false);
    expect(sameSecret("", "abc123")).toBe(false);
    expect(sameSecret(null, "abc123")).toBe(false);
  });

  it("sem segredo guardado na função, nada passa", () => {
    expect(sameSecret("abc123", undefined)).toBe(false);
    expect(sameSecret("", "")).toBe(false);
    expect(sameSecret(null, null)).toBe(false);
  });

  it("a função confere o segredo depois do que o app pede e antes do que o banco pede", () => {
    const app = avisos.indexOf('kind === "teste" || kind === "chamar-de-novo"');
    const check = avisos.indexOf("sameSecret(req.headers.get(SECRET_HEADER)");
    const banco = avisos.indexOf('if (kind === "cliente")');
    expect(app).toBeGreaterThan(0);
    expect(check).toBeGreaterThan(app);
    expect(banco).toBeGreaterThan(check);
    expect(avisos).toContain('Deno.env.get("AVISOS_SEGREDO")');
    expect(avisos).toContain('json({ error: "segredo" }, 401)');
  });

  it("o segredo vem num cabeçalho próprio, que o app não manda", () => {
    expect(SECRET_HEADER).toBe("x-avisos-segredo");
    // O app chama a função pelo navegador; o cabeçalho do segredo não está entre os aceitos ali.
    expect(avisos).not.toMatch(/Access-Control-Allow-Headers[^\n]*x-avisos-segredo/);
  });

  it("o banco manda o segredo guardado no cofre, sem o segredo escrito no arquivo", () => {
    expect(gatilho).toContain("from vault.decrypted_secrets where name = 'avisos_segredo'");
    expect(gatilho).toContain("jsonb_build_object('x-avisos-segredo', segredo)");
    expect(gatilho.match(/headers := headers/g)).toHaveLength(2);
    expect(gatilho).not.toMatch(/[0-9a-f]{32}/);
    expect(gatilho).toContain("security definer");
    expect(gatilho).toContain("set search_path = ''");
  });
});
