import { storeNow } from "@/lib/catalog";
import type { Store } from "@/lib/sample-data";

/**
 * Polimento 11 (pedido do dono, 23/12/2026): on Sobre a loja, open or closed right now and when
 * that changes: "Aberta" with the green dot (Polimento 6) and "Fecha às 18:00", or "Fechada" and
 * "Abre amanhã às 08:00". The app's clock ticks every 30 s, so it changes by itself on time.
 * The server reads another time zone, so the hour is only drawn in the browser (`ready`).
 */
export function StoreNow({
  store,
  now,
  ready,
}: {
  store: Pick<Store, "open" | "openUntil" | "hours" | "status">;
  now: Date;
  ready: boolean;
}) {
  if (!ready) {
    return (
      <span
        aria-hidden
        data-agora-esperando=""
        className="brilho mt-3 block h-8 w-48 rounded-full"
      />
    );
  }
  const { open, text } = storeNow(store, now);
  return (
    <p
      data-agora={open ? "aberta" : "fechada"}
      className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1"
    >
      {open ? (
        <span className="flex h-8 shrink-0 items-center gap-2 rounded-full bg-tint-mint px-3.5 text-sm font-semibold text-brand">
          <span aria-hidden className="relative flex size-2.5">
            <span
              data-bolinha-pulsando=""
              className="pulsa absolute inset-0 rounded-full bg-success"
            />
            <span className="relative size-2.5 rounded-full bg-success" />
          </span>
          Aberta
        </span>
      ) : (
        <span className="flex h-8 shrink-0 items-center rounded-full bg-tint-pink px-3.5 text-sm font-semibold text-secondary-foreground">
          Fechada
        </span>
      )}
      {text && (
        <span data-quando="" className="text-[15px] font-semibold text-foreground">
          <span className="sr-only">. </span>
          {text}
        </span>
      )}
    </p>
  );
}
