import { isAnswered } from "@/lib/admin";
import type { Problem } from "@/lib/orders";

/**
 * "Resposta da Zupt" (customer, telas 9 and 10) or "Respondido pela Zupt" (store, tela 27):
 * shown once the Zupt answers the problem the customer reported (Etapa 13).
 */
export function ZuptAnswer({
  problem,
  title = "Resposta da Zupt",
  inside = false,
}: {
  problem: Problem | null;
  title?: string;
  /** Inside the store's "Problema relatado" card. */
  inside?: boolean;
}) {
  if (!problem || !isAnswered(problem)) return null;
  return (
    <section
      aria-label={title}
      className={`rounded-3xl p-[18px] ${inside ? "mt-3 bg-card" : "mt-5 bg-tint-mint"}`}
    >
      <h2 className="text-[17px] font-bold text-brand">{title}</h2>
      <p className="mt-1 text-base break-words">{problem.answer}</p>
    </section>
  );
}
