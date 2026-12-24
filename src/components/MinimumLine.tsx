import { formatBRL } from "@/lib/cart";

/**
 * Polimento 5 (pedido do dono, 23/12/2026): while the order is under the store's minimum, the bag
 * bar says how much is still missing, with a line that fills up as the customer adds things.
 * Polimento 16: the same line on the bar of Sobre a loja.
 * Polimento 31: and in the bag, where the text also says the minimum, as before ("de R$ 20,00.").
 */
export function MinimumLine({
  missingCents,
  fill,
  minCents,
}: {
  missingCents: number;
  fill: number;
  minCents?: number;
}) {
  return (
    <div className="mb-2.5">
      <p role="status" className="text-center text-sm text-muted-foreground">
        Faltam <span className="font-bold text-foreground">{formatBRL(missingCents)}</span> para o
        pedido mínimo
        {minCents !== undefined && <> de {formatBRL(minCents)}.</>}
      </p>
      <span aria-hidden className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
        <span
          data-linha-do-minimo=""
          className="enche block h-full rounded-full bg-primary transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${Math.round(fill * 1000) / 10}%` }}
        />
      </span>
    </div>
  );
}
