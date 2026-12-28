// Etapa 73 (plano do fechamento final, pedido do dono em 28/12/2026): o aviso do pedido no
// celular do cliente, com o app fechado. As mesmas etapas e frases dos Avisos do app
// (`noticesFor`, em src/lib/orders.ts): aceito, pronto para buscar (só na retirada), saiu,
// chegou, entregue ou retirado, recusado e cancelado pela loja. Preparando não avisa, e o
// cancelado pelo próprio cliente também não. Sem nada de fora: o teste do app lê este arquivo.

/** What the aviso needs from the order (the row of public.orders). */
export type CustomerOrder = {
  number: number;
  status: string;
  data: {
    pickup?: boolean;
    courier?: { name?: string } | null;
    arrival?: string | null;
    refusalReason?: string | null;
    cancelReason?: string | null;
  } | null;
};

export type CustomerAviso = { title: string; body: string; url: string };

/**
 * The banco asks with the step the order reached; the function reads the order again and sends
 * only while it is still there. "Aceitar pedidos automático" can take it to Preparando at once:
 * the Aceito still goes.
 */
export function stillAt(asked: string, now: string) {
  return asked === now || (asked === "aceito" && now === "preparando");
}

/** The aviso of this step, or null when this step does not tell the customer. */
export function customerAviso(
  order: CustomerOrder,
  asked: string,
  storeName: string,
): CustomerAviso | null {
  const data = order.data ?? {};
  const n = order.number;
  const url = `/pedido/${n}`;
  const courier = data.courier?.name?.trim() || "O entregador";
  switch (asked) {
    case "aceito":
      return { title: "Pedido aceito", body: `A ${storeName} aceitou o pedido ${n}`, url };
    case "pronto":
      return data.pickup
        ? {
            title: "Seu pedido está pronto",
            body: `Pode buscar na ${storeName}. Diga o código do pedido na loja.`,
            url,
          }
        : null;
    case "saiu":
      return data.pickup
        ? null
        : {
            title: `${courier} saiu com o seu pedido`,
            body: data.arrival
              ? `Chega às ${data.arrival}. O código de entrega está no pedido.`
              : "O código de entrega está no pedido.",
            url,
          };
    case "chegou":
      return data.pickup
        ? null
        : {
            title: `${courier} chegou`,
            body: "Diga o código de entrega para receber o pedido.",
            url,
          };
    case "entregue":
      return {
        title: data.pickup ? "Pedido retirado" : "Pedido entregue",
        body: `Como foi a ${storeName}? Toque para dar uma nota.`,
        url: `/pedido/${n}/avaliar`,
      };
    case "recusado":
      return {
        title: "Pedido recusado",
        body: data.refusalReason?.trim() || `A ${storeName} não pôde aceitar o pedido ${n}`,
        url,
      };
    case "cancelado":
      // Only the store's cancel (with the reason) tells the customer: he cancelled the other.
      return data.cancelReason?.trim()
        ? {
            title: "Pedido cancelado",
            body: `${storeName} cancelou o pedido ${n}: ${data.cancelReason.trim()}`,
            url,
          }
        : null;
    default:
      return null;
  }
}
