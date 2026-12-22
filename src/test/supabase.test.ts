import { describe, expect, it } from "vitest";

import { BANCO_DE_TESTE, bancoUrl } from "@/lib/bancos";
import { supabaseFor } from "@/lib/supabase";

describe("ligação com o banco do Zupt", () => {
  it("fora do endereço publicado, aponta para o projeto zupt-teste", () => {
    expect(BANCO_DE_TESTE.project).toBe("ajgludnzgjplxvoaltom");
    expect(bancoUrl(BANCO_DE_TESTE)).toBe("https://ajgludnzgjplxvoaltom.supabase.co");
  });

  it("usa só a chave pública, nunca a secreta", () => {
    expect(BANCO_DE_TESTE.publishableKey.startsWith("sb_publishable_")).toBe(true);
    expect(BANCO_DE_TESTE.publishableKey).not.toMatch(/secret|service_role/);
  });

  it("cada área tem o seu próprio cliente (F14)", () => {
    expect(supabaseFor("cliente")).toBe(supabaseFor("cliente"));
    expect(supabaseFor("loja")).not.toBe(supabaseFor("cliente"));
  });
});
