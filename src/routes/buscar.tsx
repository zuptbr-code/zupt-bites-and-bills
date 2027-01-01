import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, History, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import { useApp } from "@/components/AppProvider";
import { BagLink } from "@/components/BagLink";
import { BottomNav } from "@/components/BottomNav";
import { CityBlock } from "@/components/ClientCity";
import { categories } from "@/components/categories";
import { useCityBlocks, useCityStores } from "@/components/useCityStores";
import { StoreRow } from "@/components/StoreRow";
import { ToStoreModeStore, useStoreMode } from "@/components/StoreMode";
import { addButton, itemCount, menuPrice } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { NO_STORES_ALL, searchHint, wordsOf } from "@/lib/palavras";
import { canOrderItem, getStore } from "@/lib/catalog";
import { searchCatalog, storeFilters } from "@/lib/search";
import { Picture } from "@/components/Picture";

export const Route = createFileRoute("/buscar")({
  validateSearch: z.object({
    q: linkText,
    filtros: linkText,
    categoria: linkText,
    todas: linkText,
  }),
  head: () =>
    pageHead(
      "Buscar | Zupz",
      "Busque lojas e itens perto de você e filtre por tempo, entrega e nota.",
    ),
  component: SearchPage,
});

/**
 * Etapa 115 (docs/plano-so-pelo-link.md): the store mode has no "Buscar"; the ways to it (the
 * "Ver lojas" of the Favoritos, the "Escolher uma loja" of the Rache a conta) open the store page.
 */
function SearchPage() {
  const mode = useStoreMode();
  return mode === null ? <ZupzSearch /> : <ToStoreModeStore slug={mode} />;
}

function ZupzSearch() {
  const { q, filtros, categoria, todas } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { cart, totals, add, recentSearches, rememberSearch, address } = useApp();
  const [text, setText] = useState(q ?? "");

  const filters = (filtros ?? "")
    .split(",")
    .filter((id) => storeFilters.some((filter) => filter.id === id));
  const category = categories.find((item) => item.id === categoria);
  const typed = text.trim().length > 0;
  const browsing = typed || filters.length > 0 || category !== undefined || todas === "sim";
  // Etapa 112 (docs/plano-cidades.md): only the stores of the customer's city.
  const cityStores = useCityStores();
  const cityBlocks = useCityBlocks();
  const found = searchCatalog({
    term: text,
    filters,
    ...(category ? { category: category.id } : {}),
    district: address?.district ?? null,
    ...(cityStores.all ? {} : { shows: cityStores.shows }),
  });
  const nothing = found.stores.length === 0 && found.items.length === 0;

  const changeText = (value: string) => {
    setText(value);
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, q: value.trim() ? value : undefined }),
      replace: true,
    });
  };

  const toggleFilter = (id: string) => {
    const next = filters.includes(id) ? filters.filter((item) => item !== id) : [...filters, id];
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, filtros: next.length > 0 ? next.join(",") : undefined }),
      replace: true,
    });
  };

  const clearAll = () => {
    setText("");
    void navigate({ to: ".", search: {}, replace: true });
  };

  const remember = () => rememberSearch(text);

  return (
    <div
      className={`mx-auto min-h-screen w-full max-w-[480px] bg-background ${totals.count > 0 ? "pb-44" : "pb-24"}`}
    >
      <header className="bg-brand px-5 pt-5 pb-[22px] text-brand-foreground">
        <h1 className="text-2xl font-bold">Buscar</h1>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            remember();
          }}
          className="mt-3.5 flex h-[54px] items-center gap-3 rounded-full bg-card pr-[5px] pl-5 text-foreground"
        >
          <Search className="size-5 shrink-0" strokeWidth={2} />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            aria-label={searchHint(category?.id)}
            placeholder={searchHint(category?.id)}
            value={text}
            onChange={(event) => changeText(event.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent text-base font-semibold outline-hidden placeholder:font-normal placeholder:text-muted-foreground"
          />
          {typed && (
            <button
              type="button"
              aria-label="Apagar o texto"
              onClick={() => changeText("")}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand"
            >
              <X className="size-5" strokeWidth={2.25} />
            </button>
          )}
        </form>
      </header>

      <div
        role="group"
        aria-label="Filtros"
        className="flex gap-2 overflow-x-auto px-5 pt-4 pb-1 [scrollbar-width:none]"
      >
        {storeFilters.map((filter) => {
          const on = filters.includes(filter.id);
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggleFilter(filter.id)}
              className={`h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap ${on ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}
            >
              {filter.name}
            </button>
          );
        })}
      </div>

      <main className="px-5">
        {!browsing && (
          <>
            {recentSearches.length > 0 && (
              <section className="mt-5">
                <h2 className="text-[22px] font-bold">Buscas recentes</h2>
                <ul className="mt-1 divide-y divide-border">
                  {recentSearches.map((term) => (
                    <li key={term}>
                      <button
                        type="button"
                        onClick={() => changeText(term)}
                        className="flex h-[52px] w-full items-center gap-3 text-left text-base"
                      >
                        <History
                          className="size-5 shrink-0 text-muted-foreground"
                          strokeWidth={2}
                        />
                        <span className="min-w-0 truncate">{term}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-7">
              <h2 className="text-[22px] font-bold">Categorias</h2>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {categories.map(({ id, name, icon: Icon, tint }) => (
                  <Link
                    key={id}
                    to="/buscar"
                    search={{ categoria: id }}
                    replace
                    className="flex flex-col items-center gap-2"
                  >
                    {/* Acerto A1: in 320 px, room between the four (as in Início since C6). */}
                    <span
                      className={`flex size-[74px] items-center justify-center rounded-[22px] text-brand max-[359px]:size-[62px] max-[359px]:rounded-[20px] ${tint}`}
                    >
                      <Icon size={31} strokeWidth={1.5} />
                    </span>
                    <span className="text-[15px] font-medium">{name}</span>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}

        {browsing && cityBlocks && <CityBlock />}

        {browsing && !cityBlocks && nothing && (
          <section className="mt-12 flex flex-col items-center text-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-tint-mint text-brand">
              <Search size={34} strokeWidth={1.5} />
            </span>
            <h2 className="mt-5 text-[22px] font-bold">Nada por aqui</h2>
            <p role="status" className="mt-1.5 text-base text-muted-foreground">
              {typed
                ? `Não achamos lojas nem itens para "${text.trim()}".`
                : category
                  ? filters.length > 0
                    ? `Ainda não há lojas de ${category.name} com esses filtros.`
                    : // Etapa C4 (plano das telas do cliente): only the category, the line of Início.
                      wordsOf(category.id).noStores
                  : filters.length > 0
                    ? "Nenhuma loja combina com esses filtros."
                    : // Etapa T9 do polimento (27/12/2026): no store at all, the line of Início.
                      NO_STORES_ALL}
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-6 h-12 rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
            >
              Limpar busca
            </button>
          </section>
        )}

        {browsing && !cityBlocks && found.stores.length > 0 && (
          <section className="mt-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[22px] font-bold">{category ? category.name : "Lojas"}</h2>
              {(category || todas === "sim") && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="toque-maior text-[15px] font-semibold text-secondary-foreground"
                >
                  Limpar
                </button>
              )}
            </div>
            <ul className="mt-1 divide-y divide-border">
              {found.stores.map((store) => (
                <li key={store.slug}>
                  <StoreRow store={store} onOpen={remember} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {browsing && !cityBlocks && found.items.length > 0 && (
          <section className="mt-3">
            <h2 className="text-[22px] font-bold">Itens</h2>
            <ul className="mt-1 divide-y divide-border">
              {found.items.map((item) => {
                const qty = itemCount(cart, item.id);
                const plus = addButton(item, qty);
                return (
                  <li key={item.id} className="flex items-center gap-3.5 py-3.5">
                    <Link
                      to="/loja/$slug/$itemId"
                      params={{ slug: item.storeSlug, itemId: item.id }}
                      onClick={remember}
                      className="flex min-w-0 flex-1 items-center gap-3.5"
                    >
                      <Picture
                        src={item.photo}
                        alt={item.alt}
                        width={76}
                        height={76}
                        loading="lazy"
                        className="size-[76px] shrink-0 rounded-[18px] object-cover"
                      />
                      <span className="min-w-0 leading-snug">
                        <span className="block truncate text-[17px] font-bold">{item.name}</span>
                        <span className="block truncate text-[15px] text-muted-foreground">
                          {getStore(item.storeSlug)?.name}
                        </span>
                        <span className="mt-0.5 block text-base font-bold">
                          {menuPrice(item)}
                          {!item.available && (
                            <span className="font-semibold text-muted-foreground">
                              {" "}
                              · Indisponível
                            </span>
                          )}
                        </span>
                      </span>
                    </Link>
                    <button
                      type="button"
                      aria-label={plus.label}
                      disabled={!canOrderItem(item)}
                      onClick={() =>
                        // Etapa 40 and 46: an item with a choice or sold by weight opens, to pick it.
                        plus.opens
                          ? void navigate({
                              to: "/loja/$slug/$itemId",
                              params: { slug: item.storeSlug, itemId: item.id },
                            })
                          : add([{ itemId: item.id, qty: 1 }])
                      }
                      className={`flex size-11 shrink-0 items-center justify-center rounded-full text-base font-bold disabled:opacity-40 ${qty > 0 ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
                    >
                      {plus.check ? (
                        <Check className="size-5" strokeWidth={2.5} />
                      ) : qty > 0 ? (
                        qty
                      ) : (
                        <Plus className="size-5" strokeWidth={2.5} />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>

      <BottomNav active="buscar">
        {totals.count > 0 && (
          <div className="bg-background px-5 pt-2 pb-3">
            <BagLink />
          </div>
        )}
      </BottomNav>
    </div>
  );
}
