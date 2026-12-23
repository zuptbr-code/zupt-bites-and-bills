import { Bike, ChevronDown, Clock, ShoppingBag, Wallet, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";

import type { Store } from "@/lib/sample-data";
import { storeSummary } from "@/lib/store-summary";

/**
 * Polimento 12 (pedido do dono, 23/12/2026): on Sobre a loja, four tiles with the delivery time,
 * the fee, the minimum order and the ways to pay; with bairros of their own fee, "Taxa por
 * bairro" opens the list, with the customer's bairro marked.
 */
export function StoreSummary({
  store,
  district,
}: {
  store: Pick<Store, "minutes" | "deliveryCents" | "minOrderCents" | "payments" | "districtFees">;
  district: string | null | undefined;
}) {
  const summary = storeSummary(store, district);
  const [open, setOpen] = useState(false);
  const listId = useId();
  // The names stay on one line on a narrow phone, so the values of a row line up.
  const tiles: { icon: LucideIcon; label: string; value: string; after?: string }[] = [
    { icon: Clock, label: "Tempo de entrega", value: summary.minutes },
    { icon: Bike, label: "Taxa de entrega", value: summary.fee },
    { icon: ShoppingBag, label: "Pedido mínimo", value: summary.minimum },
    { icon: Wallet, label: "Pagamento", value: summary.payments, after: " na entrega" },
  ];
  return (
    <section aria-label="Resumo da loja">
      <dl className="grid grid-cols-2 gap-3">
        {tiles.map(({ icon: Icon, label, value, after }) => (
          <div key={label} data-quadrinho={label} className="rounded-3xl bg-background p-4">
            <span
              aria-hidden
              className="flex size-9 items-center justify-center rounded-full bg-tint-mint text-brand"
            >
              <Icon className="size-[18px]" strokeWidth={2} />
            </span>
            <dt className="mt-3 text-sm leading-snug text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-[17px] leading-snug font-bold">
              {value}
              {after && <span className="font-normal text-muted-foreground">{after}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {summary.districts.length > 0 && (
        <div className="mt-3 rounded-3xl bg-background">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((now) => !now)}
            className="flex h-12 w-full items-center justify-between gap-3 rounded-3xl px-4 text-[15px] font-bold"
          >
            Taxa por bairro
            <ChevronDown
              aria-hidden
              className={`size-5 text-brand transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
              strokeWidth={2.25}
            />
          </button>
          <ul id={listId} hidden={!open} className="px-2 pb-2">
            {summary.districts.map((row) => (
              <li
                key={row.district}
                data-bairro={row.district}
                className={`flex justify-between gap-3 rounded-2xl px-3 py-2 text-base ${row.mine ? "bg-tint-mint font-bold text-brand" : ""}`}
              >
                <span className="min-w-0 break-words">
                  {row.district}
                  {row.mine && " (seu bairro)"}
                </span>
                <span className="shrink-0">{row.fee}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
