import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Bike,
  ChevronDown,
  Clock,
  House,
  MapPin,
  PawPrint,
  Pill,
  ReceiptText,
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  Star,
  User,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { ZuptLogo } from "@/components/ZuptLogo";
import { formatBRL, formatFee } from "@/lib/cart";
import { photos } from "@/lib/photos";
import {
  exampleOrder,
  getStore,
  lastOrder,
  menuItems,
  stores,
  type CategoryId,
} from "@/lib/sample-data";

const description =
  "Peça comida, mercado, farmácia e itens para pet perto de você, e rache a conta com os amigos no Pix.";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    q: z.string().optional(),
    categoria: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Zupt | O que vai ser hoje?" },
      { name: "description", content: description },
      { property: "og:title", content: "Zupt | O que vai ser hoje?" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const categories: { id: CategoryId; name: string; icon: LucideIcon; tint: string }[] = [
  { id: "comida", name: "Comida", icon: Utensils, tint: "bg-tint-pink" },
  { id: "mercado", name: "Mercado", icon: ShoppingBasket, tint: "bg-tint-mint" },
  { id: "farmacia", name: "Farmácia", icon: Pill, tint: "bg-tint-cream" },
  { id: "pet", name: "Pet", icon: PawPrint, tint: "bg-tint-pink" },
];

// Compares text without caring about accents or capital letters.
function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const tabClass = "flex flex-col items-center gap-1 text-xs font-medium text-muted-foreground";

function Index() {
  const { q, categoria } = Route.useSearch();
  const navigate = Route.useNavigate();
  const goTo = useNavigate();
  const { add, comingSoon } = useApp();
  const [text, setText] = useState(q ?? "");
  const searchField = useRef<HTMLInputElement>(null);

  const category = categories.find((item) => item.id === categoria);
  const term = plain(text.trim());
  const searching = term.length > 0;

  const inCategory = stores.filter((store) => !category || store.category === category.id);
  const foundStores = inCategory.filter(
    (store) => !searching || plain(`${store.name} ${store.kind}`).includes(term),
  );
  const foundItems = searching
    ? menuItems.filter(
        (item) =>
          inCategory.some((store) => store.slug === item.storeSlug) &&
          plain(`${item.name} ${item.description}`).includes(term),
      )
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
            <button
              type="button"
              aria-label="Notificações"
              onClick={comingSoon}
              className="relative flex size-11 items-center justify-center rounded-full bg-brand-mid"
            >
              <Bell className="size-5" strokeWidth={2} />
              <span className="absolute top-2.5 right-3 size-2 rounded-full bg-brand-pink" />
            </button>
          </div>

          <button
            type="button"
            onClick={comingSoon}
            className="mt-3 flex h-11 items-center gap-2 text-base font-medium"
          >
            <MapPin className="size-5 text-brand-pink" strokeWidth={2} />
            Rua das Flores, 120
            <ChevronDown className="ml-1 size-4" strokeWidth={2.25} />
          </button>

          <h1 className="mt-2 text-[29px] leading-tight font-bold">O que vai ser hoje?</h1>

          <div className="mt-4 flex h-[54px] items-center gap-3 rounded-full bg-card pr-[5px] pl-5 text-foreground">
            <Search className="size-5 shrink-0" strokeWidth={2} />
            <input
              ref={searchField}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              aria-label="Buscar prato ou loja"
              placeholder="Buscar prato ou loja"
              value={text}
              onChange={(event) => changeText(event.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-muted-foreground"
            />
            <button
              type="button"
              aria-label="Filtros"
              onClick={comingSoon}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand"
            >
              <SlidersHorizontal className="size-5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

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
                <span
                  className={`flex size-[74px] items-center justify-center rounded-[22px] text-brand ${tint} ${selected ? "ring-2 ring-brand" : ""}`}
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
            <section
              aria-label="Seu último pedido"
              className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[22px] bg-card p-3"
            >
              <div className="size-[62px] overflow-hidden rounded-[18px]">
                <img
                  src={lastOrder.photo}
                  alt={lastOrder.alt}
                  width={62}
                  height={62}
                  className="size-full scale-[1.45] object-cover"
                />
              </div>
              <div className="min-w-0 leading-snug">
                <h2 className="truncate text-base font-bold">{lastOrder.title}</h2>
                <p className="truncate text-sm text-muted-foreground">Seu último pedido</p>
                <p className="text-sm font-bold">{formatBRL(lastOrder.priceCents)}</p>
              </div>
              <button
                type="button"
                onClick={() => add(lastOrder.items, () => void goTo({ to: "/sacola" }))}
                className="h-11 rounded-full bg-secondary px-5 text-[15px] font-bold text-secondary-foreground"
              >
                Repetir
              </button>
            </section>

            <section className="mt-4 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] overflow-hidden rounded-3xl bg-primary text-primary-foreground">
              <div className="p-5">
                <h2 className="text-[22px] leading-tight font-bold">Rache a conta</h2>
                <p className="mt-2 max-w-[186px] text-[15px] leading-snug">
                  Cada amigo escolhe e paga a sua parte no Pix.
                </p>
                <button
                  type="button"
                  onClick={comingSoon}
                  className="mt-4 h-11 rounded-full bg-card px-[18px] text-[15px] font-bold text-secondary-foreground"
                >
                  Convidar amigos
                </button>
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
                className="text-[15px] font-semibold text-secondary-foreground"
              >
                Limpar
              </Link>
            ) : (
              <button
                type="button"
                onClick={comingSoon}
                className="text-[15px] font-semibold text-secondary-foreground"
              >
                Ver todas
              </button>
            )}
          </div>

          {foundStores.length > 0 ? (
            <ul className="mt-2 divide-y divide-border">
              {foundStores.map((store) => (
                <li key={store.slug}>
                  <Link
                    to="/loja/$slug"
                    params={{ slug: store.slug }}
                    className="flex items-center gap-4 py-3.5"
                  >
                    <img
                      src={store.photo}
                      alt={store.alt}
                      width={90}
                      height={90}
                      loading="lazy"
                      className="size-[90px] shrink-0 rounded-[20px] object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold">{store.name}</h3>
                      <p className="text-[15px] text-muted-foreground">{store.kind}</p>
                      <div className="mt-1.5 flex items-center gap-3.5 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1 font-bold text-foreground">
                          <Star className="size-4 fill-rating text-rating" />
                          {store.rating}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="size-4" strokeWidth={2} />
                          {store.minutes} min
                        </span>
                        <span
                          className={`flex items-center gap-1.5 ${store.deliveryCents === 0 ? "font-bold text-success" : ""}`}
                        >
                          <Bike className="size-4" strokeWidth={2} />
                          {formatFee(store.deliveryCents)}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-base text-muted-foreground">
              {searching
                ? "Nenhuma loja com esse nome."
                : `Ainda não há lojas de ${category?.name ?? "comida"} perto de você.`}
            </p>
          )}
        </section>

        {searching && (
          <section className="mt-8">
            <h2 className="text-[22px] font-bold">Itens</h2>
            {foundItems.length > 0 ? (
              <ul className="mt-2 divide-y divide-border">
                {foundItems.map((item) => (
                  <li key={item.id}>
                    <Link
                      to="/loja/$slug"
                      params={{ slug: item.storeSlug }}
                      className="flex items-center gap-4 py-3"
                    >
                      <img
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
                        </p>
                      </div>
                      <span className="shrink-0 text-base font-bold">
                        {formatBRL(item.priceCents)}
                      </span>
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

      <nav
        aria-label="Menu principal"
        className="fixed bottom-0 left-1/2 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        <Link
          to="/"
          aria-current="page"
          onClick={() => setText("")}
          className="flex flex-col items-center gap-1 text-xs font-bold text-foreground"
        >
          <span className="flex h-[30px] w-14 items-center justify-center rounded-full bg-tint-mint text-brand">
            <House className="size-[22px]" strokeWidth={2} />
          </span>
          Início
        </Link>
        <button
          type="button"
          onClick={() => {
            window.scrollTo({ top: 0 });
            searchField.current?.focus();
          }}
          className={tabClass}
        >
          <span className="flex h-[30px] w-14 items-center justify-center">
            <Search className="size-[22px]" strokeWidth={2} />
          </span>
          Buscar
        </button>
        <Link to="/pedido/$numero" params={{ numero: exampleOrder.number }} className={tabClass}>
          <span className="flex h-[30px] w-14 items-center justify-center">
            <ReceiptText className="size-[22px]" strokeWidth={2} />
          </span>
          Pedidos
        </Link>
        <button type="button" onClick={comingSoon} className={tabClass}>
          <span className="flex h-[30px] w-14 items-center justify-center">
            <User className="size-[22px]" strokeWidth={2} />
          </span>
          Perfil
        </button>
      </nav>
    </div>
  );
}
