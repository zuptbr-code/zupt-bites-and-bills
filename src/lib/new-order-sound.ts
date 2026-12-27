// Som de pedido novo (Etapa 22, seção 14.8). The rules only: the sound itself is made by the
// screen (Web Audio, no music file), because the browser only lets it play after a touch.
import { arrivalToSee, type Order } from "./orders";

/** A short warning every 10 seconds while an order waits for the store. */
export const RING_EVERY_MS = 10_000;

/** The numbers of the store's orders in "Aguardando a loja". */
export function waitingNumbers(
  orders: Pick<Order, "number" | "storeSlug" | "status">[],
  slug: string,
) {
  return orders
    .filter((order) => order.storeSlug === slug && order.status === "aguardando")
    .map((order) => order.number);
}

/** Polimento 72: the store's pickups whose customer said Cheguei and the store did not see. */
export function arrivalNumbers(
  orders: Pick<
    Order,
    "number" | "storeSlug" | "status" | "pickup" | "arrivedAt" | "arrivalSeenAt"
  >[],
  slug: string,
) {
  return orders
    .filter((order) => order.storeSlug === slug && arrivalToSee(order))
    .map((order) => order.number);
}

export type SoundState = {
  /** The orders waiting for the store now. */
  waiting: string[];
  /** The "Som de pedido novo" switch of the store. */
  soundOn: boolean;
  /** There was already a touch on the panel since it opened (the browser needs one). */
  unlocked: boolean;
  /** The orders that were waiting when the store tapped Silenciar. */
  silenced: string[];
};

/** It rings while an order waits, the switch is on, the panel was touched and a waiting order was not silenced. */
export function shouldRing({ waiting, soundOn, unlocked, silenced }: SoundState) {
  return soundOn && unlocked && waiting.some((number) => !silenced.includes(number));
}

/** The banner "Toque para ativar o som de pedido novo": the switch is on and no touch yet. */
export function showSoundBanner({ soundOn, unlocked }: Pick<SoundState, "soundOn" | "unlocked">) {
  return soundOn && !unlocked;
}

/** "(2) Pedidos da Brasa | Zupt": the tab title with the waiting orders in front. */
export function titleWithCount(title: string, count: number) {
  const plain = title.replace(/^\(\d+\) /, "");
  return count > 0 ? `(${count}) ${plain}` : plain;
}
