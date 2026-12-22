// Etapa 58 (S4): lei de dados (LGPD).
import { describe, expect, it } from "vitest";
import { districtOnly, ordersAfterDelete, TERMS_VERSION } from "@/lib/account";
import { orderOfRow, withContact, type OrderRow } from "@/lib/orders-db";
import { districtOf, placeLines, type Place } from "@/lib/orders";

const place: Place = {
  street: "Rua das Flores",
  number: "120",
  complement: "casa 2",
  district: "Centro",
  city: "Pouso Alegre",
  reference: "perto da praça",
};
const row = {
  number: 1050,
  customer_id: "outra",
  status: "pronto",
  data: { storeSlug: "cantina-da-nona", place: districtOnly(place), totalCents: 1890 },
} as unknown as OrderRow;

describe("o que o entregador vê do cliente", () => {
  it("sem os dados à parte, o pedido tem só o bairro", () => {
    const order = orderOfRow(row, null, null);
    expect(order.customer).toBeUndefined();
    expect(order.address).toBe("");
    expect(districtOf(order)).toBe("Centro");
    expect(placeLines(order).line).toBe("");
  });

  it("com os dados à parte (durante a entrega), o pedido fica completo", () => {
    const contact = {
      number: 1050,
      customer: { name: "Marina", phone: "(35) 90000-0000" },
      address: "Rua das Flores, 120",
      place,
    };
    const order = orderOfRow(withContact(row, contact), null, null);
    expect(order.customer?.name).toBe("Marina");
    expect(order.address).toBe("Rua das Flores, 120");
    expect(order.place).toEqual(place);
  });
});

describe("excluir a conta guardando só o que a lei manda", () => {
  it("o endereço fica só com o bairro e a cidade", () => {
    expect(districtOnly(place)).toEqual({
      street: "",
      number: "",
      complement: "",
      district: "Centro",
      city: "Pouso Alegre",
      reference: "",
    });
  });

  it("os pedidos ficam sem o nome, o celular e o endereço", () => {
    const order = {
      ...orderOfRow(
        withContact(row, {
          number: 1050,
          customer: { name: "Marina", phone: "1" },
          address: "Rua das Flores, 120",
          place,
        }),
        null,
        null,
      ),
    };
    delete order.otherCustomer;
    const [after] = ordersAfterDelete([order]);
    expect(after?.customer).toEqual({ name: "Cliente", phone: "" });
    expect(after?.address).toBe("");
    expect(after?.place).toEqual(districtOnly(place));
    expect(after?.deletedAccount).toBe(true);
  });
});

describe("os aceites com data", () => {
  it("a versão dos textos aceitos é uma data (com .2, .3… quando o texto muda no mesmo dia)", () => {
    expect(TERMS_VERSION).toMatch(/^\d{4}-\d{2}-\d{2}(\.\d+)?$/);
  });
});

describe("o contato do responsável pelos dados (Etapa 58)", () => {
  it("fica num lugar só, com o contato que o dono informou (D5)", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const { DATA_CONTACT } = await import("@/lib/account");
    expect(DATA_CONTACT).toBe("Equipe Zupt — zupt.br@gmail.com");
    for (const page of ["termos.tsx", "privacidade.tsx"]) {
      const text = readFileSync(resolve(__dirname, "../routes", page), "utf8");
      expect(text).toContain("[DATA_CONTACT]");
      expect(text).not.toContain("(a definir)");
      expect(text).not.toContain("zupt.br@gmail.com");
    }
  });
});
