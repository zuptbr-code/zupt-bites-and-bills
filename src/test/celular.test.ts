// Etapa 57 (S3): o celular confirmado por código.
import { describe, expect, it } from "vitest";
import { checkCode, confirmedOf, hiddenPhone, isConfirmed, phoneForCode } from "@/lib/phone-code";
import { placeProblems, placeProblemText } from "@/lib/order-check";

describe("o celular confirmado por código", () => {
  it("o código vai para o celular com +55", () => {
    expect(phoneForCode("(35) 99812-3401")).toBe("+5535998123401");
    expect(phoneForCode("99812-3401")).toBeNull();
  });

  it("o celular confirmado na conta, sem o 55", () => {
    expect(
      confirmedOf({ phone: "5535998123401", phone_confirmed_at: "2026-12-22T03:00:00Z" }),
    ).toBe("35998123401");
    expect(confirmedOf({ phone: "5535998123401", phone_confirmed_at: null })).toBeNull();
    expect(confirmedOf({ phone: "", phone_confirmed_at: "2026-12-22T03:00:00Z" })).toBeNull();
  });

  it("só vale o celular que foi confirmado", () => {
    expect(isConfirmed("35998123401", "(35) 99812-3401")).toBe(true);
    // Trocou o celular no cadastro: precisa confirmar de novo.
    expect(isConfirmed("35998123401", "(35) 99734-2210")).toBe(false);
    expect(isConfirmed(null, "(35) 99812-3401")).toBe(false);
  });

  it("o código tem 6 números", () => {
    expect(checkCode("123456")).toBeNull();
    expect(checkCode("12345")).not.toBeNull();
    expect(checkCode("12a456")).not.toBeNull();
  });

  it("mostra o celular com o meio escondido", () => {
    expect(hiddenPhone("(35) 99812-3401")).toBe("(35) 9••••-3401");
  });

  it("o servidor pede o celular confirmado no primeiro pedido", () => {
    expect(placeProblems).toContain("celular");
    expect(placeProblemText.celular).toMatch(/celular/);
  });
});
