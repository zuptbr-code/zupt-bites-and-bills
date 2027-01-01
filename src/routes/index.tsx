import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bell, ChevronDown, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import { useApp } from "@/components/AppProvider";
import { BottomNav } from "@/components/BottomNav";
import { CityBlock, HeaderCity } from "@/components/ClientCity";
import { useCityBlocks, useCityStores } from "@/components/useCityStores";
import { categories } from "@/components/categories";
import { NO_STORES_ALL, noticesLabel, searchHint, wordsOf } from "@/lib/palavras";
import { StoreRow } from "@/components/StoreRow";
import { ToStoreModeStore, useStoreMode } from "@/components/StoreMode";
import { ZuptLogo } from "@/components/ZuptLogo";
import { addressLine } from "@/lib/addresses";
import { formatBRL, menuPrice } from "@/lib/cart";
import { photos } from "@/lib/photos";
import { myOrders } from "@/lib/account";
import { lastDelivered, orderTitle, repeatEntries } from "@/lib/orders";
import type { CategoryId } from "@/lib/sample-data";
import { getItem, getStore, itemsOfStore, listedStores } from "@/lib/catalog";
import { plain } from "@/lib/search";
import { Picture } from "@/components/Picture";
import { imageMeta } from "@/lib/head";

const description =
  "Peça comida, mercado, farmácia e itens para pet perto de você, e rache a conta com os amigos no Pix.";

// Nome no Google (fonte da verdade 7.250): what the Zupz is, at the end of the Início, with the
// links of the Termos and the Política. Google asks for both on the home page to show the Zupz
// name and logo on the "Entrar com Google" screen. Rodapé discreto (7.254, pedido do dono): only
// for whoever has not entered the account (that is how Google checks), smaller and gray; whoever
// entered finds the Termos and the Política in Perfil, Ajuda.
const about =
  "O Zupz é o app para pedir comida, mercado, farmácia e itens para pet perto de você, e rachar a conta com os amigos no Pix.";
const legalLink = "toque-maior underline underline-offset-2";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    q: linkText,
    categoria: linkText,
  }),
  head: () => ({
    meta: [
      { title: "Zupz | O que vai ser hoje?" },
      { name: "description", content: description },
      { property: "og:title", content: "Zupz | O que vai ser hoje?" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      // Etapa 74: the Zupt picture in the link.
      ...imageMeta(),
    ],
  }),
  component: Index,
});

/**
 * Etapa 115 (docs/plano-so-pelo-link.md): in the store mode the Início (zupz.com.br, and the app
 * installed on the phone) opens the store page.
 */
function Index() {
  const mode = useStoreMode();
  return mode === null ? <ZupzHome /> : <ToStoreModeStore slug={mode} />;
}

function ZupzHome() {
  const { q, categoria } = Route.useSearch();
  const navigate = Route.useNavigate();
  const goTo = useNavigate();
  const { add, address, unread, orders, catalog, signedIn } = useApp();
  // Etapa 112 (docs/plano-cidades.md): only the stores of the customer's city, and "Repetir" only
  // for them; with no city liberated, as before. Opening the Início reads the cities again when
  // the last reading is more than 30 seconds old (a city liberated or paused shows soon).
  const cityStores = useCityStores();
  const cityBlocks = useCityBlocks();
  const refreshCities = cityStores.refresh;
  useEffect(() => refreshCities(), [refreshCities]);
  const lastOrder = lastDelivered(
    myOrders(orders).filter((order) => cityStores.repeats(order.storeSlug)),
  );
  const lastPhoto = lastOrder
    ? (lastOrder.cardPhoto ?? getItem(lastOrder.lines[0]?.itemId ?? "")?.photo)
    : undefined;
  const [text, setText] = useState(q ?? "");
  const searchBox = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [pinned, setPinned] = useState(false);

  // A faixa da busca (Etapa 39): aparece no topo quando o campo de busca sai da tela.
  useEffect(() => {
    const box = searchBox.current;
    if (!box || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setPinned(entry ? !entry.isIntersecting : false),
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const backToSearch = () => {
    window.scrollTo({ top: 0 });
    searchInput.current?.focus();
  };

  const category = categories.find((item) => item.id === categoria);
  // Etapa C2 (plano das telas do cliente): the words of the category chosen, or of every one.
  const searchText = searchHint(category?.id);
  // Etapa C3: the button of the filters takes to Buscar what was typed and the category chosen.
  const toFilters = {
    ...(text.trim() ? { q: text.trim() } : {}),
    ...(category ? { categoria: category.id } : {}),
  };
  const term = plain(text.trim());
  const searching = term.length > 0;

  // Etapa 114 (docs/plano-so-pelo-link.md): the "Loja só pelo link" stays out of the lists.
  const inCategory = listedStores(catalog).filter(
    (store) => cityStores.shows(store) && (!category || store.category === category.id),
  );
  const foundStores = inCategory.filter(
    (store) => !searching || plain(`${store.name} ${store.kind}`).includes(term),
  );
  const foundItems = searching
    ? inCategory
        .flatMap((store) => itemsOfStore(store.slug, catalog))
        .filter((item) => plain(`${item.name} ${item.description}`).includes(term))
    : [];

  const changeText = (value: string) => {
    setText(value);
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, q: value.trim() ? value : undefined }),
      replace: true,
    });
  };

  const toggleCategory = (id: CategoryId) => {
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, categoria: prev.categoria === id ? undefined : id }),
      replace: true,
    });
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-24">
      <header className="relative overflow-hidden bg-brand px-5 pt-5 pb-[26px] text-brand-foreground">
        <div
          aria-hidden
          className="absolute -top-10 right-[-60px] h-[68px] w-[250px] rounded-[40px] bg-brand-soft"
        />
        <div
          aria-hidden
          className="absolute right-[-150px] bottom-[-150px] h-[300px] w-[300px] rotate-45 rounded-[48px] bg-brand-soft"
        />

        <div className="relative">
          <div className="flex items-center justify-between">
            <ZuptLogo className="-ml-1 h-[46px] w-auto" />
            <Link
              to="/avisos"
              aria-label={noticesLabel(unread.length)}
              className="relative flex size-11 items-center justify-center rounded-full bg-brand-mid"
            >
              <Bell className="size-5" strokeWidth={2} />
              {unread.length > 0 && (
                <span className="absolute top-2.5 right-3 size-2 rounded-full bg-brand-pink" />
              )}
            </Link>
          </div>

          {/* Etapa 112: with no address and two or more cities liberated, the city to change. */}
          <HeaderCity>
            <Link
              to="/enderecos"
              aria-label={`Endereço de entrega: ${address ? addressLine(address) : "nenhum"}. Trocar`}
              className="mt-3 flex h-11 w-fit max-w-full items-center gap-2 text-base font-medium"
            >
              <MapPin className="size-5 shrink-0 text-brand-pink" strokeWidth={2} />
              <span className="min-w-0 truncate">
                {address ? addressLine(address) : "Adicionar endereço"}
              </span>
              <ChevronDown className="ml-1 size-4 shrink-0" strokeWidth={2.25} />
            </Link>
          </HeaderCity>

          <h1 className="mt-2 text-[29px] leading-tight font-bold">O que vai ser hoje?</h1>

          <div
            ref={searchBox}
            className="mt-4 flex h-[54px] items-center gap-3 rounded-full bg-card pr-[5px] pl-5 text-foreground"
          >
            <Search className="size-5 shrink-0" strokeWidth={2} />
            <input
              ref={searchInput}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              aria-label={searchText}
              placeholder={searchText}
              value={text}
              onChange={(event) => changeText(event.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-muted-foreground"
            />
            <Link
              to="/buscar"
              search={toFilters}
              aria-label="Filtros"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand"
            >
              <SlidersHorizontal className="size-5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </header>

      {pinned && (
        <div className="fixed top-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 animate-in bg-brand px-5 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 shadow-md duration-200 slide-in-from-top">
          <div className="flex h-12 items-center gap-3 rounded-full bg-card pr-1 pl-4 text-foreground">
            <button
              type="button"
              onClick={backToSearch}
              className="flex h-full min-w-0 flex-1 items-center gap-3 text-left text-base"
            >
              <Search className="size-5 shrink-0" strokeWidth={2} />
              <span className={`min-w-0 truncate ${text ? "" : "text-muted-foreground"}`}>
                {text || searchText}
              </span>
            </button>
            <Link
              to="/buscar"
              search={toFilters}
              aria-label="Filtros"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand"
            >
              <SlidersHorizontal className="size-5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      )}

      <main className="px-5">
        <nav aria-label="Categorias" className="mt-5 grid grid-cols-4 gap-2">
          {categories.map(({ id, name, icon: Icon, tint }) => {
            const selected = category?.id === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleCategory(id)}
                className="flex flex-col items-center gap-2"
              >
                {/* Etapa C6 (plano das telas do cliente): a bit smaller below 360 px, with room
                    between them; from 360 px on, as before. */}
                <span
                  className={`flex size-[74px] items-center justify-center rounded-[22px] text-brand max-[359px]:size-[62px] max-[359px]:rounded-[20px] ${tint} ${selected ? "ring-2 ring-brand" : ""}`}
                >
                  <Icon size={31} strokeWidth={1.5} />
                </span>
                <span className={`text-[15px] ${selected ? "font-bold" : "font-medium"}`}>
                  {name}
                </span>
              </button>
            );
          })}
        </nav>

        {!searching && !category && (
          <>
            {lastOrder && (
              <section
                aria-label="Seu último pedido"
                className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[22px] bg-card p-3"
              >
                <div className="size-[62px] overflow-hidden rounded-[18px]">
                  <Picture
                    src={lastPhoto}
                    alt={orderTitle(lastOrder)}
                    width={62}
                    height={62}
                    className="size-full scale-[1.45] object-cover"
                  />
                </div>
                <div className="min-w-0 leading-snug">
                  <h2 className="truncate text-base font-bold">{orderTitle(lastOrder)}</h2>
                  <p className="text-sm text-muted-foreground">Seu último pedido</p>
                  <p className="text-sm font-bold">{formatBRL(lastOrder.itemsCents)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => add(repeatEntries(lastOrder), () => void goTo({ to: "/sacola" }))}
                  className="h-11 rounded-full bg-secondary px-5 text-[15px] font-bold text-secondary-foreground"
                >
                  Repetir
                </button>
              </section>
            )}

            <section className="mt-4 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] overflow-hidden rounded-3xl bg-primary text-primary-foreground">
              <div className="p-5">
                <h2 className="text-[22px] leading-tight font-bold">Rache a conta</h2>
                <p className="mt-2 max-w-[186px] text-[15px] leading-snug">
                  Cada amigo escolhe e paga a sua parte no Pix.
                </p>
                <Link
                  to="/rachar"
                  search={{ de: "inicio" }}
                  className="mt-4 flex h-11 w-fit items-center rounded-full bg-card px-[18px] text-[15px] font-bold whitespace-nowrap text-secondary-foreground max-[359px]:px-4"
                >
                  {/* Etapa C6: on one line below 360 px too (a little less room at the sides). */}
                  Convidar amigos
                </Link>
              </div>
              <div className="relative">
                <img
                  src={photos.amigos}
                  alt="Amigos dividindo comida numa mesa"
                  loading="lazy"
                  className="absolute inset-0 size-full object-cover"
                />
              </div>
            </section>
          </>
        )}

        <section className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[22px] font-bold">
              {searching ? "Lojas" : category ? category.name : "Perto de você"}
            </h2>
            {searching || category ? (
              <Link
                to="/"
                onClick={() => setText("")}
                className="toque-maior text-[15px] font-semibold text-secondary-foreground"
              >
                Limpar
              </Link>
            ) : (
              <Link
                to="/buscar"
                search={{ todas: "sim" }}
                className="toque-maior text-[15px] font-semibold text-secondary-foreground"
              >
                Ver todas
              </Link>
            )}
          </div>

          {/* Etapa 112: the city to pick, not liberated yet or paused, in place of the stores. */}
          {cityBlocks ? (
            <CityBlock />
          ) : foundStores.length > 0 ? (
            <ul className="mt-2 divide-y divide-border">
              {foundStores.map((store) => (
                <li key={store.slug}>
                  <StoreRow store={store} />
                </li>
              ))}
            </ul>
          ) : !searching && category ? (
            <NoStoresHere category={category} />
          ) : (
            <p className="mt-3 text-base text-muted-foreground">
              {searching ? "Nenhuma loja com esse nome." : NO_STORES_ALL}
            </p>
          )}
        </section>

        {searching && !cityBlocks && (
          <section className="mt-8">
            <h2 className="text-[22px] font-bold">Itens</h2>
            {foundItems.length > 0 ? (
              <ul className="mt-2 divide-y divide-border">
                {foundItems.map((item) => (
                  <li key={item.id}>
                    <Link
                      to="/loja/$slug/$itemId"
                      params={{ slug: item.storeSlug, itemId: item.id }}
                      className="flex items-center gap-4 py-3"
                    >
                      <Picture
                        src={item.photo}
                        alt={item.alt}
                        width={62}
                        height={62}
                        loading="lazy"
                        className="size-[62px] shrink-0 rounded-[18px] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-bold">{item.name}</h3>
                        <p className="truncate text-sm text-muted-foreground">
                          {getStore(item.storeSlug)?.name}
                          {!item.available && " · Indisponível"}
                        </p>
                      </div>
                      <span className="shrink-0 text-base font-bold">{menuPrice(item)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-base text-muted-foreground">Nenhum item com esse nome.</p>
            )}
          </section>
        )}
      </main>

      {/* Nome no Google (fonte da verdade 7.250): always at the end, searching or not; only out
          of the account (7.254). */}
      {!signedIn && (
        <footer className="mt-10 px-5 text-center text-xs leading-snug text-muted-foreground">
          <p>{about}</p>
          <p className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-3">
            <Link to="/termos" className={legalLink}>
              Termos de uso
            </Link>
            <Link to="/privacidade" className={legalLink}>
              Política de privacidade
            </Link>
          </p>
        </footer>
      )}

      <BottomNav active="inicio" onHome={() => setText("")} />
    </div>
  );
}

/**
 * Etapa C3 do plano das telas do cliente: a category with no store near, like "Nada por aqui" of
 * Buscar: the drawing of the category, the title and a line, and "Ver todas as lojas" (it takes the
 * category off).
 */
function NoStoresHere({ category }: { category: (typeof categories)[number] }) {
  const words = wordsOf(category.id);
  const Icon = category.icon;
  return (
    <div className="mt-6 flex flex-col items-center text-center">
      <span
        aria-hidden
        className={`flex size-20 items-center justify-center rounded-full text-brand ${category.tint}`}
      >
        <Icon size={34} strokeWidth={1.5} />
      </span>
      <div role="status">
        <h3 className="mt-5 text-[19px] leading-snug font-bold">{words.noStores}</h3>
        <p className="mt-1.5 text-base text-muted-foreground">{words.noStoresLine}</p>
      </div>
      <Link
        to="/"
        className="mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
      >
        Ver todas as lojas
      </Link>
    </div>
  );
}
