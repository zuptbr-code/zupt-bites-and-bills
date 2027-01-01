import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bike,
  Check,
  Clock,
  Heart,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useFeeDistrict, useStoreCityOpen } from "@/components/useCityStores";
import { addButton, formatBRL, formatFee, itemCount, menuPrice } from "@/lib/cart";
import { type MenuItem, type Store } from "@/lib/sample-data";
import {
  canOrderItem,
  deliveryFor,
  getStore,
  itemsOfStore,
  menuGroups,
  storeNextChange,
  storeShows,
} from "@/lib/catalog";
import { searchStore } from "@/lib/search";
import { wordsOf } from "@/lib/palavras";
import { MIN_RATINGS, newStoreText, reviewsText } from "@/lib/sales";
import { MinimumLine } from "@/components/MinimumLine";
import { BottomNav } from "@/components/BottomNav";
import { useStoreMode, useStoreOpened } from "@/components/StoreMode";
import { storePageBack } from "@/lib/modo-da-loja";
import { ItemBadge } from "@/components/ItemBadge";
import { Picture } from "@/components/Picture";
import { useShareStore } from "@/components/useShareStore";
import { opensText, todayText } from "@/lib/hours";
import { PREVIEW_FROM_ADMIN, previewFrom, type PreviewFrom } from "@/lib/preview";
import { readLinkOnServer } from "@/lib/link-da-loja";
import { coverShift, tabsScrollTo, tabsStuck, topBarShows } from "@/lib/store-top";
import { ITEM_PHOTO, RETURN_NAME_MS, returningItem, takeReturning } from "@/lib/vitrine";
import {
  BAG_JUMP_DELAY_MS,
  BUZZ_MS,
  JUMP_FRAMES,
  JUMP_MS,
  flightTo,
  minimumFill,
  takeBagJump,
} from "@/lib/por-na-sacola";
import { imageMeta, linkImage } from "@/lib/head";

export const Route = createFileRoute("/loja/$slug")({
  // "?previa=painel" (store panel, tela 3) or "?previa=zupt" (Painel da Zupt, tela 42): the store
  // as the customers see it.
  validateSearch: z.object({ previa: z.string().optional().catch(undefined) }),
  // The store is looked up on the screen too: stores made in this tab only exist there. The page
  // made on the server (a link opened directly, WhatsApp, Google) reads the name in the banco of
  // the address (fechamento, Etapa 3).
  loader: async ({ params }) => {
    const read = await readLinkOnServer(params.slug);
    return { store: read.done ? (read.store ?? undefined) : getStore(params.slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData?.store)
      return { meta: [{ title: "Loja | Zupz" }, { name: "robots", content: "noindex" }] };
    const { store } = loaderData;
    const title = `${store.name} | Zupz`;
    const text = `Peça em ${store.name} pelo Zupz: ${store.kind.toLowerCase()}, entrega em ${store.minutes} min.`;
    return {
      meta: [
        { title },
        { name: "description", content: text },
        { property: "og:title", content: title },
        { property: "og:description", content: text },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        // Etapa 74: the link of the store shows its capa (or its logo).
        ...imageMeta(linkImage([store.cover, store.photo], store.name)),
      ],
    };
  },
  component: StorePage,
  notFoundComponent: () => (
    <ScreenNotFound title="Loja não encontrada" text="Esta loja não está no Zupz." />
  ),
  errorComponent: ScreenError,
});

// Polimento 2 (pedido do dono, 23/12/2026): the round buttons of the cover are of glass, the
// photo shows through them.
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand shadow-sm backdrop-blur-md";
// Polimento 2: the buttons of the thin bar at the top.
const topBarButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full text-brand active:bg-muted";

/** "Voltar": to the Início, or to the panel the preview was opened from. */
function BackLink({
  store,
  from,
  className,
}: {
  store: Store;
  from: PreviewFrom | null;
  className: string;
}) {
  const arrow = <ArrowLeft className="size-5" strokeWidth={2.25} />;
  if (from === PREVIEW_FROM_ADMIN) {
    return (
      <Link
        to="/admin/lojas/$loja"
        params={{ loja: store.slug }}
        aria-label="Voltar"
        className={className}
      >
        {arrow}
      </Link>
    );
  }
  if (from !== null) {
    return (
      <Link
        to="/painel/$slug/dados"
        params={{ slug: store.slug }}
        aria-label="Voltar"
        className={className}
      >
        {arrow}
      </Link>
    );
  }
  return (
    <Link to="/" aria-label="Voltar" className={className}>
      {arrow}
    </Link>
  );
}

/**
 * Polimento 4: names the photo of the item that is opening (only that one: a name is used once on
 * a page), so the browser grows it into the big photo of the item page.
 */
function nameOpeningPhoto(row: Element | null) {
  // Polimento 22: the photo that came back a moment ago lets go of the name first.
  for (const named of document.querySelectorAll<HTMLElement>("[data-foto-que-voltou]")) {
    named.style.removeProperty("view-transition-name");
    named.removeAttribute("data-foto-que-voltou");
  }
  const photo = row?.querySelector("img[data-foto-do-item]")?.parentElement;
  photo?.style.setProperty("view-transition-name", ITEM_PHOTO);
}

/**
 * Polimento 22 (7.56): back from the page of an item (Voltar, or after "Adicionar"), its photo in
 * the list is the place where the big photo shrinks into. The page shows the item, in the middle
 * of the screen when it can. The name is let go once the way back is over.
 */
function useReturningPhoto() {
  useLayoutEffect(() => {
    const itemId = takeReturning();
    if (!itemId) return;
    const link = [...document.querySelectorAll("li a[href]")].find((anchor) =>
      anchor.getAttribute("href")?.endsWith(`/${itemId}`),
    );
    // The way back does not take the page to the top (resetScroll): the page goes to the item,
    // or to the top when the item is not in the list anymore.
    if (!link) return window.scrollTo(0, 0);
    const row = link.getBoundingClientRect();
    window.scrollTo(
      0,
      Math.max(0, window.scrollY + row.top - window.innerHeight / 2 + row.height / 2),
    );
    const photo = link.querySelector("img[data-foto-do-item]")?.parentElement;
    if (!photo) return;
    photo.style.setProperty("view-transition-name", ITEM_PHOTO);
    photo.setAttribute("data-foto-que-voltou", "");
    window.setTimeout(() => {
      photo.style.removeProperty("view-transition-name");
      photo.removeAttribute("data-foto-que-voltou");
    }, RETURN_NAME_MS);
  }, []);
}

/**
 * Polimento 26 (pedido do dono, 24/12/2026): back from "Adicionar" on the item page, the bag bar
 * slides up when it was the first item, and the bag count gives the little jump of the "+", once
 * the photo made its way back. No jump for people who turned off the animations in the phone.
 */
function useBagJump(riseBar: () => void) {
  useEffect(() => {
    const jump = takeBagJump();
    if (!jump) return;
    if (jump.first) riseBar();
    if (stillScreen()) return;
    // No clearing on cleanup: StrictMode runs this twice and the second run finds nothing.
    window.setTimeout(() => {
      document
        .querySelector("[data-barra-sacola] [data-sacola-contador]")
        ?.animate(JUMP_FRAMES, { duration: JUMP_MS, easing: "ease-out" });
    }, BAG_JUMP_DELAY_MS);
  }, [riseBar]);
}

/** Whether the person turned off the animations in the phone. */
const stillScreen = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/**
 * Polimento 5 (pedido do dono, 23/12/2026): the item went into the bag. The "+" gives a little
 * jump, the phone vibrates lightly (where the phone lets a site do it: not on the iPhone) and a
 * copy of the item's photo flies to the round count of the bag bar. No movement for people who
 * turned off the animations in the phone.
 */
function celebrateAdd(button: HTMLElement) {
  if ("vibrate" in navigator) navigator.vibrate(BUZZ_MS);
  if (stillScreen()) return;
  button.animate(JUMP_FRAMES, { duration: JUMP_MS, easing: "ease-out" });
  const row = button.closest("li");
  const photo =
    row?.querySelector("img[data-foto-do-item]")?.parentElement ??
    row?.querySelector('[role="img"]');
  if (!photo) return;
  const from = photo.getBoundingClientRect();
  // After the screen shows the item in the bag: the bar may have just appeared.
  requestAnimationFrame(() => flyToBag(photo, from));
}

/**
 * Polimento 5: the copy of the photo is thrown: it goes up a little and falls into the count of the
 * bag bar, like a ball (sideways at the same speed, falling faster and faster).
 */
function flyToBag(photo: Element, from: DOMRect) {
  const count = document.querySelector("[data-sacola-contador]");
  const bar = count?.closest("[data-barra-sacola]");
  if (!count || !bar) return;
  const to = count.getBoundingClientRect();
  // A bar still sliding up: the photo goes to where the bar stops.
  const moving = getComputedStyle(bar).transform;
  const rising = moving && moving !== "none" ? new DOMMatrixReadOnly(moving).m42 : 0;
  const path = flightTo(from, {
    left: to.left,
    top: to.top - rising,
    width: to.width,
    height: to.height,
  });
  if (!path) return;
  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("data-foto-voando", "");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    zIndex: "60",
    pointerEvents: "none",
  });
  const copy = photo.cloneNode(true) as HTMLElement;
  copy.removeAttribute("role");
  copy.removeAttribute("aria-label");
  copy.querySelector("img")?.removeAttribute("data-foto-do-item");
  copy.style.removeProperty("view-transition-name");
  Object.assign(copy.style, { width: "100%", height: "100%", transformOrigin: "0 0" });
  ghost.append(copy);
  document.body.append(ghost);
  const timing = { duration: 620, fill: "forwards" as const };
  ghost.animate([{ transform: "translateX(0)" }, { transform: `translateX(${path.x}px)` }], {
    ...timing,
    easing: "linear",
  });
  ghost.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0.3 }], timing);
  const halfway = (1 + path.scale) / 2;
  const flight = copy.animate(
    [
      {
        transform: "translateY(0) scale(1)",
        borderRadius: "1.5rem",
        easing: "cubic-bezier(0.5, 1, 0.89, 1)",
      },
      {
        transform: `translateY(-36px) scale(${halfway})`,
        offset: 0.3,
        easing: "cubic-bezier(0.11, 0, 0.5, 0)",
      },
      { transform: `translateY(${path.y}px) scale(${path.scale})`, borderRadius: "50%" },
    ],
    timing,
  );
  void flight.finished.then(
    () => ghost.remove(),
    () => ghost.remove(),
  );
}

/**
 * Polimento 3 (pedido do dono, 23/12/2026): live tabs. The pink line slides from tab to tab, the
 * tabs bar scrolls by itself so the marked tab is in view, and a light shadow shows under the
 * tabs while they are stuck at the top.
 */
function StoreTabs({
  tabs,
  active,
  onOpen,
  navRef,
  label,
}: {
  tabs: string[];
  active: number;
  onOpen: (index: number) => void;
  navRef: RefObject<HTMLElement | null>;
  /** Etapa C2: the name of the tabs for the screen reader, by the store's category. */
  label: string;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const activeNow = useRef(active);
  // Where the pink line is. Until it is measured, the marked tab shows its own line.
  const [line, setLine] = useState<{ left: number; width: number } | null>(null);
  const [stuck, setStuck] = useState(false);
  const tabsKey = tabs.join("\n");

  const place = useCallback(() => {
    const button = buttons.current[activeNow.current];
    if (!button) return;
    const left = button.offsetLeft;
    const width = button.offsetWidth;
    setLine((old) => (old && old.left === left && old.width === width ? old : { left, width }));
  }, []);

  // Before the screen is painted, so the line never shows in two places.
  useLayoutEffect(() => {
    activeNow.current = active;
    place();
  }, [place, active, tabsKey]);

  // The line follows the tabs when their size changes (a font that arrives, the phone turned).
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(place);
    for (const button of buttons.current) if (button) observer.observe(button);
    return () => observer.disconnect();
  }, [place, tabsKey]);

  // The tabs bar scrolls by itself, so the marked tab is in its middle (when the tabs do not fit).
  const first = useRef(true);
  useEffect(() => {
    const nav = navRef.current;
    const button = buttons.current[active];
    if (!nav || !button) return;
    const left = tabsScrollTo(
      button.offsetLeft,
      button.offsetWidth,
      nav.clientWidth,
      nav.scrollWidth,
    );
    const still =
      first.current || (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
    first.current = false;
    if (Math.abs(nav.scrollLeft - left) >= 1) {
      nav.scrollTo({ left, behavior: still ? "auto" : "smooth" });
    }
  }, [active, navRef, tabsKey]);

  // The shadow while the tabs are stuck at the top. Once a frame, only while the page moves.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const nav = navRef.current;
      if (!nav) return;
      const stickyTop = Number.parseFloat(getComputedStyle(nav).top) || 0;
      setStuck(tabsStuck(nav.getBoundingClientRect().top, stickyTop));
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [navRef]);

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className={`sticky top-[calc(env(safe-area-inset-top)+56px)] z-10 -mx-5 flex gap-6 overflow-x-auto border-b border-border bg-card px-5 transition-shadow duration-200 motion-reduce:transition-none ${stuck ? "shadow-[0_6px_12px_-8px_rgb(0_0_0/0.25)]" : ""}`}
    >
      {tabs.map((tab, index) => (
        <button
          key={tab}
          ref={(button) => {
            buttons.current[index] = button;
          }}
          type="button"
          aria-current={active === index ? "true" : undefined}
          onClick={() => onOpen(index)}
          className={`h-[52px] shrink-0 border-b-[3px] px-0.5 text-[17px] whitespace-nowrap ${active === index ? `font-bold text-foreground ${line ? "border-transparent" : "border-primary"}` : "border-transparent font-medium text-muted-foreground"}`}
        >
          {tab}
        </button>
      ))}
      {line && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[3px] bg-primary transition-[transform,width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: line.width, transform: `translateX(${line.left}px)` }}
        />
      )}
    </nav>
  );
}

function StorePage() {
  const { slug } = Route.useParams();
  const { previa } = Route.useSearch();
  const from = previewFrom(previa);
  const preview = from !== null;
  const { ready, catalog } = useApp();
  const store = getStore(slug, catalog);
  // Etapa 112 (D5): the page opens while the store's city is liberated; blank while reading.
  const cityOpen = useStoreCityOpen(store);
  // Customers only see an approved store with at least one item (seção 8); the preview
  // opens in any case.
  const hidden = !store || (!preview && !storeShows(store, catalog));
  if (hidden || (!preview && cityOpen !== true)) {
    return ready && (hidden || cityOpen === false) ? (
      <ScreenNotFound title="Loja não encontrada" text="Esta loja não está no Zupz." />
    ) : (
      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />
    );
  }
  return <StoreScreen store={store} from={from} />;
}

function StoreScreen({ store, from }: { store: Store; from: PreviewFrom | null }) {
  const preview = from !== null;
  // Etapa 115 (docs/plano-so-pelo-link.md): the link of a "Loja só pelo link" starts the store
  // mode; another store ends it (D7). In the store mode this page is the Início: no arrow to the
  // Início, and the bottom bar (Início, Pedidos and Perfil) under the bag.
  useStoreOpened(store, preview);
  const mode = useStoreMode();
  const home = !storePageBack(mode, store.slug, preview);
  const { cart, totals, add, favorites, toggleFavorite, catalog } = useApp();
  // Etapa 112: the bairro counts for the fee only in the store's city.
  const district = useFeeDistrict(store);
  const navigate = useNavigate();
  const share = useShareStore();
  const now = clockNow();
  const today = todayText(store.hours, now);
  // Polimento 6: a closed store says when it opens again, when the hours tell.
  const opensAt = store.open ? null : storeNextChange(store, now);
  const items = itemsOfStore(store.slug, catalog);
  // Each item shows once, in its section (pedido do dono, 23/12/2026).
  const groups = menuGroups(store.slug, catalog);
  const tabs = groups.map((group) => group.title);
  const tabCount = tabs.length;
  // Polimento 5: the bag bar slides up when the first item goes in, and shows what is still
  // missing for this store's minimum order.
  const [barRises, setBarRises] = useState(false);
  const minimumShows =
    !preview && cart.storeSlug === store.slug && totals.missingForMinimumCents > 0;

  const favorite = favorites.includes(store.slug);
  const [searching, setSearching] = useState(false);
  const [term, setTerm] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const found = term.trim() ? searchStore(store.slug, term) : null;
  const [active, setActive] = useState(0);
  // The tab the person tapped, while the page goes to its section (up or down the page).
  const chosen = useRef<{ index: number; up: boolean } | null>(null);
  const tabsBar = useRef<HTMLElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const coverPhoto = useRef<HTMLDivElement>(null);
  const [barShown, setBarShown] = useState(false);
  // Polimento 22: back from an item, its photo shrinks into its place in the list.
  useReturningPhoto();
  // Polimento 26: back from "Adicionar", the bag gives a little jump.
  const riseBar = useCallback(() => setBarRises(true), []);
  useBagJump(riseBar);

  // Polimento 2: the cover goes up slower than the list, and the thin bar shows at the top when
  // the round buttons of the cover leave the screen. Once a frame, only while the page moves.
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
  }, []);

  // Marks the tab of the section that is at the top of the screen.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const tapped = chosen.current;
      // The person scrolled the other way: the sections lead again.
      if (tapped && (tapped.up ? y > lastY + 2 : y < lastY - 2)) chosen.current = null;
      lastY = y;
      let current = 0;
      // The line just under the tabs (they stay under the thin bar at the top, Polimento 2).
      const line = (tabsBar.current?.getBoundingClientRect().bottom ?? 88) + 8;
      for (let index = 0; index < tabCount; index++) {
        const section = document.getElementById(`secao-${index}`);
        if (section && section.getBoundingClientRect().top <= line) current = index;
      }
      // On the way to the tapped section, its tab stays marked (Polimento 3: the line goes
      // straight to it). The last sections cannot reach the top: their tab stays marked too.
      const going = chosen.current;
      if (going && (going.up ? current > going.index : current < going.index)) {
        current = going.index;
      } else if (going?.up) {
        chosen.current = null;
      }
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [tabCount]);

  const openSearch = () => {
    setSearching(true);
    // Waits for the field to show before putting the cursor in it.
    requestAnimationFrame(() => {
      searchInput.current?.focus();
      searchInput.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const openTab = (index: number) => {
    const section = document.getElementById(`secao-${index}`);
    // The section goes to just under the tabs: up the page when it is above them.
    const under = tabsBar.current?.getBoundingClientRect().bottom ?? 0;
    chosen.current = { index, up: !!section && section.getBoundingClientRect().top < under - 1 };
    setActive(index);
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderItem = (item: MenuItem) => {
    const qty = itemCount(cart, item.id);
    const plus = addButton(item, qty);
    const orderable = canOrderItem(item, catalog);
    const body = (
      <>
        <span className="block min-w-0">
          {/* Ideia 4 do cardápio (28/12/2026): the selo the store chose, above the name. */}
          {item.badge && <ItemBadge badge={item.badge} className="mb-1" />}
          {/* Polimento 4: up to two lines, closer together. */}
          <span className="line-clamp-2 text-lg leading-snug font-bold">{item.name}</span>
          {/* The whole description is on the item's page; the list shows up to 3 lines. */}
          <span className="mt-1 line-clamp-3 text-[15px] leading-snug text-muted-foreground">
            {item.description}
          </span>
          <span className="mt-2 block text-[17px] font-bold">
            {menuPrice(item)}
            {!item.available && (
              <span className="ml-2 inline-flex h-7 items-center rounded-full bg-background px-3 align-middle text-sm font-semibold text-muted-foreground">
                Indisponível
              </span>
            )}
          </span>
        </span>
        <Picture
          src={item.photo}
          alt={item.alt}
          width={112}
          height={112}
          loading="lazy"
          // Etapa 77 (plano do fechamento final): the photo comes when it gets near the screen,
          // so the store opens lighter and the cover comes first. The item the page is coming
          // back to shows its photo at once (Polimento 22).
          nearScreen={item.id !== returningItem()}
          frame={`size-28 shrink-0 rounded-3xl ${item.available ? "" : "opacity-50"}`}
          className="object-cover"
          data-foto-do-item=""
        />
      </>
    );
    return (
      <li key={item.id} className="relative py-5">
        {preview ? (
          // Prévia: the items do not open and nothing goes into the bag (seção 8).
          <div className="flex items-center justify-between gap-4">{body}</div>
        ) : (
          // Polimento 4: the item answers the touch, and its photo grows into the item page.
          <Link
            to="/loja/$slug/$itemId"
            params={{ slug: store.slug, itemId: item.id }}
            viewTransition
            onClick={(event) => nameOpeningPhoto(event.currentTarget)}
            className="-m-2 flex items-center justify-between gap-4 rounded-2xl p-2 transition-[background-color,scale] duration-150 ease-out [-webkit-tap-highlight-color:transparent] active:scale-[0.98] active:bg-muted/70 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {body}
          </Link>
        )}
        <div className={`absolute right-0 bottom-5 ${item.available && !preview ? "" : "hidden"}`}>
          <button
            type="button"
            disabled={!orderable}
            aria-label={plus.label}
            onClick={(event) => {
              // Etapa 40 and 46: an item with a choice or sold by weight opens, to pick it.
              if (plus.opens) {
                nameOpeningPhoto(event.currentTarget.closest("li"));
                void navigate({
                  to: "/loja/$slug/$itemId",
                  params: { slug: item.storeSlug, itemId: item.id },
                  viewTransition: true,
                });
              } else {
                // Polimento 5: the "+" jumps, the phone vibrates and the photo flies to the bag.
                const button = event.currentTarget;
                const first = totals.count === 0;
                add([{ itemId: item.id, qty: 1 }], () => {
                  if (first) setBarRises(true);
                  celebrateAdd(button);
                });
              }
            }}
            className={`absolute -right-1 -bottom-1 flex size-11 items-center justify-center rounded-full text-base font-bold ring-[3px] ring-card disabled:opacity-40 ${qty > 0 ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
          >
            {plus.check ? (
              <Check className="size-5" strokeWidth={2.5} />
            ) : qty > 0 ? (
              qty
            ) : (
              <Plus className="size-5" strokeWidth={2.5} />
            )}
          </button>
        </div>
      </li>
    );
  };

  const bagBar = (
    <>
      {minimumShows && (
        <MinimumLine
          missingCents={totals.missingForMinimumCents}
          fill={minimumFill(totals.itemsCents, totals.minOrderCents)}
        />
      )}
      <Link
        to="/sacola"
        className="flex h-[58px] items-center gap-3 rounded-full bg-primary pr-6 pl-2.5 text-[17px] font-bold text-primary-foreground"
      >
        <span
          data-sacola-contador=""
          className="flex size-10 items-center justify-center rounded-full bg-secondary-foreground"
        >
          {totals.count}
        </span>
        <span className="flex-1">Ver sacola</span>
        <span>{formatBRL(totals.itemsCents)}</span>
      </Link>
    </>
  );

  // Polimento 5: more room at the end of the page while the bag bar also shows the minimum order.
  return (
    <div
      className={`mx-auto min-h-screen w-full max-w-[480px] bg-card ${home && totals.count > 0 ? (minimumShows ? "pb-56" : "pb-44") : minimumShows ? "pb-40" : "pb-28"}`}
    >
      <div ref={cover} className="relative overflow-hidden">
        <div ref={coverPhoto} className="will-change-transform">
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
          {home ? <span /> : <BackLink store={store} from={from} className={roundButton} />}
          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Buscar na loja"
              aria-expanded={searching}
              onClick={openSearch}
              className={roundButton}
            >
              <Search className="size-5" strokeWidth={2.25} />
            </button>
            <button
              type="button"
              aria-label="Compartilhar a loja"
              onClick={() => void share(store)}
              className={roundButton}
            >
              <Share2 className="size-5" strokeWidth={2.25} />
            </button>
            {!preview && (
              <button
                type="button"
                aria-label="Favoritar loja"
                aria-pressed={favorite}
                onClick={() => toggleFavorite(store.slug)}
                className={roundButton}
              >
                <Heart
                  className={`size-5 ${favorite ? "fill-primary text-primary" : ""}`}
                  strokeWidth={2.25}
                />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Polimento 2: the thin bar at the top, once the round buttons of the cover left the screen. */}
      <div
        aria-hidden={!barShown || undefined}
        inert={!barShown}
        className={`fixed top-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-b border-border bg-card/90 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-[translate,opacity] duration-200 ease-out motion-reduce:transition-none ${barShown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"}`}
      >
        <div className="flex h-14 items-center gap-1 px-2.5">
          {!home && <BackLink store={store} from={from} className={topBarButton} />}
          <p
            className={`min-w-0 flex-1 truncate text-[17px] font-bold ${home ? "pr-1 pl-2.5" : "px-1"}`}
          >
            {store.name}
          </p>
          <button
            type="button"
            aria-label="Buscar na loja"
            aria-expanded={searching}
            onClick={openSearch}
            className={topBarButton}
          >
            <Search className="size-5" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      <main className="relative -mt-5 rounded-t-[28px] bg-card px-5 pt-6">
        <Picture
          src={store.photo}
          alt={`Logo da ${store.name}`}
          width={76}
          height={76}
          frame="relative -mt-16 mb-2 size-[76px] rounded-[22px] ring-4 ring-card"
          className="object-cover"
        />
        <div className="flex items-start justify-between gap-3">
          <h1 className="min-w-0 text-[28px] leading-tight font-bold">{store.name}</h1>
          {store.open ? (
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
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-[15px] text-muted-foreground">
          {store.reviews >= MIN_RATINGS ? (
            <>
              <Star className="size-4 fill-rating text-rating" />
              <span className="font-bold text-foreground">{store.rating}</span>
              {reviewsText(store.reviews)}
            </>
          ) : (
            newStoreText(store.reviews)
          )}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[15px] text-muted-foreground">
          {today && (
            <>
              <Clock className="size-4 text-brand" strokeWidth={2} />
              <span>{today}</span>
              <span aria-hidden>·</span>
            </>
          )}
          <Link
            to="/loja/$slug/sobre"
            params={{ slug: store.slug }}
            search={from ? { previa: from } : {}}
            className="flex h-8 items-center font-semibold text-secondary-foreground"
          >
            Sobre a loja
          </Link>
        </p>
        {preview && (
          <p role="status" className="mt-3 rounded-3xl bg-background p-4 text-[15px]">
            Prévia: é assim que os clientes veem esta loja
          </p>
        )}
        {!store.open && (
          <p role="status" className="mt-3 rounded-3xl bg-background p-4 text-[15px]">
            {opensAt && (
              <span data-quando-abre="" className="mb-0.5 block text-[17px] font-bold">
                {opensText(opensAt, now)}
              </span>
            )}
            A loja está fechada agora. {wordsOf(store.category).closedLine}
          </p>
        )}

        <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-border py-4">
          <div>
            <dd className="flex items-center gap-1.5 text-[17px] font-bold">
              <Clock className="size-[18px] text-brand" strokeWidth={2} />
              {store.minutes} min
            </dd>
            <dt className="text-sm text-muted-foreground">Entrega</dt>
          </div>
          <div>
            <dd className="flex items-center gap-1.5 text-[17px] font-bold">
              <Bike className="size-[18px] text-brand" strokeWidth={2} />
              {formatFee(deliveryFor(store, district))}
            </dd>
            <dt className="text-sm text-muted-foreground">Taxa</dt>
          </div>
          <div>
            <dd className="flex items-center gap-1.5 text-[17px] font-bold">
              <ShoppingBag className="size-[18px] text-brand" strokeWidth={2} />
              {store.minOrderCents > 0 ? formatBRL(store.minOrderCents) : "Livre"}
            </dd>
            <dt className="text-sm text-muted-foreground">Mínimo</dt>
          </div>
        </dl>

        {searching && (
          <div className="mt-4 flex items-center gap-2">
            <label className="flex h-[52px] min-w-0 flex-1 items-center gap-3 rounded-full border border-border bg-background px-5 focus-within:border-brand">
              <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
              <input
                ref={searchInput}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                aria-label={`Buscar em ${store.name}`}
                placeholder="Buscar nesta loja"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                className="h-full min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-muted-foreground"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setTerm("");
                setSearching(false);
              }}
              className="flex h-11 shrink-0 items-center gap-1 px-2 text-[15px] font-semibold text-secondary-foreground"
            >
              <X className="size-4" strokeWidth={2.5} />
              Limpar
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <p role="status" className="py-10 text-center text-base text-muted-foreground">
            Ainda sem itens.
          </p>
        ) : found ? (
          <section aria-label="Itens encontrados" className="mt-2">
            {found.length > 0 ? (
              <ul className="divide-y divide-border">{found.map(renderItem)}</ul>
            ) : (
              <p role="status" className="py-10 text-center text-base text-muted-foreground">
                Nenhum item com esse nome.
              </p>
            )}
          </section>
        ) : (
          <>
            <StoreTabs
              tabs={tabs}
              active={active}
              onOpen={openTab}
              navRef={tabsBar}
              label={wordsOf(store.category).sectionsLabel}
            />

            {groups.map((group, index) => (
              <section
                key={group.title}
                id={`secao-${index}`}
                className={`scroll-mt-[calc(env(safe-area-inset-top)+108px)] pt-6 ${index > 0 ? "border-t border-border" : ""}`}
              >
                <h2 className="text-xl font-bold">{group.title}</h2>
                <ul className="divide-y divide-border">{group.items.map(renderItem)}</ul>
              </section>
            ))}
          </>
        )}
      </main>

      {home ? (
        // Etapa 115: in the store mode this page is the Início: the bottom bar, the bag above it.
        <BottomNav active="inicio">
          {totals.count > 0 && (
            <div data-barra-sacola="" className="border-t border-border bg-card px-5 pt-3 pb-3">
              {bagBar}
            </div>
          )}
        </BottomNav>
      ) : (
        totals.count > 0 &&
        !preview && (
          // Polimento 5: slides up when the first item goes in; shows what is missing for the minimum.
          <div
            data-barra-sacola=""
            className={`fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] ${barRises ? "sobe" : ""}`}
          >
            {bagBar}
          </div>
        )
      )}
    </div>
  );
}
