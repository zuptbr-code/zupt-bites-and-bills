import { describe, expect, it } from "vitest";
import { keyBytes, PUSH_PUBLIC_KEY, subscriptionRow } from "@/lib/push";

describe("avisos com o app fechado (Etapa 54)", () => {
  it("a chave pública vira os 65 bytes que o navegador pede", () => {
    const bytes = keyBytes(PUSH_PUBLIC_KEY);
    expect(bytes).toHaveLength(65);
    expect(bytes[0]).toBe(4);
  });

  it("guarda o endereço e as duas chaves do celular, com a área", () => {
    const row = subscriptionRow(
      { endpoint: "https://push.exemplo/abc", keys: { p256dh: "p", auth: "a" } },
      "entregador",
    );
    expect(row).toEqual({
      endpoint: "https://push.exemplo/abc",
      area: "entregador",
      keys: { p256dh: "p", auth: "a" },
    });
  });

  it("sem endereço ou sem chave, não guarda nada", () => {
    expect(subscriptionRow({ keys: { p256dh: "p", auth: "a" } }, "loja")).toBeNull();
    expect(subscriptionRow({ endpoint: "https://push.exemplo/abc", keys: {} }, "loja")).toBeNull();
  });
});
