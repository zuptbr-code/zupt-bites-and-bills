import { Link, createFileRoute } from "@tanstack/react-router";
import { Bike, ChevronRight, Clock, Eye, MapPin, Share2, Store as StoreIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { OpenSwitch, PanelNav, StatusBanner, StoreNotFound } from "@/components/Panel";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { useShareStore } from "@/components/useShareStore";
import { formatFee } from "@/lib/cart";
import { couriersOf, getStore, storeAddressLine, storeLink } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { todayText } from "@/lib/hours";
import { PREVIEW_FROM_PANEL } from "@/lib/preview";

export const Route = createFileRoute("/painel/$slug_/dados")({
  head: () =>
    pageHead(
      "Dados da loja | Zupt",
      "Aberta ou fechada, perfil, endereço, horário e entrega da loja.",
      true,
    ),
  component: StoreDataPage,
});

const MISSING = "Falta preencher";
const rowClass = "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 py-[11px]";

/** The same row as in Perfil: icon, title, a short text and the arrow. */
function MenuRow({
  to,
  slug,
  icon: Icon,
  title,
  text,
}: {
  to:
    | "/painel/$slug/perfil"
    | "/painel/$slug/endereco"
    | "/painel/$slug/horario"
    | "/painel/$slug/entrega";
  slug: string;
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <li>
      <Link to={to} params={{ slug }} className={rowClass}>
        <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
          <Icon className="size-[22px]" strokeWidth={1.75} />
        </span>
        <span className="min-w-0 leading-snug">
          <span className="block truncate text-[17px] font-semibold">{title}</span>
          <span className="block truncate text-[15px] text-muted-foreground">{text}</span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
      </Link>
    </li>
  );
}

function StoreDataPage() {
  const { slug } = Route.useParams();
  const { ready, signedIn, catalog } = useApp();
  const share = useShareStore();
  const store = getStore(slug, catalog);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!signedIn) return <PanelSignIn back={`/painel/${slug}/dados`} />;
  if (!store) return <StoreNotFound />;

  const link = storeLink(window.location.origin, store.slug);
  const couriers = couriersOf(slug, catalog).length;
  const deliveryText = `${store.minutes} min · ${formatFee(store.deliveryCents)} · ${couriers} ${couriers === 1 ? "entregador" : "entregadores"}`;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title={store.name} subtitle="Dados da loja">
        <Link to="/painel" aria-label="Trocar de loja" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <main className="px-5">
        <StatusBanner store={store} canAskReview />
        <OpenSwitch store={store} />

        <section
          aria-label="Cartão da loja"
          className="mt-3 flex items-center gap-3.5 rounded-3xl bg-background p-4"
        >
          <Picture
            src={store.photo}
            alt={`Logo da ${store.name}`}
            className="size-16 shrink-0 rounded-[18px] object-cover"
          />
          <span className="min-w-0 flex-1 leading-snug">
            <span className="block truncate text-[17px] font-bold">{store.name}</span>
            <span className="block truncate text-[15px] text-muted-foreground">{link}</span>
          </span>
        </section>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Link
            to="/loja/$slug"
            params={{ slug }}
            search={{ previa: PREVIEW_FROM_PANEL }}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card text-base font-bold"
          >
            <Eye className="size-5 text-brand" strokeWidth={2} />
            Ver minha loja
          </Link>
          <button
            type="button"
            onClick={() => void share(store)}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
          >
            <Share2 className="size-5" strokeWidth={2} />
            Compartilhar
          </button>
        </div>

        <ul className="mt-2 divide-y divide-border">
          <MenuRow
            to="/painel/$slug/perfil"
            slug={slug}
            icon={StoreIcon}
            title="Perfil da loja"
            text="Logo, capa, nome e sobre"
          />
          <MenuRow
            to="/painel/$slug/endereco"
            slug={slug}
            icon={MapPin}
            title="Endereço e contato"
            text={storeAddressLine(store.address) ?? MISSING}
          />
          <MenuRow
            to="/painel/$slug/horario"
            slug={slug}
            icon={Clock}
            title="Horário"
            text={todayText(store.hours, new Date()) ?? MISSING}
          />
          <MenuRow
            to="/painel/$slug/entrega"
            slug={slug}
            icon={Bike}
            title="Entrega e entregadores"
            text={deliveryText}
          />
        </ul>

        <div className="mt-3 grid grid-cols-2 gap-2 pb-2">
          <Link
            to="/painel"
            className="flex h-12 items-center justify-center rounded-full border border-border bg-card text-base font-bold"
          >
            Trocar de loja
          </Link>
          <Link
            to="/"
            className="flex h-12 items-center justify-center rounded-full border border-border bg-card text-base font-bold"
          >
            Voltar às compras
          </Link>
        </div>
      </main>
      <PanelNav slug={slug} active="dados" />
    </div>
  );
}
