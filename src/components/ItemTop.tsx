import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";

import { Picture } from "@/components/Picture";
import type { MenuItem } from "@/lib/sample-data";
import { ITEM_PHOTO } from "@/lib/vitrine";

// Of glass, like the round buttons of the store page (Polimento 2): the photo shows through it.
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand shadow-sm backdrop-blur-md";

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
 */
export function ItemTop({ slug, item }: { slug: string; item: Pick<MenuItem, "photo" | "alt"> }) {
  const photo = item.photo || undefined;
  // As in Picture: a page opened straight from its address may keep the photo of the first page
  // load; this puts the saved photo in place.
  const blurred = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (photo && blurred.current && blurred.current.getAttribute("src") !== photo) {
      blurred.current.setAttribute("src", photo);
    }
  }, [photo]);
  return (
    <div className="group/topo relative">
      {/* With a photo, 28 px more at the bottom: the text of the page goes over them (-mt-7). */}
      <div
        data-foto-do-topo=""
        className={`relative isolate w-full overflow-hidden ${photo ? "pb-7" : ""}`}
      >
        <Picture
          src={photo}
          alt={item.alt}
          fetchPriority="high"
          frame={photo ? "aspect-square max-h-[70svh] w-full" : "aspect-video w-full"}
          className="object-contain"
          style={{ viewTransitionName: ITEM_PHOTO }}
        />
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
      {/* The light shade at the top; not over the Z drawing. */}
      {photo && (
        <div
          aria-hidden
          data-sombra-do-topo=""
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/25 to-transparent group-has-[[role=img]]/topo:hidden"
        />
      )}
      <Link
        to="/loja/$slug"
        params={{ slug }}
        aria-label="Voltar para a loja"
        className={`absolute top-5 left-5 ${roundButton}`}
      >
        <ArrowLeft className="size-5" strokeWidth={2.25} />
      </Link>
    </div>
  );
}
