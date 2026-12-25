import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

const barButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-brand active:bg-muted";

/**
 * Polimento 45 (pedido do dono, 25/12/2026): on the order page, once the big title left the
 * screen, a thin glass bar at the top keeps Voltar, the number of the order and the step, as on the
 * store, the item and the bag. Hidden (and out of the way of screen readers) in the top.
 */
export function OrderTopBar({
  shown,
  numero,
  step,
}: {
  shown: boolean;
  numero: string;
  step: string;
}) {
  return (
    <div
      data-barra-fina=""
      aria-hidden={!shown || undefined}
      inert={!shown}
      className={`fixed top-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-b border-border bg-card/90 text-foreground pt-[env(safe-area-inset-top)] backdrop-blur-md transition-[translate,opacity,visibility] duration-200 ease-out motion-reduce:transition-none ${shown ? "translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-full opacity-0"}`}
    >
      <div className="flex h-14 items-center gap-1 px-2.5">
        <Link to="/pedidos" aria-label="Voltar" className={barButton}>
          <ArrowLeft className="size-5" strokeWidth={2.25} />
        </Link>
        <div className="min-w-0 flex-1 px-1 pr-3 leading-tight">
          <p className="truncate text-[17px] font-bold">Pedido {numero}</p>
          <p data-etapa-na-barra="" className="truncate text-[14px] text-muted-foreground">
            {step}
          </p>
        </div>
      </div>
    </div>
  );
}
