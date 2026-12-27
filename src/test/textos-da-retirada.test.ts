import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { paymentLabel, paymentLabelOf, pickupPaymentLabel } from "@/lib/cart";

// Polimento 70: na retirada, a sacola fala em retirada, não em entrega.
const sacola = readFileSync("src/routes/sacola.tsx", "utf8");

describe("Polimento 70: os textos da sacola na retirada", () => {
  it("o pagamento é na retirada; na entrega, continua igual", () => {
    expect(paymentLabelOf("pix", true)).toBe("Pix na retirada");
    expect(paymentLabelOf("cartao", true)).toBe("Cartão na retirada");
    expect(paymentLabelOf("dinheiro", true)).toBe("Dinheiro na retirada");
    expect(paymentLabelOf("pix", false)).toBe("Pix na entrega");
    expect(paymentLabel.cartao).toBe("Cartão na entrega");
    expect(Object.keys(pickupPaymentLabel)).toEqual(Object.keys(paymentLabel));
  });

  it("a sacola usa o nome do pagamento conforme a retirada", () => {
    expect(sacola).toContain("{paymentLabelOf(payment.method, pickup)}");
    expect(sacola).not.toContain("{paymentLabel[payment.method]}");
  });

  it("a Conta rachada só fala da entrega quando há entrega", () => {
    expect(sacola).toMatch(
      /pickup\s*\?\s*"Cada um paga o que pediu\."\s*:\s*"Cada um paga o que pediu\. A entrega é dividida por igual\."/,
    );
    expect(sacola).toContain('{pickup ? "Você paga na retirada" : "Você paga na entrega"}');
  });
});
