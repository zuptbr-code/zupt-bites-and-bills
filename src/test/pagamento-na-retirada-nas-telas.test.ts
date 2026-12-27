import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 84 (pedido do dono em 27/12/2026: "Pode corrigir o Pix na entrega no pedido de
// retirada"): nas telas do pedido, a retirada diz "Pix na retirada" (e cartão e dinheiro).
const screens = [
  "src/routes/painel.$slug_.pedido.$numero.tsx",
  "src/routes/painel.$slug.tsx",
  "src/routes/admin.pedidos_.$numero.tsx",
  "src/routes/admin.pedidos.tsx",
  "src/lib/finance.ts",
];

describe("Polimento 84: o pagamento na retirada nas telas", () => {
  it.each(screens)("%s usa o texto da retirada", (file) => {
    const code = readFileSync(file, "utf8");
    expect(code).toContain("paymentLabelOf(order.payment.method, order.pickup === true)");
    expect(code).not.toContain("paymentLabel[order.payment.method]");
  });
});
