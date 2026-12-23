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
import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { addButton, formatBRL, formatFee, itemCount, menuPrice } from "@/lib/cart";
import { type MenuItem, type Store } from "@/lib/sample-data";
import {
  canOrderItem,
  deliveryFor,
  getStore,
  itemsOfStore,
  sectionsWithItems,
  storeShows,
} from "@/lib/catalog";
import { searchStore } from "@/lib/search";
import { MIN_RATINGS } from "@/lib/sales";
import { Picture } from "@/components/Picture";
import { useShareStore } from "@/components/useShareStore";
import { todayText } from "@/lib/hours";
import { PREVIEW_FROM_ADMIN, previewFrom, type PreviewFrom } from "@/lib/preview";
import { readLinkOnServer } from "@/lib/link-da-loja";
import { capaBehindCamera } from "@/lib/tela-inteira";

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
      return { meta: [{ title: "Loja | Zupt" }, { name: "robots", content: "noindex" }] };
    const { store } = loaderData;
    const title = `${store.name} | Zupt`;
    const text = `Peça em ${store.name} pelo Zupt: ${store.kind.toLowerCase()}, entrega em ${store.minutes} min.`;
    return {
      meta: [
        { title },
        { name: "description", content: text },
        { property: "og:title", content: title },
        { property: "og:description", content: text },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: StorePage,
  notFoundComponent: () => (
    <ScreenNotFound title="Loja não encontrada" text="Esta loja não está no Zupt." />
  ),
  errorComponent: ScreenError,
});

const roundButton = "flex size-11 items-center justify-center rounded-full bg-card text-brand";

function StorePage() {
  const { slug } = Route.useParams();
  const { previa } = Route.useSearch();
  const from = previewFrom(previa);
  const preview = from !== null;
  const { ready, catalog } = useApp();
  const store = getStore(slug, catalog);
  // Customers only see an approved store with at least one item (seção 8); the preview
  // opens in any case.
  if (!store || (!preview && !storeShows(store, catalog))) {
    return ready ? (
      <ScreenNotFound title="Loja não encontrada" text="Esta loja não está no Zupt." />
    ) : (
      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />
    );
  }
  return <StoreScreen store={store} from={from} />;
}

function StoreScreen({ store, from }: { store: Store; from: PreviewFrom | null }) {
  const preview = from !== null;
  const { cart, totals, add, favorites, toggleFavorite, catalog, address } = useApp();
  const navigate = useNavigate();
  const share = useShareStore();
  const today = todayText(store.hours, clockNow());
  const items = itemsOfStore(store.slug, catalog);
  const sections = sectionsWithItems(store.slug, catalog);
  const tabs = ["Mais pedidos", ...sections];
  const tabCount = tabs.length;

  const favorite = favorites.includes(store.slug);
  const [searching, setSearching] = useState(false);
  const [term, setTerm] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const capa = useRef<HTMLDivElement>(null);
  // While the capa is at the top, the strip behind the camera shows the capa.
  useEffect(() => {
    const body = document.body;
    const update = () => {
      const strip = parseFloat(getComputedStyle(body).paddingTop) || 0;
      const bottom = capa.current?.getBoundingClientRect().bottom ?? 0;
      body.toggleAttribute("data-capa-no-topo", capaBehindCamera(bottom, strip));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      body.removeAttribute("data-capa-no-topo");
    };
  }, []);
  const found = term.trim() ? searchStore(store.slug, term) : null;
  const [active, setActive] = useState(0);
  const chosen = useRef<number | null>(null);

  // Marks the tab of the section that is at the top of the screen.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      if (window.scrollY < lastY - 2) chosen.current = null;
      lastY = window.scrollY;
      let current = 0;
      for (let index = 0; index < tabCount; index++) {
        const section = document.getElementById(`secao-${index}`);
        if (section && section.getBoundingClientRect().top <= 96) current = index;
      }
      // The last sections cannot reach the top; keep the tab the person tapped.
      if (chosen.current !== null && chosen.current > current) current = chosen.current;
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [tabCount]);

  const openTab = (index: number) => {
    chosen.current = index;
    setActive(index);
    document
      .getElementById(`secao-${index}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderItem = (item: MenuItem) => {
    const qty = itemCount(cart, item.id);
    const plus = addButton(item, qty);
    const orderable = canOrderItem(item, catalog);
    const body = (
      <>
        <span className="block min-w-0">
          <span className="block text-lg font-bold">{item.name}</span>
          <span className="mt-1 block text-[15px] leading-snug text-muted-foreground">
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
          className={`size-28 shrink-0 rounded-3xl object-cover ${item.available ? "" : "opacity-50"}`}
        />
      </>
    );
    return (
      <li key={item.id} className="relative py-5">
        {preview ? (
          // Prévia: the items do not open and nothing goes into the bag (seção 8).
          <div className="flex items-center justify-between gap-4">{body}</div>
        ) : (
          <Link
            to="/loja/$slug/$itemId"
            params={{ slug: store.slug, itemId: item.id }}
            className="flex items-center justify-between gap-4"
          >
            {body}
          </Link>
        )}
        <div className={`absolute right-0 bottom-5 ${item.available && !preview ? "" : "hidden"}`}>
          <button
            type="button"
            disabled={!orderable}
            aria-label={plus.label}
            onClick={() =>
              // Etapa 40 and 46: an item with a choice or sold by weight opens, to pick it.
              plus.opens
                ? void navigate({
                    to: "/loja/$slug/$itemId",
                    params: { slug: item.storeSlug, itemId: item.id },
                  })
                : add([{ itemId: item.id, qty: 1 }])
            }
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

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      {/* The capa goes up behind the camera (tela inteira, src/lib/tela-inteira.ts). */}
      <div ref={capa} className="relative -mt-(--faixa-da-camera) pt-(--faixa-da-camera)">
        <div className="aspect-video w-full" />
        <Picture
          src={store.cover}
          alt={store.alt}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-x-5 top-[calc(var(--faixa-da-camera)+1.25rem)] flex justify-between">
          {from === PREVIEW_FROM_ADMIN ? (
            <Link
              to="/admin/lojas/$loja"
              params={{ loja: store.slug }}
              aria-label="Voltar"
              className={roundButton}
            >
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </Link>
          ) : preview ? (
            <Link
              to="/painel/$slug/dados"
              params={{ slug: store.slug }}
              aria-label="Voltar"
              className={roundButton}
            >
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </Link>
          ) : (
            <Link to="/" aria-label="Voltar" className={roundButton}>
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </Link>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Buscar na loja"
              aria-expanded={searching}
              onClick={() => {
                setSearching(true);
                // Waits for the field to show before putting the cursor in it.
                requestAnimationFrame(() => {
                  searchInput.current?.focus();
                  searchInput.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                });
              }}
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

      <main className="relative -mt-5 rounded-t-[28px] bg-card px-5 pt-6">
        <Picture
          src={store.photo}
          alt={`Logo da ${store.name}`}
          width={76}
          height={76}
          className="relative -mt-16 mb-2 size-[76px] rounded-[22px] object-cover ring-4 ring-card"
        />
        <div className="flex items-start justify-between gap-3">
          <h1 className="min-w-0 text-[28px] leading-tight font-bold">{store.name}</h1>
          {store.open ? (
            <span className="flex h-8 shrink-0 items-center rounded-full bg-tint-mint px-3.5 text-sm font-semibold text-brand">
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
              {store.reviews} avaliações
            </>
          ) : (
            "Nova no Zupt, ainda sem avaliações"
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
            A loja está fechada agora. Dá para olhar o cardápio, mas não dá para pedir.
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
              {formatFee(deliveryFor(store, address?.district))}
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
            <nav
              aria-label="Categorias do cardápio"
              className="sticky top-[env(safe-area-inset-top)] z-10 -mx-5 flex gap-6 overflow-x-auto border-b border-border bg-card px-5"
            >
              {tabs.map((tab, index) => (
                <button
                  key={tab}
                  type="button"
                  aria-current={active === index ? "true" : undefined}
                  onClick={() => openTab(index)}
                  className={`h-[52px] shrink-0 border-b-[3px] px-0.5 text-[17px] whitespace-nowrap ${active === index ? "border-primary font-bold text-foreground" : "border-transparent font-medium text-muted-foreground"}`}
                >
                  {tab}
                </button>
              ))}
            </nav>

            <section id="secao-0" aria-label="Mais pedidos" className="scroll-mt-[52px]">
              <ul className="divide-y divide-border">{items.map(renderItem)}</ul>
            </section>

            {sections.map((section, index) => (
              <section
                key={section}
                id={`secao-${index + 1}`}
                className="scroll-mt-[52px] border-t border-border pt-6"
              >
                <h2 className="text-xl font-bold">{section}</h2>
                <ul className="divide-y divide-border">
                  {items.filter((item) => item.section === section).map(renderItem)}
                </ul>
              </section>
            ))}
          </>
        )}
      </main>

      {totals.count > 0 && !preview && (
        <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Link
            to="/sacola"
            className="flex h-[58px] items-center gap-3 rounded-full bg-primary pr-6 pl-2.5 text-[17px] font-bold text-primary-foreground"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-secondary-foreground">
              {totals.count}
            </span>
            <span className="flex-1">Ver sacola</span>
            <span>{formatBRL(totals.itemsCents)}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
