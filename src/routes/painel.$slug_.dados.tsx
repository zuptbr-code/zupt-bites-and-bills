import { clockNow } from "@/lib/clock";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Ban,
  Bell,
  Bike,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  Link2,
  MapPin,
  MessageCircle,
  Printer,
  Share2,
  ShoppingBag,
  Store as StoreIcon,
  Zap,
  QrCode,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { OnOff, OpenSwitch, StatusBanner, StoreFrame, StoreNotFound } from "@/components/Panel";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { setAutoAccept, useAutoAcceptOn } from "@/components/useAutoAccept";
import { useShareStore } from "@/components/useShareStore";
import { autoAcceptText } from "@/lib/auto-accept";
import { formatFee } from "@/lib/cart";
import { couriersOf, paymentsText, storeAddressLine, storeLink } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { printerText } from "@/lib/print";
import { todayText } from "@/lib/hours";
import { PREVIEW_FROM_PANEL } from "@/lib/preview";
import { whatsappOf, whatsappText } from "@/lib/whatsapp";

export const Route = createFileRoute("/painel/$slug_/dados")({
  head: () =>
    pageHead(
      "Configurações da loja | Zupz",
      "Aberta ou fechada, perfil, endereço, horário, entrega, formas de pagamento, som, impressora e WhatsApp da loja.",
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
    | "/painel/$slug/entrega"
    | "/painel/$slug/pagamentos"
    | "/painel/$slug/impressora"
    | "/painel/$slug/whatsapp"
    | "/painel/$slug/bloqueados";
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
  const {
    ready,
    storeSignedIn,
    catalog,
    panelStore,
    setNewOrderSound,
    setStorePickup,
    setStoreLinkOnly,
  } = useApp();
  const share = useShareStore();
  const store = panelStore(slug);
  const autoAccept = useAutoAcceptOn(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/dados`} />;
  if (!store) return <StoreNotFound />;

  const link = storeLink(window.location.origin, store.slug);
  const couriers = couriersOf(slug, catalog).length;
  const deliveryText = `${store.minutes} min · ${formatFee(store.deliveryCents)} · ${couriers} ${couriers === 1 ? "entregador" : "entregadores"}`;

  return (
    <StoreFrame store={store} active="dados" className="pb-28">
      <ScreenHeader title={store.name} subtitle="Configurações da loja">
        <Link to="/painel" aria-label="Trocar de loja" className={`${backButtonClass} lg:hidden`}>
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
          {/* Etapa 75 (plano do fechamento final): the cartaz with the QR code, to print. */}
          <Link
            to="/painel/$slug/cartaz"
            params={{ slug }}
            className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card text-base font-bold"
          >
            <QrCode className="size-5 text-brand" strokeWidth={2} />
            Cartaz com QR code
          </Link>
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
            text={todayText(store.hours, clockNow()) ?? MISSING}
          />
          <MenuRow
            to="/painel/$slug/entrega"
            slug={slug}
            icon={Bike}
            title="Entrega e entregadores"
            text={deliveryText}
          />
          {/* Etapa 22: the ways the store accepts and the sound of a new order. */}
          <MenuRow
            to="/painel/$slug/pagamentos"
            slug={slug}
            icon={CreditCard}
            title="Formas de pagamento"
            text={paymentsText(store)}
          />
          <li className={rowClass}>
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
              <Bell className="size-[22px]" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 truncate text-[17px] font-semibold">Som de pedido novo</span>
            <OnOff
              on={store.newOrderSound}
              label="Som de pedido novo"
              onChange={(on) => setNewOrderSound(slug, on)}
            />
          </li>
          {/* Polimento 82: the new order is accepted by itself, on this device. */}
          <li className={rowClass} data-aceitar-automatico>
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
              <Zap className="size-[22px]" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block truncate text-[17px] font-semibold">
                Aceitar pedidos automático
              </span>
              <span className="block text-[15px] text-muted-foreground">
                {autoAcceptText(autoAccept, store.printer)}
              </span>
            </span>
            <OnOff
              on={autoAccept}
              label="Aceitar pedidos automático"
              onChange={(on) => setAutoAccept(slug, on)}
            />
          </li>
          {/* Polimento 67: the customer can pick the order up at the store, with no delivery. */}
          <li className={rowClass} data-aceito-retirada>
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
              <ShoppingBag className="size-[22px]" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block truncate text-[17px] font-semibold">Aceito retirada</span>
              <span className="block text-[15px] text-muted-foreground">
                O cliente busca na loja, sem entrega
              </span>
            </span>
            <OnOff
              on={store.pickup === true}
              label="Aceito retirada"
              onChange={(on) => setStorePickup(slug, on)}
            />
          </li>
          {/* Etapa 114 (docs/plano-so-pelo-link.md): only for a store the dono let. */}
          {store.linkOnlyAllowed === true && (
            <li className={rowClass} data-so-pelo-link>
              <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
                <Link2 className="size-[22px]" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 leading-snug">
                <span className="block truncate text-[17px] font-semibold">Loja só pelo link</span>
                <span className="block text-[15px] text-muted-foreground">
                  Só entra quem tem o link ou o QR code da loja
                </span>
              </span>
              <OnOff
                on={store.linkOnly === true}
                label="Loja só pelo link"
                onChange={(on) => setStoreLinkOnly(slug, on)}
              />
            </li>
          )}
          {/* Etapa 24: the thermal printer (tela 55). */}
          <MenuRow
            to="/painel/$slug/impressora"
            slug={slug}
            icon={Printer}
            title="Impressora"
            text={printerText(store.printer)}
          />
          {/* Etapa 43: the WhatsApp automático (tela 68). */}
          <MenuRow
            to="/painel/$slug/whatsapp"
            slug={slug}
            icon={MessageCircle}
            title="WhatsApp automático"
            text={whatsappText(whatsappOf(store))}
          />
          {/* Polimento 64: the customers the store blocked, with Desbloquear. */}
          <MenuRow
            to="/painel/$slug/bloqueados"
            slug={slug}
            icon={Ban}
            title="Clientes bloqueados"
            text="Quem não pode pedir na sua loja"
          />
        </ul>

        <div className="mt-3 pb-2">
          <Link
            to="/painel"
            className="flex h-12 items-center justify-center rounded-full border border-border bg-card text-base font-bold"
          >
            Trocar de loja
          </Link>
        </div>
      </main>
    </StoreFrame>
  );
}
