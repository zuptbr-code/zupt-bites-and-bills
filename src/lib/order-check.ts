// Etapa 56 (S2, plano do banco): fazer o pedido com as mesmas regras no app e no servidor.
// The app checks the bag with this before sending it, and the server (the Edge Function
// "pedido", supabase/functions/pedido) runs this same code again with the catalog of the banco
// and the clock of the server, so the price never comes from the phone.
import { addressLine } from "./addresses";
import {
  cartLines,
  cartTotals,
  cleanPayment,
  isCardKind,
  PICKUP,
  picksUp,
  type Cart,
  type Payment,
  type Split,
} from "./cart";
import {
  acceptedMethods,
  canOrderItem,
  cardKindsOf,
  getStore,
  withHours,
  type Catalog,
} from "./catalog";
import { newOrder, PICKUP_ADDRESS, type Order } from "./orders";
import { bagCityProblem, cityLabel, type BagCityProblem, type City, type CityRow } from "./cidades";
import type { Address } from "./sample-data";

/** What the phone sends to make an order: the bag and the choices, never a price. */
export type PlaceInput = {
  cart: Cart;
  notes: Record<string, string>;
  /** Null only when the customer picks up at the store (Polimento 67). */
  address: Address | null;
  payment: Payment;
  split: Split;
  /** Polimento 67: "Retirar na loja" chosen in the bag. */
  pickup?: boolean;
};

/** What goes to the server: the address goes by its id, and the server reads it in the banco. */
export type PlaceSent = Omit<PlaceInput, "address"> & { addressId?: string };

/** Why an order cannot be made now. */
export const placeProblems = [
  "sacola-vazia",
  "loja-fechada",
  "pedido-minimo",
  "forma-de-pagamento",
  "item-indisponivel",
  "loja-nao-aprovada",
  "endereco",
  "entre-na-conta",
  "celular",
  "retirada",
  // Etapa 112 (docs/plano-cidades.md): delivery to an address in another city.
  "outra-cidade",
] as const;
export type PlaceProblem = (typeof placeProblems)[number];

/** What the bag shows when the server does not make the order. */
export const placeProblemText: Record<PlaceProblem, string> = {
  "sacola-vazia": "A sacola está vazia.",
  "loja-fechada": "A loja fechou. Dá para pedir quando ela abrir.",
  "pedido-minimo": "Falta para o pedido mínimo da loja.",
  "forma-de-pagamento": "A loja não aceita mais essa forma de pagamento. Escolha outra.",
  "item-indisponivel": "Um item da sacola acabou. Tire da sacola para pedir.",
  "loja-nao-aprovada": "Esta loja não está recebendo pedidos.",
  endereco: "Não achamos o endereço de entrega. Escolha o endereço de novo.",
  "entre-na-conta": "Entre na sua conta para fazer o pedido.",
  celular: "Confirme o seu celular por código para fazer o pedido.",
  retirada: "Esta loja não está aceitando retirada agora. Escolha a entrega.",
  "outra-cidade": "Esta loja não entrega na cidade deste endereço.",
};

export type PlaceResult = { order: Order } | { problem: PlaceProblem };

/**
 * Etapa 112 (D5, D6): the notice of the bag when the cities stop the order. The store's city not
 * liberated: the same words as the server's; delivery to another city: that city by name.
 */
export function bagCityText(problem: BagCityProblem) {
  if (problem.kind === "loja") return placeProblemText["loja-nao-aprovada"];
  if (problem.kind === "outra-cidade")
    return `Esta loja não entrega em ${cityLabel(problem.city)}.`;
  return "Escolha a cidade do endereço para fazer o pedido.";
}

/**
 * Etapa 112 (docs/plano-cidades.md): the cities of the banco and the list of the cities of Brazil.
 * The server has both; the app, the list only when it read it (a city it cannot know yet is left
 * to the server). No city in the banco (or a banco without the cities): no check, as before.
 */
export type PlaceCities = { rows: readonly CityRow[]; list: readonly City[] | null };

const noCities: PlaceCities = { rows: [], list: null };

/**
 * The order the bag makes now, with the prices of the catalog, or why it cannot be made. The
 * catalog and the regra geral must be the current ones (setCurrentCatalog and
 * setCurrentGeneral), because the price rules read them. The number and the delivery code are
 * given by the banco.
 */
export function placeCheck(
  input: PlaceInput,
  catalog: Catalog,
  customer: { name: string; phone: string },
  now: Date,
  cities: PlaceCities = noCities,
): PlaceResult {
  const shown = withHours(catalog, now);
  const { cart, address } = input;
  const store = cart.storeSlug ? getStore(cart.storeSlug, shown) : undefined;
  // Polimento 67: picking up needs the store to accept it, and no address; delivery needs one.
  if (input.pickup && !picksUp(store, true)) return { problem: "retirada" };
  const pickup = picksUp(store, input.pickup === true);
  if (!pickup && !address) return { problem: "endereco" };
  const totals = cartTotals(cart, pickup ? PICKUP : address?.district);
  if (!cart.storeSlug || totals.count === 0) return { problem: "sacola-vazia" };
  if (store?.status !== "aprovada") return { problem: "loja-nao-aprovada" };
  // Etapa 112: a store of a city not liberated (or paused) takes no new order (D4); delivery only
  // in the store's city, picking up from anywhere (D5).
  const city = bagCityProblem({ store, address, pickup, rows: cities.rows, list: cities.list });
  if (city?.kind === "loja") return { problem: "loja-nao-aprovada" };
  if (city) return { problem: "outra-cidade" };
  if (!store.open) return { problem: "loja-fechada" };
  if (totals.missingForMinimumCents > 0) return { problem: "pedido-minimo" };
  // Etapa 22: only a way the store accepts.
  if (!acceptedMethods(store).includes(input.payment.method)) {
    return { problem: "forma-de-pagamento" };
  }
  // Ideia 6: a kind of card the store's maquininha does not take is refused too (an app from
  // before sends Cartão without the kind, and goes as before).
  const card = input.payment.card;
  if (input.payment.method === "cartao" && card !== undefined) {
    if (!isCardKind(card) || !cardKindsOf(store).includes(card)) {
      return { problem: "forma-de-pagamento" };
    }
  }
  if (cartLines(cart).some((line) => !canOrderItem(line.item, shown))) {
    return { problem: "item-indisponivel" };
  }
  const order = newOrder({
    number: "0",
    cart,
    notes: input.notes,
    // Polimento 67: picking up, the order goes without the address of the customer.
    address: pickup || !address ? PICKUP_ADDRESS : addressLine(address),
    // Etapa 28: the full address goes with the order, frozen.
    ...(pickup || !address
      ? { pickup: true }
      : {
          place: {
            street: address.street,
            number: address.number,
            complement: address.complement,
            district: address.district,
            city: address.city,
            reference: address.reference,
          },
        }),
    payment: cleanPayment(input.payment),
    now,
    code: "",
    split: input.split,
    customer,
  });
  return order ? { order } : { problem: "sacola-vazia" };
}
