// Etapa F2 da finalização (contraprova da finalização, B5): os exemplos só no banco de teste.
// No banco de verdade, o app começa vazio e mostra só o que está no banco: nenhum endereço,
// busca, loja, pedido, aviso, entregador, Pix ou conta de exemplo.
import { emptyProfile } from "./account";
import { currentBanco, type Banco } from "./bancos";
import type { Catalog } from "./catalog";
import type { Couriers } from "./courier";
import type { OwnerSettings } from "./finance";

/** Whether this banco starts with the examples: only the banco de teste. */
export function examplesOn(banco: Banco = currentBanco()) {
  return banco.kind === "teste";
}

/** A catalog with no store, item or courier. */
export const emptyCatalog: Catalog = { stores: [], items: [], couriers: {} };

/** The courier app with no account, link, request or payment. */
export const noCouriers: Couriers = {
  accounts: [],
  session: null,
  links: [],
  requests: [],
  payments: [],
};

/**
 * The owner's Configurações before the owner saves them: no Pix and no receiver (the store
 * does not see an example key); day 10, as in the examples, until the owner changes it.
 */
export const noOwnerSettings: OwnerSettings = { pixKey: "", receiver: "", dueDay: 10 };

/** The profiles of an app with no example account. */
export const noProfile = emptyProfile;
