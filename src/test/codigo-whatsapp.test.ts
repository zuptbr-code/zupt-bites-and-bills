import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { codeMessage, codePhone, codeWhatsappLink, readOwnerCodes } from "@/lib/phone-code";

describe("o código do celular pelo WhatsApp (Etapa F4)", () => {
  it("lê os códigos que o banco manda e deixa de fora o que veio quebrado", () => {
    const codes = readOwnerCodes([
      { phone: "5535977770001", code: "222222", name: " Ana ", created_at: "2026-12-22T15:00:00Z" },
      { phone: "5535977770002", code: "333333", name: null, created_at: "2026-12-22T15:01:00Z" },
      { phone: "5535977770003", code: "12", name: "", created_at: "2026-12-22T15:02:00Z" },
      { phone: 5535, code: "444444", created_at: "2026-12-22T15:03:00Z" },
      null,
    ]);
    expect(codes).toEqual([
      { phone: "5535977770001", code: "222222", name: "Ana", createdAt: "2026-12-22T15:00:00Z" },
      { phone: "5535977770002", code: "333333", name: "", createdAt: "2026-12-22T15:01:00Z" },
    ]);
    expect(readOwnerCodes(null)).toEqual([]);
  });

  it("o WhatsApp abre no celular da pessoa com a mensagem pronta", () => {
    const text = encodeURIComponent(codeMessage("222222"));
    expect(codeWhatsappLink("5535977770001", "222222")).toBe(
      `https://wa.me/5535977770001?text=${text}`,
    );
    expect(codeWhatsappLink("(35) 97777-0001", "222222")).toBe(
      `https://wa.me/5535977770001?text=${text}`,
    );
    expect(codeMessage("222222")).toBe(
      "Zupz: o seu código é 222222. Ele vale 10 minutos. Não passe para ninguém.",
    );
  });

  it("o celular aparece do jeito de sempre", () => {
    expect(codePhone("5535977770001")).toBe("(35) 97777-0001");
    expect(codePhone("35977770001")).toBe("(35) 97777-0001");
  });

  it("a tela do código fala em SMS ou WhatsApp (o WhatsApp continua desde a Etapa 104)", () => {
    const screen = readFileSync(resolve(__dirname, "../components/PhoneCode.tsx"), "utf8");
    expect(screen).toContain("por SMS ou WhatsApp para");
    expect(screen).toContain("chegou por SMS ou WhatsApp em");
    expect(screen).not.toMatch(/pelo WhatsApp para/);
  });

  it("a mudança do banco só deixa o dono ver os códigos", () => {
    const sql = readFileSync(
      resolve(__dirname, "../../supabase/migrations/20261222090000_codigo_pelo_whatsapp.sql"),
      "utf8",
    );
    expect(sql).toContain("where private.is_dono()");
    expect(sql).toContain("interval '10 minutes'");
    expect(sql).toMatch(
      /revoke all on function public\.phone_codes_for_owner\(\) from public, anon;/,
    );
  });
});
