// "Parabéns, sua loja foi aprovada!" (pedido do dono, 22/12/2026): no Painel da loja, a loja
// que o dono aprovou mostra uma vez, em cada aparelho, a janela de parabéns. Tocar no botão
// fecha e ela não volta.

import { currentBanco, type Banco } from "./bancos";
import type { Store } from "./sample-data";

/** Where the device keeps the stores that already showed the congratulations. */
export function celebratedKey(banco: Banco = currentBanco()) {
  return `${banco.devicePrefix}:loja-aprovada`;
}

/** The first approved store that did not show the congratulations yet. */
export function storeToCelebrate(stores: Store[], seen: string[]): Store | undefined {
  return stores.find((store) => store.status === "aprovada" && !seen.includes(store.slug));
}

/**
 * The text under "Parabéns!": what to do next, by what the store already has. Etapa 112: with the
 * store's city not liberated or paused, the notice of the city (the one of the Painel da loja) in
 * place of "Os clientes já podem ver".
 */
export function celebrationText(itemCount: number, cityNotice: string | null = null) {
  if (itemCount > 0) {
    return cityNotice ?? "Os clientes já podem ver a sua loja e fazer pedidos. Boas vendas!";
  }
  return cityNotice
    ? `Agora é só cadastrar os itens com foto e preço. ${cityNotice}`
    : "Agora é só cadastrar os itens com foto e preço. Com o primeiro item, a loja aparece para os clientes.";
}

/** Reads the list kept on the device (anything odd counts as empty). */
export function readSeen(text: string | null): string[] {
  try {
    const value: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(value)
      ? value.filter((slug): slug is string => typeof slug === "string")
      : [];
  } catch {
    return [];
  }
}
