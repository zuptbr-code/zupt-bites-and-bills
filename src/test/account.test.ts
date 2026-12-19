import { describe, expect, it } from "vitest";

import {
  DELETED_NAME,
  DELETE_BLOCKED,
  canDeleteAccount,
  emptyProfile,
  isDeletedProfile,
  myOrders,
  ordersAfterDelete,
  profileAfterSignIn,
} from "@/lib/account";
import { lastDelivered } from "@/lib/orders";
import { customer, sampleOrders } from "@/lib/sample-data";

const delivered = sampleOrders.filter((order) => order.status === "entregue");

describe("excluir minha conta (fonte da verdade, seção 8)", () => {
  it("com pedido em andamento não exclui", () => {
    expect(sampleOrders.some((order) => order.status === "saiu")).toBe(true);
    expect(canDeleteAccount(sampleOrders)).toBe(false);
    expect(canDeleteAccount(delivered)).toBe(true);
    expect(DELETE_BLOCKED).toBe(
      "Você tem um pedido em andamento. Espere ele terminar para excluir a conta.",
    );
  });

  it("os pedidos ficam com as lojas como Cliente, sem celular, e saem de Pedidos", () => {
    const after = ordersAfterDelete(delivered);
    expect(after).toHaveLength(delivered.length);
    for (const order of after) {
      expect(order.customer).toEqual({ name: DELETED_NAME, phone: "" });
      expect(order.deletedAccount).toBe(true);
    }
    expect(after.map((o) => o.number)).toEqual(delivered.map((o) => o.number));
    expect(after[0]?.lines).toEqual(delivered[0]?.lines);
    expect(myOrders(after)).toHaveLength(0);
    expect(lastDelivered(myOrders(after))).toBeUndefined();
  });

  it("pedido de conta já excluída não impede a conta nova de excluir", () => {
    const old = ordersAfterDelete(sampleOrders);
    expect(canDeleteAccount(old)).toBe(true);
    const fresh = { ...delivered[0]!, number: "1050", status: "aguardando" as const };
    expect(canDeleteAccount([...old, fresh])).toBe(false);
    expect(myOrders([...old, fresh]).map((o) => o.number)).toEqual(["1050"]);
    // Excluir de novo não mexe nos pedidos que já eram de conta excluída.
    expect(ordersAfterDelete(old)).toEqual(old);
  });

  it("depois de excluir, Entrar usa a conta de exemplo com o e-mail digitado", () => {
    expect(isDeletedProfile(emptyProfile)).toBe(true);
    expect(isDeletedProfile(customer)).toBe(false);
    expect(profileAfterSignIn(emptyProfile, " Ana@Email.com ")).toEqual({
      ...customer,
      email: "ana@email.com",
    });
    const ana = { name: "Ana", phone: "(35) 98888-7777", email: "ana@email.com" };
    expect(profileAfterSignIn(ana, "outra@email.com")).toEqual({
      ...ana,
      email: "outra@email.com",
    });
  });
});
