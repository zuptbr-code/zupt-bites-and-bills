// Etapa 82 (plano do perfil do entregador): os Termos e a Política com a foto, o veículo, a
// placa e a chave Pix, e quem vê cada um; e o que o cliente vê durante a entrega.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TERMS_VERSION } from "@/lib/account";
import { vehicleText } from "@/lib/courier-profile";

const privacy = readFileSync("src/routes/privacidade.tsx", "utf8");
const terms = readFileSync("src/routes/termos.tsx", "utf8");
const page = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
const migration = readFileSync(
  "supabase/migrations/20261228040000_entregador_para_o_cliente.sql",
  "utf8",
);

describe("os textos", () => {
  it("a Política diz o que é guardado e quem vê", () => {
    expect(privacy).toContain("a foto, como entrega (moto, bicicleta, carro ou a pé)");
    expect(privacy).toContain("a placa, a chave Pix");
    expect(privacy).toContain("A Zupz não guarda documentos.");
    expect(privacy).toContain("O cliente vê só durante a entrega do seu pedido.");
    expect(privacy).toContain("A chave Pix, só as lojas onde ele trabalha pelo app.");
    expect(privacy).toContain("a foto, o veículo e a chave Pix são apagados junto");
  });
  it("os Termos também", () => {
    expect(terms).toContain("só durante a entrega. A Zupz não guarda documentos do entregador.");
    expect(terms).toContain("em Conta, com a foto, o veículo e a chave Pix.");
  });
  it("a versão dos textos subiu", () => {
    // Etapa 95 (plano do aviso do entregador): subiu de novo, com a frase do aviso na Política.
    expect(TERMS_VERSION >= "2026-12-28").toBe(true);
  });
});

describe("o cliente", () => {
  it("vê só em Saiu para entrega e Chegou, no banco e na tela", () => {
    expect(migration).toContain("o.status in ('saiu', 'chegou')");
    expect(migration).toContain("o.customer_id = auth.uid()");
    expect(page).toContain('(order?.status === "saiu" || order?.status === "chegou")');
  });
  it("sem veículo, continua Entregador da loja", () => {
    expect(page).toContain('vehicleText(courierSeen?.details ?? null) || "Entregador da loja"');
    expect(vehicleText(null) || "Entregador da loja").toBe("Entregador da loja");
  });
});
