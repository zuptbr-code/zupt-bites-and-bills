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

/** The text under "Parabéns!": what to do next, by what the store already has. */
export function celebrationText(itemCount: number) {
  return itemCount > 0
    ? "Os clientes já podem ver a sua loja e fazer pedidos. Boas vendas!"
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
