import { ArrowLeft, Heart, Search, Share2 } from "lucide-react";

import { NavSkeleton } from "@/components/NavSkeleton";
import { Picture } from "@/components/Picture";

/** What the drawing already knows of the store: from a link, the server read it in the banco. */
export type SkeletonStore = { name?: string; cover?: string; photo?: string; alt?: string };

const bar = "brilho rounded-full";
// Of glass, like the page (Polimento 2).
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand/45 shadow-sm backdrop-blur-md";

/**
 * Polimento 1 (pedido do dono, 23/12/2026): the store page while the banco answers the first
 * time, in place of "Carregando…". The same places as the page, in light shapes with a shine;
 * from a link, the cover, the logo and the name of the store are already there.
 *
 * Ajuste do teste no celular (a), 02/01/2027: `storeMode` draws the page as it is in the store mode
 * (docs/plano-so-pelo-link.md), the Início of the store: no arrow, and the menu at the bottom.
 */
export function StoreSkeleton({
  store,
  storeMode = false,
}: {
  store: SkeletonStore | undefined;
  storeMode?: boolean;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28"
    >
      <span className="sr-only">Carregando…</span>
      <div className="relative">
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
          {storeMode ? (
            <span />
          ) : (
            <span className={roundButton}>
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </span>
          )}
          <span className="flex gap-3">
            <span className={roundButton}>
              <Search className="size-5" strokeWidth={2.25} />
            </span>
            <span className={roundButton}>
              <Share2 className="size-5" strokeWidth={2.25} />
            </span>
            <span className={roundButton}>
              <Heart className="size-5" strokeWidth={2.25} />
            </span>
          </span>
        </div>
      </div>

      <div className="relative -mt-5 rounded-t-[28px] bg-card px-5 pt-6">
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
        <div className="flex items-start justify-between gap-3">
          {store?.name ? (
            <h1 className="min-w-0 text-[28px] leading-tight font-bold">{store.name}</h1>
          ) : (
            <div className={`${bar} mt-1 h-7 w-2/3`} />
          )}
          <div className={`${bar} h-8 w-20 shrink-0`} />
        </div>
        <div className={`${bar} mt-3 h-4 w-52`} />
        <div className={`${bar} mt-3 h-4 w-60`} />

        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-border py-4">
          {[0, 1, 2].map((index) => (
            <div key={index}>
              <div className={`${bar} h-5 w-20`} />
              <div className={`${bar} mt-2 h-3.5 w-14`} />
            </div>
          ))}
        </div>

        <div className="-mx-5 flex h-[52px] items-center gap-6 border-b border-border px-5">
          {["w-20", "w-16", "w-28"].map((width) => (
            <div key={width} className={`${bar} h-4 ${width}`} />
          ))}
        </div>

        <div className={`${bar} mt-6 h-5 w-28`} />
        <ul className="divide-y divide-border">
          {[0, 1, 2, 3].map((index) => (
            <li key={index} className="flex items-center justify-between gap-4 py-5">
              <div className="min-w-0 flex-1">
                <div className={`${bar} h-5 w-2/3`} />
                <div className={`${bar} mt-2.5 h-3.5 w-full`} />
                <div className={`${bar} mt-2 h-3.5 w-4/5`} />
                <div className={`${bar} mt-3 h-4 w-20`} />
              </div>
              <div className="brilho size-28 shrink-0 rounded-3xl" />
            </li>
          ))}
        </ul>
      </div>
      {storeMode && <NavSkeleton active="inicio" storeMode />}
    </div>
  );
}
