import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { STORE_REFUSES_TEXT, ZUPT_REFUSES_TEXT, zuptBlockReasons } from "@/lib/bloqueio";

// Polimento 65 (7.107): bloqueio pela Zupt, em todas as lojas.
const read = (path: string) => readFileSync(path, "utf8");

describe("Bloqueio pela Zupt (Polimento 65)", () => {
  it("os motivos começam pela fraude", () => {
    expect(zuptBlockReasons.map((one) => one.name)).toEqual([
      "Fraude",
      "Trote",
      "Calote",
      "Ameaça",
      "Outro",
    ]);
  });

  it("o aviso ao cliente é neutro e não manda pedir em outra loja", () => {
    expect(ZUPT_REFUSES_TEXT).toBe(
      "Sua conta não está podendo fazer pedidos no momento. Se precisar, fale com a Zupt na Ajuda.",
    );
    expect(ZUPT_REFUSES_TEXT).not.toMatch(/bloque|fraude|outras lojas/i);
    expect(read("src/routes/sacola.tsx")).toContain(
      'storeRefuses === "zupt" ? ZUPT_REFUSES_TEXT : STORE_REFUSES_TEXT',
    );
    expect(STORE_REFUSES_TEXT).toContain("outras lojas");
  });

  it("no pedido do Painel da Zupt, Bloquear em todas as lojas (não para conta excluída)", () => {
    const screen = read("src/routes/admin.pedidos_.$numero.tsx");
    expect(screen).toContain(
      '<BlockCustomer orderNumber={numero} name={customerName} scope="zupt" />',
    );
    expect(read("src/components/BlockCustomer.tsx")).toContain(
      'button: "Bloquear em todas as lojas"',
    );
  });

  it("no menu da Zupt, Bloqueados abre a lista com Desbloquear", () => {
    expect(read("src/components/Admin.tsx")).toContain(
      'to: "/admin/bloqueados", name: "Bloqueados"',
    );
    expect(read("src/routes/admin.bloqueados.tsx")).toContain('<BlocksList scope="zupt" />');
  });

  it("a mudança do banco só acrescenta: nada é apagado nem renomeado", () => {
    const sql = read("supabase/migrations/20261227020000_bloqueio_pela_zupt.sql").toLowerCase();
    expect(sql).not.toMatch(/drop table|drop column|drop function|rename|delete from|truncate/);
    expect(sql).toContain("create table if not exists public.zupt_blocks");
    expect(sql).toContain("if not private.is_dono() then");
    expect(sql).toContain("set unblocked_at = now()");
  });
});
