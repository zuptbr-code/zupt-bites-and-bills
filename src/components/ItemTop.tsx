import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

import { PhotoViewer } from "@/components/PhotoViewer";
import { Picture } from "@/components/Picture";
import type { MenuItem } from "@/lib/sample-data";
import { coverShift, topBarShows } from "@/lib/store-top";
import { bigPhotoOf } from "@/lib/upload";
import { ITEM_PHOTO, returnFrom } from "@/lib/vitrine";

// Of glass, like the round buttons of the store page (Polimento 2): the photo shows through it.
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand shadow-sm backdrop-blur-md";
// The buttons of the thin bar at the top, as on the store page (Polimento 2).
const topBarButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-brand active:bg-muted";

/**
 * Polimento 20 (pedido do dono, 24/12/2026): the photo goes up slower than the page, and the thin
 * bar shows at the top when the round Voltar leaves the screen, as on the store page and on Sobre
 * a loja (src/lib/store-top.ts). Once a frame, only while the page moves; with less movement in
 * the phone, the photo does not move.
 */
function useTopFollow(frame: RefObject<HTMLElement | null>, moving: RefObject<HTMLElement | null>) {
  const [barShown, setBarShown] = useState(false);
  useEffect(() => {
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let next = 0;
    const follow = () => {
      next = 0;
      const scrolled = window.scrollY;
      setBarShown(topBarShows(scrolled));
      const photo = moving.current;
      const height = frame.current?.offsetHeight ?? 0;
      if (photo) {
        const shift = still ? 0 : coverShift(scrolled, height);
        photo.style.transform = shift > 0 ? `translate3d(0, ${shift}px, 0)` : "";
      }
    };
    const onScroll = () => {
      if (next === 0) next = requestAnimationFrame(follow);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (next !== 0) cancelAnimationFrame(next);
    };
  }, [frame, moving]);
  return barShown;
}

/**
 * Polimento 19 (pedido do dono, 24/12/2026): the top of the item page, more modern.
 * - The photo is whole, in a square as wide as the page (at most 70% of the screen's height, for
 *   a phone lying down). A square photo fills it; a photo lying down or standing up shows whole,
 *   with the same photo, blurred, filling the rest of the square.
 * - The text of the page starts below the whole square: under its rounded corners, which go
 *   28 px over the top (as before), there is the blurred photo, not the photo itself.
 * - It waits on a light shape with a shine and comes in smoothly; a photo that does not open shows
 *   the Z drawing. An item without a photo shows the Z drawing in a lower band, as a store
 *   without a capa does.
 * - A light shade at the top lets the round Voltar button, of glass as on the store page, show on
 *   any photo.
 * The photo of the item tapped in the store still grows into this one (Polimento 4).
 * Polimento 21: when the store sent the photo after it, the big photo comes in over it, sharp.
 * Polimento 23: tapping the photo opens it in full screen (PhotoViewer).
 * Polimento 22: Voltar goes back with the photo shrinking into its place in the store.
 * Polimento 20: the photo goes up slower than the page and, once the round Voltar leaves the
 * screen, the thin bar shows at the top with Voltar and the item name.
 */
export function ItemTop({
  slug,
  item,
}: {
  slug: string;
  item: Pick<MenuItem, "id" | "photo" | "alt" | "name">;
}) {
  const photo = item.photo || undefined;
  const frame = useRef<HTMLDivElement>(null);
  const moving = useRef<HTMLDivElement>(null);
  const barShown = useTopFollow(frame, moving);
  const back = (className: string) => (
    <Link
      to="/loja/$slug"
      params={{ slug }}
      aria-label="Voltar para a loja"
      viewTransition
      resetScroll={false}
      onClick={() => returnFrom(item.id)}
      className={className}
    >
      <ArrowLeft className="size-5" strokeWidth={2.25} />
    </Link>
  );
  // As in Picture: a page opened straight from its address may keep the photo of the first page
  // load; this puts the saved photo in place.
  const blurred = useRef<HTMLImageElement>(null);
  // Polimento 21: the big photo, when the store sent one, comes in over the small one once it
  // arrives; until then (or if it does not open) the small one stays.
  const big = bigPhotoOf(photo);
  const sharp = useRef<HTMLImageElement>(null);
  const [sharpShown, setSharpShown] = useState(false);
  // Polimento 23: the photo in full screen.
  const [fullScreen, setFullScreen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  // Polimento 22: once the big photo is fully in, it is the one that shrinks on the way back.
  const [sharpLeads, setSharpLeads] = useState(false);
  useEffect(() => {
    if (!sharpShown) return setSharpLeads(false);
    const done = window.setTimeout(() => setSharpLeads(true), 400);
    return () => window.clearTimeout(done);
  }, [sharpShown]);
  useEffect(() => {
    setSharpShown(false);
    const image = sharp.current;
    if (!big || !image) return;
    if (image.getAttribute("src") !== big) image.setAttribute("src", big);
    else if (image.complete && image.naturalWidth > 0) setSharpShown(true);
  }, [big]);
  useEffect(() => {
    if (photo && blurred.current && blurred.current.getAttribute("src") !== photo) {
      blurred.current.setAttribute("src", photo);
    }
  }, [photo]);
  return (
    <div className="group/topo relative">
      {/* Polimento 20: the frame stays; the photo inside goes up slower than the page. */}
      <div ref={frame} className="relative overflow-hidden">
        {/* With a photo, 28 px more at the bottom: the text of the page goes over them (-mt-7). */}
        <div
          ref={moving}
          data-foto-do-topo=""
          data-foto-movel=""
          className={`relative isolate w-full overflow-hidden will-change-transform ${photo ? "pb-7" : ""}`}
        >
          <Picture
            src={photo}
            alt={item.alt}
            fetchPriority="high"
            frame={photo ? "aspect-square max-h-[70svh] w-full" : "aspect-video w-full"}
            className="object-contain"
            style={{ viewTransitionName: sharpLeads ? "none" : ITEM_PHOTO }}
          />
          {/* Polimento 21: the big photo, sharp on the best screens, in the same place. */}
          {big && (
            <img
              ref={sharp}
              src={big}
              alt=""
              aria-hidden
              data-foto-grande=""
              decoding="async"
              onLoad={() => setSharpShown(true)}
              style={{ viewTransitionName: sharpLeads ? ITEM_PHOTO : "none" }}
              className={`absolute inset-x-0 top-0 aspect-square max-h-[70svh] w-full object-contain transition-opacity duration-300 motion-reduce:transition-none ${sharpShown ? "opacity-100" : "opacity-0"}`}
              suppressHydrationWarning
            />
          )}
          {/* Polimento 23: tapping the photo opens it in full screen; not over the Z drawing. */}
          {photo && (
            <button
              ref={opener}
              type="button"
              aria-label="Ver a foto em tela cheia"
              data-abre-a-foto=""
              onClick={() => setFullScreen(true)}
              className="absolute inset-x-0 top-0 aspect-square max-h-[70svh] w-full cursor-zoom-in [-webkit-tap-highlight-color:transparent] group-has-[[role=img]]/topo:hidden"
            />
          )}
          {/* The same photo (downloaded once), blurred, behind it: it fills the square around a
            photo that is not square, and the 28 px under the text. Only for the eyes. */}
          {photo && (
            <img
              ref={blurred}
              src={photo}
              alt=""
              aria-hidden
              data-foto-desfocada=""
              className="absolute inset-0 -z-10 size-full scale-125 object-cover blur-2xl brightness-90"
              suppressHydrationWarning
            />
          )}
        </div>
      </div>
      {/* The light shade at the top; not over the Z drawing. */}
      {photo && (
        <div
          aria-hidden
          data-sombra-do-topo=""
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/25 to-transparent group-has-[[role=img]]/topo:hidden"
        />
      )}
      {/* While the thin bar shows, its Voltar is the one that works. */}
      <div aria-hidden={barShown || undefined} inert={barShown} className="absolute top-5 left-5">
        {back(roundButton)}
      </div>

      {/* Polimento 20: the thin bar at the top, once the round Voltar left the screen. */}
      <div
        data-barra-fina=""
        aria-hidden={!barShown || undefined}
        inert={!barShown}
        className={`fixed top-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-b border-border bg-card/90 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-[translate,opacity] duration-200 ease-out motion-reduce:transition-none ${barShown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"}`}
      >
        <div className="flex h-14 items-center gap-1 px-2.5">
          {back(topBarButton)}
          <p className="min-w-0 flex-1 truncate px-1 pr-3 text-[17px] font-bold">{item.name}</p>
        </div>
      </div>
      {fullScreen && photo && (
        <PhotoViewer
          src={big ?? photo}
          fallback={photo}
          alt={item.alt}
          title={item.name}
          onClose={() => {
            setFullScreen(false);
            // Back on the photo that opened it, for who uses the keyboard or a screen reader.
            requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </div>
  );
}
