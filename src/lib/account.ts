// "Excluir minha conta" (fonte da verdade, seção 8; LGPD and the Google app store ask for it).
// There is no database: the account is what this device keeps.
import { isActive, type Order } from "./orders";
import { customer } from "./sample-data";
import type { Profile } from "./validation";

export const DELETE_BLOCKED =
  "Você tem um pedido em andamento. Espere ele terminar para excluir a conta.";

export const DELETED_NAME = "Cliente";

/** The orders the person sees in Pedidos: not the ones of a deleted account. */
export function myOrders(orders: Order[]) {
  return orders.filter((order) => !order.deletedAccount);
}

/** An account with an order on its way cannot be deleted. */
export function canDeleteAccount(orders: Order[]) {
  return !myOrders(orders).some(isActive);
}

/**
 * The orders already placed stay with the stores (and the Zupt) without the name and the
 * phone: the customer becomes "Cliente". They leave Pedidos and "Seu último pedido".
 */
export function ordersAfterDelete(orders: Order[]): Order[] {
  return orders.map((order) =>
    order.deletedAccount
      ? order
      : { ...order, customer: { name: DELETED_NAME, phone: "" }, deletedAccount: true },
  );
}

export const emptyProfile: Profile = { name: "", phone: "", email: "" };

/** After a deletion no account is left on the device. */
export function isDeletedProfile(profile: Profile) {
  return !profile.name && !profile.phone && !profile.email;
}

/**
 * Entrar: keeps the account on the device with the typed e-mail. After a deletion there is
 * none, so it uses the example account's data with the typed e-mail, like Entrar com Google.
 */
export function profileAfterSignIn(current: Profile, email: string): Profile {
  const base = isDeletedProfile(current) ? customer : current;
  return { ...base, email: email.trim().toLowerCase() };
}
