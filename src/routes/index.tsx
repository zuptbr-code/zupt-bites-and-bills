import { createFileRoute } from "@tanstack/react-router";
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

import { ZuptLogo } from "@/components/ZuptLogo";
import { photos } from "@/lib/photos";

const description =
  "Peça comida, mercado, farmácia e itens para pet perto de você, e rache a conta com os amigos no Pix.";

export const Route = createFileRoute("/")({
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

const categories: { name: string; icon: LucideIcon; tint: string }[] = [
  { name: "Comida", icon: Utensils, tint: "bg-tint-pink" },
  { name: "Mercado", icon: ShoppingBasket, tint: "bg-tint-mint" },
  { name: "Farmácia", icon: Pill, tint: "bg-tint-cream" },
  { name: "Pet", icon: PawPrint, tint: "bg-tint-pink" },
];

const stores = [
  {
    name: "Brasa do Bairro",
    kind: "Hambúrguer",
    rating: "4,8",
    time: "25 min",
    fee: "R$ 4,90",
    photo: photos.hamburguer,
    alt: "Hambúrguer artesanal",
  },
  {
    name: "Cantina da Nona",
    kind: "Massas",
    rating: "4,9",
    time: "40 min",
    fee: "Grátis",
    photo: photos.massa,
    alt: "Prato de massa com molho de tomate e manjericão",
  },
  {
    name: "Mercado Sol",
    kind: "Mercado",
    rating: "4,7",
    time: "35 min",
    fee: "R$ 3,90",
    photo: photos.cesta,
    alt: "Cesta com pão, frutas e verduras",
  },
];

const tabs: { name: string; icon: LucideIcon; active?: boolean }[] = [
  { name: "Início", icon: House, active: true },
  { name: "Buscar", icon: Search },
  { name: "Pedidos", icon: ReceiptText },
  { name: "Perfil", icon: User },
];

function Index() {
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
              className="relative flex size-11 items-center justify-center rounded-full bg-brand-soft"
            >
              <Bell className="size-5" strokeWidth={2} />
              <span className="absolute top-2.5 right-3 size-2 rounded-full bg-brand-pink" />
            </button>
          </div>

          <button type="button" className="mt-3 flex h-11 items-center gap-2 text-base font-medium">
            <MapPin className="size-5 text-brand-pink" strokeWidth={2} />
            Rua das Flores, 120
            <ChevronDown className="ml-1 size-4" strokeWidth={2.25} />
          </button>

          <h1 className="mt-2 text-[29px] leading-tight font-bold">O que vai ser hoje?</h1>

          <div className="mt-4 flex h-[54px] items-center gap-3 rounded-full bg-card pr-[5px] pl-5 text-foreground">
            <Search className="size-5 shrink-0" strokeWidth={2} />
            <input
              type="text"
              inputMode="search"
              aria-label="Buscar prato ou loja"
              placeholder="Buscar prato ou loja"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-muted-foreground"
            />
            <button
              type="button"
              aria-label="Filtros"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand"
            >
              <SlidersHorizontal className="size-5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <main className="px-5">
        <nav aria-label="Categorias" className="mt-5 grid grid-cols-4 gap-2">
          {categories.map(({ name, icon: Icon, tint }) => (
            <button key={name} type="button" className="flex flex-col items-center gap-2">
              <span
                className={`flex size-[74px] items-center justify-center rounded-[22px] text-brand ${tint}`}
              >
                <Icon size={31} strokeWidth={1.5} />
              </span>
              <span className="text-[15px] font-medium">{name}</span>
            </button>
          ))}
        </nav>

        <section
          aria-label="Seu último pedido"
          className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[22px] bg-card p-3"
        >
          <img
            src={photos.hamburguerBatata}
            alt="Hambúrguer artesanal com batata"
            width={62}
            height={62}
            className="size-[62px] rounded-2xl object-cover"
          />
          <div className="min-w-0 leading-snug">
            <h2 className="truncate text-base font-bold">Clássico e batata</h2>
            <p className="truncate text-sm text-muted-foreground">Seu último pedido</p>
            <p className="text-sm font-bold">R$ 44,90</p>
          </div>
          <button
            type="button"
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

        <section className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[22px] font-bold">Perto de você</h2>
            <button type="button" className="text-[15px] font-semibold text-secondary-foreground">
              Ver todas
            </button>
          </div>

          <ul className="mt-2 divide-y divide-border">
            {stores.map((store) => (
              <li key={store.name} className="flex items-center gap-4 py-3.5">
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
                      {store.time}
                    </span>
                    <span
                      className={`flex items-center gap-1.5 ${store.fee === "Grátis" ? "font-bold text-success" : ""}`}
                    >
                      <Bike className="size-4" strokeWidth={2} />
                      {store.fee}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <nav
        aria-label="Menu principal"
        className="fixed bottom-0 left-1/2 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        {tabs.map(({ name, icon: Icon, active }) => (
          <button
            key={name}
            type="button"
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center gap-1 text-xs ${active ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
          >
            <span
              className={`flex h-[30px] w-14 items-center justify-center rounded-full ${active ? "bg-tint-mint text-brand" : ""}`}
            >
              <Icon className="size-[22px]" strokeWidth={2} />
            </span>
            {name}
          </button>
        ))}
      </nav>
    </div>
  );
}
