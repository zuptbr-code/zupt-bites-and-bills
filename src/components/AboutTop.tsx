import { Link } from "@tanstack/react-router";
import { ArrowLeft, Heart, Share2 } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

import { Picture } from "@/components/Picture";
import type { PreviewFrom } from "@/lib/preview";
import type { Store } from "@/lib/sample-data";
import { coverShift, topBarShows } from "@/lib/store-top";

// Of glass, like the store page (Polimento 2): the cover shows through them.
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand shadow-sm backdrop-blur-md";
// The buttons of the thin bar at the top, as on the store page (Polimento 2).
const topBarButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-brand active:bg-muted";

/**
 * Polimento 15 (pedido do dono, 23/12/2026): the cover goes up slower than the page, and the thin
 * bar shows at the top when the round buttons of the cover leave the screen, the same as on the
 * store page (Polimento 2, src/lib/store-top.ts). Once a frame, only while the page moves; with
 * less movement in the phone, the cover does not move.
 */
function useTopFollow(
  cover: RefObject<HTMLElement | null>,
  coverPhoto: RefObject<HTMLElement | null>,
) {
  const [barShown, setBarShown] = useState(false);
  useEffect(() => {
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let frame = 0;
    const follow = () => {
      frame = 0;
      const scrolled = window.scrollY;
      setBarShown(topBarShows(scrolled));
      const photo = coverPhoto.current;
      const height = cover.current?.offsetHeight ?? 0;
      if (photo) {
        const shift = still ? 0 : coverShift(scrolled, height);
        photo.style.transform = shift > 0 ? `translate3d(0, ${shift}px, 0)` : "";
      }
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(follow);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [cover, coverPhoto]);
  return barShown;
}

/**
 * Polimento 15: the top of Sobre a loja, as on the store page. The cover (going up slower) with
 * the round buttons Voltar, Compartilhar and the heart, and, once they leave the screen, the thin
 * bar at the top with Voltar, the store name, Compartilhar and the heart. In the prévia there is
 * no heart, as on the store page.
 */
export function AboutTop({
  store,
  from,
  favorite,
  onFavorite,
  onShare,
}: {
  store: Pick<Store, "slug" | "name" | "cover" | "alt">;
  from: PreviewFrom | null;
  /** Whether the store is one of the customer's favorites; null in the prévia (no heart). */
  favorite: boolean | null;
  onFavorite: () => void;
  onShare: () => void;
}) {
  const cover = useRef<HTMLDivElement>(null);
  const coverPhoto = useRef<HTMLDivElement>(null);
  const barShown = useTopFollow(cover, coverPhoto);
  const back = (className: string) => (
    <Link
      to="/loja/$slug"
      params={{ slug: store.slug }}
      search={from ? { previa: from } : {}}
      aria-label="Voltar"
      className={className}
    >
      <ArrowLeft className="size-5" strokeWidth={2.25} />
    </Link>
  );
  const share = (className: string) => (
    <button type="button" aria-label="Compartilhar a loja" onClick={onShare} className={className}>
      <Share2 className="size-5" strokeWidth={2.25} />
    </button>
  );
  const heart = (className: string) =>
    favorite === null ? null : (
      <button
        type="button"
        aria-label="Favoritar loja"
        aria-pressed={favorite}
        onClick={onFavorite}
        className={className}
      >
        <Heart
          className={`size-5 ${favorite ? "fill-primary text-primary" : ""}`}
          strokeWidth={2.25}
        />
      </button>
    );
  return (
    <>
      <div ref={cover} className="relative overflow-hidden">
        <div ref={coverPhoto} data-capa-movel="" className="will-change-transform">
          {/* Polimento 17: the cover waits on a light shape with a shine and comes in smoothly. */}
          <Picture
            src={store.cover}
            alt={store.alt}
            fetchPriority="high"
            frame="aspect-video w-full"
            className="object-cover"
          />
        </div>
        {/* While the thin bar shows, its buttons are the ones that work. */}
        <div
          aria-hidden={barShown || undefined}
          inert={barShown}
          className="absolute inset-x-5 top-5 flex justify-between"
        >
          {back(roundButton)}
          <div className="flex gap-3">
            {share(roundButton)}
            {heart(roundButton)}
          </div>
        </div>
      </div>

      {/* The thin bar at the top, once the round buttons of the cover left the screen. */}
      <div
        data-barra-fina=""
        aria-hidden={!barShown || undefined}
        inert={!barShown}
        className={`fixed top-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-b border-border bg-card/90 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-[translate,opacity] duration-200 ease-out motion-reduce:transition-none ${barShown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"}`}
      >
        <div className="flex h-14 items-center gap-1 px-2.5">
          {back(topBarButton)}
          <p className="min-w-0 flex-1 truncate px-1 text-[17px] font-bold">{store.name}</p>
          {share(topBarButton)}
          {heart(topBarButton)}
        </div>
      </div>
    </>
  );
}
