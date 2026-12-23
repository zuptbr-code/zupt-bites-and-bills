// Polimento 12 (pedido do dono, 23/12/2026): o resumo da loja em Sobre a loja (tela 33): quatro
// quadrinhos com o tempo de entrega, a taxa (ou as taxas por bairro), o pedido mínimo e as
// formas de pagamento. The same values as the store page (tela 3).
import { formatBRL, formatFee } from "./cart";
import { deliveryFor, districtFeeFor, paymentsText } from "./catalog";
import type { Store } from "./sample-data";

/** A row of "Taxa por bairro"; `mine` marks the bairro of the customer's address. */
export type DistrictRow = { district: string; fee: string; mine: boolean };

export type StoreSummaryValues = {
  minutes: string;
  fee: string;
  minimum: string;
  payments: string;
  /** Empty when the store has no bairro with its own fee. */
  districts: DistrictRow[];
};

export function storeSummary(
  store: Pick<Store, "minutes" | "deliveryCents" | "minOrderCents" | "payments" | "districtFees">,
  district: string | null | undefined,
): StoreSummaryValues {
  const own = districtFeeFor(store, district);
  const fees = store.districtFees ?? [];
  const districts =
    fees.length === 0
      ? []
      : [
          ...fees.map((one) => ({
            district: one.district,
            fee: formatFee(one.cents),
            mine: one === own,
          })),
          {
            district: "Outros bairros",
            fee: formatFee(store.deliveryCents),
            mine: Boolean(district?.trim()) && own === undefined,
          },
        ];
  return {
    minutes: `${store.minutes} min`,
    fee: formatFee(deliveryFor(store, district)),
    minimum: store.minOrderCents > 0 ? formatBRL(store.minOrderCents) : "Livre",
    payments: paymentsText(store),
    districts,
  };
}
