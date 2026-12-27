import { Link } from "@tanstack/react-router";
import type { MouseEvent, ReactNode } from "react";

import { Picture } from "@/components/Picture";
import { menuPrice } from "@/lib/cart";
import { wordsOf } from "@/lib/palavras";
import type { MenuItem } from "@/lib/sample-data";
import { ITEM_PHOTO } from "@/lib/vitrine";

/** The side of each photo of the strip, in pixels. */
const PHOTO_SIDE = 136;

/**
 * Polimento 4: names the photo of the item that is opening (only that one: a name is used once on
 * a page), so the browser grows it into the big photo of the item page.
 */
function nameOpeningPhoto(event: MouseEvent<HTMLElement>) {
  const photo = event.currentTarget.querySelector("img[data-foto-do-item]")?.parentElement;
  photo?.style.setProperty("view-transition-name", ITEM_PHOTO);
}

/**
 * Polimento 14 (pedido do dono, 23/12/2026): Fotos do cardápio on Sobre a loja. A strip of the
 * items' photos that moves sideways (the next photo peeks at the edge); a touch opens the item,
 * and its photo grows into the big photo of the item page, as in the store (Polimento 4). In the
 * prévia the items do not open, as in the store (seção 8). Etapa C2 (plano das telas do cliente):
 * a store of Mercado, Farmácia or Pet calls it "Fotos dos produtos".
 */
export function MenuPhotos({
  items,
  preview,
  category,
}: {
  items: MenuItem[];
  preview: boolean;
  /** The store's category; without it, the words of comida. */
  category?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="fotos-do-cardapio">
      <h2 id="fotos-do-cardapio" className="text-xl font-bold">
        {wordsOf(category).menuPhotos}
      </h2>
      <ul className="-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {items.map((item) => {
          const card: ReactNode = (
            <>
              <Picture
                src={item.photo}
                alt={item.alt}
                width={PHOTO_SIDE}
                height={PHOTO_SIDE}
                loading="lazy"
                frame="size-[136px] rounded-3xl"
                className="object-cover"
                data-foto-do-item=""
              />
              <span className="mt-2 line-clamp-2 text-[15px] leading-snug font-bold">
                {item.name}
              </span>
              <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">
                {menuPrice(item)}
              </span>
            </>
          );
          return (
            <li key={item.id} data-foto-cardapio="" className="w-[136px] shrink-0 snap-start">
              {preview ? (
                <div>{card}</div>
              ) : (
                <Link
                  to="/loja/$slug/$itemId"
                  params={{ slug: item.storeSlug, itemId: item.id }}
                  viewTransition
                  onClick={nameOpeningPhoto}
                  className="block rounded-3xl transition-[scale] duration-150 ease-out [-webkit-tap-highlight-color:transparent] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  {card}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
