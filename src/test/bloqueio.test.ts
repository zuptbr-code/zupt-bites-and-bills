import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { STORE_REFUSES_TEXT, blockError, blockReasonText, blockReasons } from "@/lib/bloqueio";

// Polimento 64 (7.106): bloquear cliente na loja.
const read = (path: string) => readFileSync(path, "utf8");

describe("Bloquear cliente na loja (Polimento 64)", () => {
  it("os motivos: trote, calote, ameaça ou outro", () => {
    expect(blockReasons.map((one) => one.name)).toEqual(["Trote", "Calote", "Ameaça", "Outro"]);
  });

  it("sempre com o motivo; o outro, sempre escrito", () => {
    expect(blockError(null, "")).toBe("Escolha o motivo do bloqueio.");
    expect(blockError("outro", "   ")).toBe("Escreva o motivo do bloqueio.");
    expect(blockError("outro", "Ameaçou o entregador")).toBeNull();
    expect(blockError("calote", "")).toBeNull();
    expect(blockReasonText("calote", "")).toBe("Calote");
    expect(blockReasonText("outro", " Ameaçou o entregador ")).toBe("Outro: Ameaçou o entregador");
  });

  it("o aviso ao cliente é neutro: não diz o motivo nem a palavra bloqueio", () => {
    expect(STORE_REFUSES_TEXT).toBe(
      "Esta loja não está recebendo pedidos da sua conta. Você pode pedir em outras lojas do Zupz.",
    );
    expect(STORE_REFUSES_TEXT).not.toMatch(/bloque|trote|calote|ameaça/i);
  });

  it("na sacola, a loja que bloqueou trava o pedido, com o aviso", () => {
    const bag = read("src/routes/sacola.tsx");
    expect(bag).toContain("const storeRefuses = useStoreRefuses(cart.storeSlug, signedIn);");
    expect(bag).toMatch(/placing \|\|\s*closed \|\|\s*refused \|\|/);
    expect(bag).toContain("STORE_REFUSES_TEXT}");
  });

  it("sem celular confirmado, diz por que não bloqueou (e não fala da internet)", () => {
    expect(read("src/lib/bloqueio-db.ts")).toContain(
      '/sem celular confirmado/.test(error.message) ? "sem-celular" : "erro"',
    );
    expect(read("src/components/BlockCustomer.tsx")).toContain(
      'done === "sem-celular" ? BLOCK_NO_PHONE : BLOCK_FAILED',
    );
  });

  it("no pedido da loja, o botão Bloquear cliente (não para conta excluída)", () => {
    const screen = read("src/routes/painel.$slug_.pedido.$numero.tsx");
    expect(screen).toContain("{order.customer && !order.deletedAccount && (");
    expect(screen).toContain("<BlockCustomer orderNumber={numero} name={customerName} />");
  });

  it("nos Dados da loja, Clientes bloqueados abre a lista com Desbloquear", () => {
    expect(read("src/routes/painel.$slug_.dados.tsx")).toContain('to="/painel/$slug/bloqueados"');
    expect(read("src/routes/painel.$slug_.bloqueados.tsx")).toContain(
      '<BlocksList scope="loja" slug={store.slug} />',
    );
    expect(read("src/components/BlocksList.tsx")).toContain("Desbloquear");
  });

  it("a mudança do banco só acrescenta: nada é apagado nem renomeado", () => {
    const sql = read("supabase/migrations/20261227010000_bloqueio_de_clientes.sql").toLowerCase();
    expect(sql).not.toMatch(
      /drop table|drop column|rename|delete from|truncate|alter table [^;]* drop/,
    );
    expect(sql).toContain("create table if not exists public.customer_blocks");
    expect(sql).toContain("before insert on public.orders");
    // Desbloquear guarda a data, não apaga a linha.
    expect(sql).toContain("set unblocked_at = now()");
  });
});
