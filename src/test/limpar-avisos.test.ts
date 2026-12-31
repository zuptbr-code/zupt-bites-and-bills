import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { cityNotices, withCleared, withRead, type CityAsk } from "@/lib/cidade-aviso";
import { noticesOfRows } from "@/lib/orders-db";
import type { Notice } from "@/lib/sample-data";

// Teste no celular de 31/12/2026: os avisos de outros dias apareciam em "Hoje", e o dono pediu
// um jeito de limpar os avisos.
const notice = (id: string, group: Notice["group"], when: string): Notice => ({
  id,
  group,
  title: "Pedido aceito",
  text: "A loja aceitou o pedido 1069",
  when,
  icon: "z",
  opens: "pedido",
  orderNumber: "1069",
  unread: false,
});

describe("Avisos: Hoje e Antes pela data do aviso", () => {
  const now = new Date(2026, 11, 31, 18, 0);
  it("o aviso de hoje fica em Hoje, com a hora", () => {
    const today = new Date(2026, 11, 31, 16, 21).toISOString();
    const [one] = noticesOfRows(
      [{ id: "a", data: notice("a", "Hoje", "16:21"), read: false, created_at: today }],
      now,
    );
    expect(one).toMatchObject({ group: "Hoje", when: "16:21" });
  });

  it("o aviso de outro dia vai para Antes, com o dia no lugar da hora", () => {
    const before = new Date(2026, 11, 29, 17, 41).toISOString();
    const [one] = noticesOfRows(
      [{ id: "b", data: notice("b", "Hoje", "17:41"), read: true, created_at: before }],
      now,
    );
    expect(one).toMatchObject({ group: "Antes", when: "29 dez" });
  });

  it("um aviso que já era de Antes não muda", () => {
    const [one] = noticesOfRows(
      [
        {
          id: "c",
          data: notice("c", "Antes", "12 dez"),
          read: true,
          created_at: now.toISOString(),
        },
      ],
      now,
    );
    expect(one).toMatchObject({ group: "Antes", when: "12 dez" });
  });
});

describe("Limpar avisos", () => {
  const screen = readFileSync("src/routes/avisos.tsx", "utf8");
  const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
  const db = readFileSync("src/lib/orders-db.ts", "utf8");
  const sql = readFileSync("supabase/migrations/20261231230000_limpar_avisos.sql", "utf8");

  it("a tela Avisos tem Limpar, que pergunta antes", () => {
    expect(screen).toContain("Limpar os avisos?");
    expect(screen).toContain(
      "Todos os avisos saem desta lista. Os seus pedidos continuam como estão.",
    );
    expect(screen).toContain(
      "<AlertDialogCancel className={appQuietButtonClass}>Manter</AlertDialogCancel>",
    );
    // Só aparece com avisos na lista; sem internet, avisa.
    expect(screen).toContain("ready && groups.length > 0 &&");
    expect(screen).toContain('notify("Não deu para limpar", SAVE_FAILED)');
  });

  it("apaga no banco só os avisos de quem está na conta, e depois some do aparelho", () => {
    const clear = db.slice(db.indexOf("export async function clearNoticesDb"));
    expect(clear.slice(0, clear.indexOf("\n}"))).toContain('.delete().eq("user_id", me)');
    const body = provider.slice(provider.indexOf("const clearNotices = useCallback"));
    const part = body.slice(0, body.indexOf("}, [signedIn, clearCityNotices]);"));
    expect(part.indexOf("clearNoticesDb()")).toBeLessThan(part.indexOf("notices: []"));
    expect(part).toContain("return false;");
  });

  it("o banco deixa cada cliente apagar só os seus avisos", () => {
    expect(sql).toContain("grant delete on public.notices to authenticated;");
    expect(sql).toContain("for delete");
    expect(sql).toContain("using (user_id = (select auth.uid()))");
    expect(sql).not.toContain("anon");
  });

  it("o aviso da cidade que chegou também sai do sininho", () => {
    const asks: CityAsk[] = [
      { code: 4113700, name: "Londrina", uf: "PR", noticed: "10:42", read: false },
      { code: 4115200, name: "Maringá", uf: "PR", noticed: null, read: false },
    ];
    expect(cityNotices(asks)).toHaveLength(1);
    const cleared = withCleared(asks);
    expect(cityNotices(cleared)).toHaveLength(0);
    // A cidade que ainda não chegou continua pedida: o aviso vem quando ela for liberada.
    expect(cleared[1]).toEqual(asks[1]);
    expect(cityNotices(withRead(asks, "cidade-4113700"))).toHaveLength(1);
  });
});
