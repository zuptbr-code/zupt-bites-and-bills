import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { confirmedOf, isConfirmed } from "@/lib/phone-code";

// Teste no celular de 31/12/2026: o dono confirmou o celular no app do entregador e o app do
// cliente, que já estava aberto, pediu o código de novo. A conta lida ao abrir era antiga.
const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
const bag = readFileSync("src/routes/sacola.tsx", "utf8");
const auth = readFileSync("src/lib/auth.ts", "utf8");

describe("Celular confirmado na outra área", () => {
  it("o app pergunta de novo ao banco, que lê a conta na hora", () => {
    const ask = auth.slice(auth.indexOf("export async function confirmedPhoneDb"));
    expect(ask.slice(0, ask.indexOf("\n}"))).toContain("auth.getUser()");
    const recheck = provider.slice(provider.indexOf("const recheckPhone = useCallback"));
    const body = recheck.slice(0, recheck.indexOf("\n  );"));
    expect(body).toContain("confirmedPhoneDb(area)");
    expect(body).toContain("setConfirmedPhones((now) => ({ ...now, [area]: confirmed }))");
    // Sem internet: nada muda.
    expect(body).toContain("if (confirmed === undefined) return false;");
  });

  it("quando o celular parece não confirmado, pergunta uma vez por celular, nas duas áreas", () => {
    const watch = provider.slice(provider.indexOf("const rechecked = useRef"));
    const body = watch.slice(0, watch.indexOf("}, [phoneConfirmed"));
    expect(body).toContain('for (const area of ["cliente", "entregador"] as const)');
    expect(body).toContain("if (phoneConfirmed(area)) continue;");
    expect(body).toContain("rechecked.current.has(key)");
    expect(body).toContain("void recheckPhone(area);");
  });

  it("na sacola, o Fazer pedido pergunta ao banco antes de mostrar o código", () => {
    const place = bag.slice(bag.indexOf('if (!phoneConfirmed("cliente")) {'));
    const body = place.slice(0, place.indexOf("setPlacing(true);\n            // Etapa 51"));
    expect(body).toContain('await recheckPhone("cliente")');
    expect(body.indexOf('await recheckPhone("cliente")')).toBeLessThan(
      body.indexOf("setConfirming(true)"),
    );
  });

  it("o celular confirmado agora no banco vale; o antigo, não", () => {
    const now = confirmedOf({ phone: "5518991230000", phone_confirmed_at: "2026-12-31T20:21:00Z" });
    expect(isConfirmed(now, "(18) 99123-0000")).toBe(true);
    expect(isConfirmed("14998122017", "(18) 99123-0000")).toBe(false);
  });
});
