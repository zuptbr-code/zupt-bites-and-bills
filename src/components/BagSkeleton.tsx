import { ArrowLeft } from "lucide-react";

const bar = "brilho rounded-full";
const round = "brilho size-11 shrink-0 rounded-full";

/**
 * Polimento 32 (pedido do dono, 24/12/2026): the bag while the banco answers (opened directly or
 * reloaded), in place of a blank screen, as the store page (Polimento 1), Sobre a loja (17) and
 * the item page (24) do. The same places as the bag, in light shapes with a shine.
 */
export function BagSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-sacola=""
      className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32"
    >
      <span className="sr-only">Carregando…</span>
      <div className="flex items-center gap-3 px-5 pt-5">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand/45"
        >
          <ArrowLeft className="size-5" strokeWidth={2.25} />
        </span>
        <div aria-hidden className="min-w-0 leading-tight">
          <p className="text-2xl font-bold">Sua sacola</p>
          <div className={`${bar} mt-[3px] h-4 w-32`} />
        </div>
      </div>

      <div aria-hidden className="px-5">
        <ul className="mt-2 divide-y divide-border border-b border-border">
          {[0, 1].map((line) => (
            <li
              key={line}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
            >
              <div className="brilho size-[62px] shrink-0 rounded-[14px]" />
              <div>
                <div className={`${bar} h-[18px] ${line === 0 ? "w-4/5" : "w-3/5"}`} />
                <div className={`${bar} mt-2 h-4 w-20`} />
              </div>
              <div className="flex items-center gap-2">
                <div className={round} />
                <div className={`${bar} h-5 w-5`} />
                <div className={round} />
              </div>
            </li>
          ))}
        </ul>
        <div className={`${bar} mt-4 h-5 w-44`} />

        <div className="brilho mt-5 h-[124px] rounded-3xl" />

        <div className="mt-5 space-y-4">
          {[0, 1].map((row) => (
            <div key={row} className="flex items-center gap-3">
              <div className="brilho size-11 shrink-0 rounded-2xl" />
              <div className="flex-1">
                <div className={`${bar} h-[18px] w-3/5`} />
                <div className={`${bar} mt-2 h-4 w-2/5`} />
              </div>
              <div className={`${bar} h-4 w-14`} />
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-3 border-t border-border pt-4">
          <div className="flex justify-between">
            <div className={`${bar} h-4 w-16`} />
            <div className={`${bar} h-4 w-20`} />
          </div>
          <div className="flex justify-between">
            <div className={`${bar} h-4 w-20`} />
            <div className={`${bar} h-4 w-16`} />
          </div>
          <div className="flex justify-between pt-1">
            <div className={`${bar} h-6 w-20`} />
            <div className={`${bar} h-6 w-28`} />
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="brilho h-[58px] w-full rounded-full" />
      </div>
    </div>
  );
}
