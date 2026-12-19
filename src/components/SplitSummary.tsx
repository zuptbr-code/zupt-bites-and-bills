import { formatBRL } from "@/lib/cart";
import type { OrderSplit } from "@/lib/orders";

/** The split bill saved with an order: who paid by Pix and the last line asked for. */
export function SplitSummary({
  split,
  footer,
}: {
  split: OrderSplit;
  footer: { label: string; cents: number };
}) {
  return (
    <section className="mt-5 rounded-3xl bg-tint-pink p-[18px]">
      <h2 className="text-[17px] font-bold">Conta rachada</h2>
      <dl className="mt-2 space-y-1.5">
        {split.people.map((person) => (
          <div key={person.name} className="flex justify-between gap-3 text-base">
            <dt className="min-w-0 truncate">
              {person.name}{" "}
              <span
                className={person.paid ? "font-semibold text-success" : "text-muted-foreground"}
              >
                · {person.paid ? "pago no Pix" : "na entrega"}
              </span>
            </dt>
            <dd className="shrink-0 font-bold">{formatBRL(person.totalCents)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-secondary-foreground/15 pt-2 text-[17px] font-bold">
          <dt>{footer.label}</dt>
          <dd>{formatBRL(footer.cents)}</dd>
        </div>
      </dl>
    </section>
  );
}
