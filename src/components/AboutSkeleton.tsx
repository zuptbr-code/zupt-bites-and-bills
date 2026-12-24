import { ArrowLeft, Heart, Share2 } from "lucide-react";

import { Picture } from "@/components/Picture";
import type { SkeletonStore } from "@/components/StoreSkeleton";

const bar = "brilho rounded-full";
// Of glass, like the page (Polimento 15).
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand/45 shadow-sm backdrop-blur-md";

/**
 * Polimento 17 (pedido do dono, 23/12/2026): Sobre a loja while the banco answers the first time,
 * in place of "Carregando…", as the store page does (Polimento 1). The same places as the page,
 * in light shapes with a shine; from a link, the cover, the logo and the name of the store are
 * already there. In the prévia there is no heart, as on the page.
 */
export function AboutSkeleton({
  store,
  preview,
}: {
  store: SkeletonStore | undefined;
  preview: boolean;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-sobre=""
      className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28"
    >
      <span className="sr-only">Carregando…</span>
      <div className="relative overflow-hidden">
        {store?.cover ? (
          <Picture
            src={store.cover}
            alt={store.alt ?? ""}
            fetchPriority="high"
            frame="aspect-video w-full"
            className="object-cover"
          />
        ) : (
          <div className="brilho aspect-video w-full" />
        )}
        <div aria-hidden className="absolute inset-x-5 top-5 flex justify-between">
          <span className={roundButton}>
            <ArrowLeft className="size-5" strokeWidth={2.25} />
          </span>
          <span className="flex gap-3">
            <span className={roundButton}>
              <Share2 className="size-5" strokeWidth={2.25} />
            </span>
            {!preview && (
              <span className={roundButton}>
                <Heart className="size-5" strokeWidth={2.25} />
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="relative -mt-5 space-y-6 rounded-t-[28px] bg-card px-5 pt-6">
        <div>
          {store?.photo ? (
            <Picture
              src={store.photo}
              alt={store.name ? `Logo da ${store.name}` : ""}
              width={76}
              height={76}
              frame="relative -mt-16 mb-2 size-[76px] rounded-[22px] ring-4 ring-card"
              className="object-cover"
            />
          ) : (
            <div className="brilho relative -mt-16 mb-2 size-[76px] rounded-[22px] ring-4 ring-card" />
          )}
          {store?.name ? (
            <h1 className="text-[28px] leading-tight font-bold">{store.name}</h1>
          ) : (
            <div className={`${bar} mt-1 h-7 w-2/3`} />
          )}
          <div className={`${bar} mt-2.5 h-4 w-32`} />
          <div className={`${bar} mt-3 h-4 w-44`} />
          <div className={`${bar} mt-3 h-8 w-48`} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="rounded-3xl bg-background p-4">
              <div className="brilho size-9 rounded-full" />
              <div className={`${bar} mt-3.5 h-3.5 w-24`} />
              <div className={`${bar} mt-2.5 h-4 w-20`} />
            </div>
          ))}
        </div>

        <div>
          <div className={`${bar} h-5 w-40`} />
          <div className="-mx-5 mt-3 flex gap-3 overflow-hidden px-5">
            {[0, 1, 2].map((index) => (
              <div key={index} className="w-[136px] shrink-0">
                <div className="brilho size-[136px] rounded-3xl" />
                <div className={`${bar} mt-3 h-4 w-28`} />
                <div className={`${bar} mt-2.5 h-4 w-20`} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className={`${bar} h-5 w-28`} />
          <div className={`${bar} mt-3.5 h-4 w-4/5`} />
          <div className={`${bar} mt-3.5 ml-7 h-11 w-40`} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="brilho h-12 rounded-full" />
          <div className="brilho h-12 rounded-full" />
        </div>

        <div>
          <div className={`${bar} h-5 w-28`} />
          <ul className="mt-2">
            {[0, 1, 2, 3, 4, 5, 6].map((index) => (
              <li key={index} className="flex justify-between gap-3 px-3 py-3">
                <div className={`${bar} h-4 w-20`} />
                <div className={`${bar} h-4 w-28`} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* The place of "Ver cardápio" (Polimento 16), at the bottom. */}
      <div
        aria-hidden
        className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="brilho h-[58px] rounded-full" />
      </div>
    </div>
  );
}
