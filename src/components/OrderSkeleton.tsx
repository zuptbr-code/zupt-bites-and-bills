import { ArrowLeft } from "lucide-react";

import { OrderTrack } from "@/components/OrderTrack";

const bar = "brilho rounded-full";
const greenBar = "brilho-no-verde rounded-full";

/**
 * Polimento 37 (pedido do dono, 25/12/2026): the order page while the banco answers (opened by a
 * link or reloaded), in place of "Carregando…", as the store, the item and the bag do. The same
 * places as the page: the green top with the number of the order, the Z still without pink, and
 * the white card in light shapes with a shine.
 */
export function OrderSkeleton({ numero }: { numero?: string }) {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-pedido=""
      className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-brand"
    >
      <span className="sr-only">Carregando…</span>
      <div aria-hidden className="px-5 pt-5 text-brand-foreground">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-brand-mid text-brand-foreground/60">
            <ArrowLeft className="size-5" strokeWidth={2.25} />
          </span>
          {numero ? (
            <p className="text-[17px] font-semibold">Pedido {numero}</p>
          ) : (
            <div className={`${greenBar} h-4 w-28`} />
          )}
        </div>
        <div className="mt-5 flex h-[47.5px] items-center">
          <div className={`${greenBar} h-9 w-64 max-w-full`} />
        </div>
        <div className="mt-1 flex h-[25.5px] items-center">
          <div className={`${greenBar} h-4 w-56 max-w-full`} />
        </div>
      </div>

      <div aria-hidden className="mt-4 pb-3">
        <OrderTrack step="aguardando" times={[]} sketch />
      </div>

      <div aria-hidden className="flex-1 rounded-t-[32px] bg-card px-5 pt-5 pb-8">
        <div className="mb-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <div className="brilho size-[54px] rounded-full" />
          <div>
            <div className={`${bar} h-[18px] w-3/5`} />
            <div className={`${bar} mt-2 h-4 w-2/5`} />
          </div>
          <div className="brilho size-12 rounded-full" />
        </div>
        <div className="brilho h-[108px] rounded-3xl" />
        <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <div className="brilho size-[54px] rounded-[16px]" />
          <div>
            <div className={`${bar} h-[18px] w-1/2`} />
            <div className={`${bar} mt-2 h-4 w-1/3`} />
          </div>
        </div>
        <div className="brilho mt-5 h-[52px] w-full rounded-full" />
      </div>
    </div>
  );
}
