import { describe, expect, it } from "vitest";

import {
  SUPABASE_PROJECT,
  SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_URL,
  supabaseFor,
} from "@/lib/supabase";

describe("ligação com o banco do Zupt", () => {
  it("aponta para o projeto zupt-teste", () => {
    expect(SUPABASE_URL).toBe(`https://${SUPABASE_PROJECT}.supabase.co`);
  });

  it("usa só a chave pública, nunca a secreta", () => {
    expect(SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_")).toBe(true);
    expect(SUPABASE_PUBLISHABLE_KEY).not.toMatch(/secret|service_role/);
  });

  it("cada área tem o seu próprio cliente (F14)", () => {
    expect(supabaseFor("cliente")).toBe(supabaseFor("cliente"));
    expect(supabaseFor("loja")).not.toBe(supabaseFor("cliente"));
  });
});
