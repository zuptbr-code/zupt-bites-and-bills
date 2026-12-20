import { formatBRL } from "@/lib/cart";
import type { OrderSplit } from "@/lib/orders";

/**
 * The split bill saved with an order (Resumo do pedido): each part, whether each friend already
 * paid it to you (versão 6) and the last line asked for. The first person is you.
 */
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
        {split.people.map((person, index) => (
          <div key={person.name} className="flex justify-between gap-3 text-base">
            <dt className="min-w-0 truncate">
              {person.name}
              {index > 0 && (
                <span
                  className={person.paid ? "font-semibold text-success" : "text-muted-foreground"}
                >
                  {" "}
                  · {person.paid ? "te pagou" : "falta te pagar"}
                </span>
              )}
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
