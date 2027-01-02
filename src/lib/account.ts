// "Excluir minha conta" (fonte da verdade, seção 8; LGPD and the Google app store ask for it).
// Etapa 49: the account is in the banco (src/lib/auth.ts). Etapa 51: the orders of a deleted
// account stay with the store and the Zupt as "Cliente" (delete_my_account, in the banco).
import { isOwnerEmail } from "./admin";
import type { Catalog } from "./catalog";
import { isActive, type Order, type Place } from "./orders";
import { STORE_ACCOUNT_EMAIL, customer, storeAccount, type Store } from "./sample-data";
import { checkEmail, checkProfile, cleanProfile, type Profile } from "./validation";

export const DELETE_BLOCKED =
  "Você tem um pedido em andamento. Espere ele terminar para excluir a conta.";

export const DELETED_NAME = "Cliente";

/** Criar conta and Criar conta de loja need the Termos de uso accepted (seção 8). */
export const ACCEPT_ERROR = "Marque que você aceita os termos para criar a conta.";

/**
 * Etapa 58 (LGPD): the version of the Termos de uso and the Política de privacidade that the
 * person accepts when creating the account; the banco keeps it with the date. A new text gets a
 * new version.
 */
// Polimento 60: the Termos say who answers for the couriers, so the version went up. Etapa 82
// (plano do perfil do entregador): the photo, the vehicle and the chave Pix, up again. Etapa 95
// (plano do aviso do entregador): the aviso with the app closed of everyone, in the Política.
// Etapa 104 (plano final): the code of the celular by SMS, sent by the Comtele, in the Política.
// Nome no Google (fonte da verdade 7.250): what comes from Google, in the Política. Ajuste dos
// avisos (fonte da verdade 7.283): the Sair of every area takes out the aviso, in the Política.
export const TERMS_VERSION = "2027-01-02.1";

/**
 * Etapa 58 (LGPD): the contact of who answers for the data in the Zupt (the "encarregado"), in
 * one place for the Termos de uso and the Política de privacidade. Decided by the owner on
 * 22/12/2026 (D5): "Equipe Zupt" and the Zupt's Gmail. A new contact is a new text:
 * TERMS_VERSION changes too.
 */
export const DATA_CONTACT = "Equipe Zupz — zupt.br@gmail.com";

/**
 * Whether the customer's app shows the order: not one of a deleted account, and never an
 * example order of another customer (Etapa 17).
 */
export function isMyOrder(order: Pick<Order, "deletedAccount" | "otherCustomer">) {
  return !order.deletedAccount && !order.otherCustomer;
}

/** The orders the person sees in Pedidos and in "Seu último pedido". */
export function myOrders(orders: Order[]) {
  return orders.filter(isMyOrder);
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
    !isMyOrder(order)
      ? order
      : {
          ...order,
          customer: { name: DELETED_NAME, phone: "" },
          // Etapa 58 (LGPD): only the bairro and the city of the address stay.
          address: "",
          ...(order.place ? { place: districtOnly(order.place) } : {}),
          deletedAccount: true,
        },
  );
}

/** The address with only the bairro and the city (Etapa 58). */
export function districtOnly(place: Place): Place {
  return {
    street: "",
    number: "",
    complement: "",
    district: place.district,
    city: place.city,
    reference: "",
  };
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

// Etapa 16 (seção 14.8): three separate accounts on the device. The customer's account is the
// one above; the conta de loja opens the Painel da loja; only the owner's e-mail opens the
// Painel da Zupt. Signing in or out of one never touches the others.

/** The owner's e-mail belongs only to the Painel da Zupt. */
export const OWNER_EMAIL_TAKEN = "Este e-mail é do Painel da Zupz.";
export const NOT_OWNER = "Este e-mail não tem acesso ao Painel da Zupz.";
export const STORE_EMAIL_TAKEN_SIGN_UP = "Este e-mail já tem conta. Toque em Entrar.";
export const STORE_EMAIL_TAKEN = "Este e-mail já tem conta.";

export function sameEmail(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** Entrar of the app or of the Painel da loja: the e-mail, then the owner's e-mail rule. */
export function signInEmailError(email: string) {
  return checkEmail(email) ?? (isOwnerEmail(email) ? OWNER_EMAIL_TAKEN : null);
}

/** Entrar (dono): a valid e-mail that is the owner's. */
export function ownerEmailError(email: string) {
  return checkEmail(email) ?? (isOwnerEmail(email) ? null : NOT_OWNER);
}

/** The stores of a conta de loja (by e-mail). */
export function storesOfAccount(catalog: Catalog, email: string): Store[] {
  return catalog.stores.filter((store) => sameEmail(store.ownerEmail, email));
}

/** Whether an e-mail already has a conta de loja: the example one, or one with a store. */
export function hasStoreAccount(catalog: Catalog, email: string) {
  return sameEmail(email, STORE_ACCOUNT_EMAIL) || storesOfAccount(catalog, email).length > 0;
}

/**
 * The conta de loja of a store kept on the device (seção 8). A store saved before Etapa 16 has
 * none and goes to the example conta de loja, so nothing disappears. An empty one is a store
 * whose conta this session cannot see (Etapa 98) and stays empty: before, it came back as the
 * example conta, and a second open tab took every such store for a change to save ("Não deu
 * para salvar", fonte da verdade 7.241).
 */
export function savedOwnerEmail(value: unknown): string {
  return typeof value === "string" ? value : STORE_ACCOUNT_EMAIL;
}

/**
 * The fields of Criar conta de loja (start "") and Minha conta (start = the account's e-mail):
 * the customer's checks, then the owner's e-mail and an e-mail of another conta de loja.
 */
export function storeAccountErrors(form: Profile, catalog: Catalog, start = "") {
  const errors = checkProfile(form);
  if (!errors.email) {
    if (isOwnerEmail(form.email)) errors.email = OWNER_EMAIL_TAKEN;
    else if (!sameEmail(form.email, start) && hasStoreAccount(catalog, form.email)) {
      errors.email = start ? STORE_EMAIL_TAKEN : STORE_EMAIL_TAKEN_SIGN_UP;
    }
  }
  return errors;
}

/**
 * Entrar (loja): the same account comes back with its data; another e-mail uses the example
 * conta de loja's data with the typed e-mail, like the app's Entrar.
 */
export function storeProfileAfterSignIn(current: Profile, email: string): Profile {
  const base = sameEmail(current.email, email) ? current : storeAccount;
  return { ...base, email: email.trim().toLowerCase() };
}

/** Saves Minha conta: changing the e-mail takes the stores along. */
export function saveStoreAccount(
  catalog: Catalog,
  current: Profile,
  next: Profile,
): { catalog: Catalog; profile: Profile } {
  const profile = { ...cleanProfile(next), email: next.email.trim().toLowerCase() };
  return {
    profile,
    catalog: {
      ...catalog,
      stores: catalog.stores.map((store) =>
        sameEmail(store.ownerEmail, current.email)
          ? { ...store, ownerEmail: profile.email }
          : store,
      ),
    },
  };
}

/**
 * Who used the app before Etapa 16: an owner signed in to the app goes into the Painel da
 * Zupt, and the app goes back to the example account (Marina). The owner's e-mail never
 * stays in the app's account.
 */
export function accountsAfterAreas(
  profile: Profile,
  signedIn: boolean,
  ownerSignedIn: boolean | undefined,
): { profile: Profile; signedIn: boolean; ownerSignedIn: boolean } {
  if (!isOwnerEmail(profile.email)) {
    return { profile, signedIn, ownerSignedIn: ownerSignedIn ?? false };
  }
  return {
    profile: customer,
    signedIn: ownerSignedIn === undefined ? true : signedIn,
    ownerSignedIn: ownerSignedIn ?? signedIn,
  };
}

/**
 * Where Entrar (loja), Entrar (dono) or Entrar (entregador) goes after signing in: the screen
 * that was opening, only inside its own area, never the sign-in screen itself.
 */
export function panelReturn(path: string | undefined, area: "/painel" | "/admin" | "/entregador") {
  if (!path || path.startsWith("//")) return area;
  const inside = path === area || path.startsWith(`${area}/`) || path.startsWith(`${area}?`);
  return inside && !path.startsWith(`${area}/entrar`) ? path : area;
}
