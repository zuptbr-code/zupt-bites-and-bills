import { clockNow } from "@/lib/clock";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ClipboardList,
  Eye,
  LogOut,
  Settings,
  UserRound,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { CountBadge } from "@/components/CountBadge";
import { Picture } from "@/components/Picture";
import { ScreenNotFound } from "@/components/ScreenMessage";
import { useAutoAccept } from "@/components/useAutoAccept";
import { useStoreCityNotice } from "@/components/useCities";
import { useNewOrderSound } from "@/components/useNewOrderSound";
import { usePushAlerts } from "@/components/usePushAlerts";
import { ZuptLogo } from "@/components/ZuptLogo";
import { storeNextChange } from "@/lib/catalog";
import { whenText } from "@/lib/hours";
import { ordersInTab } from "@/lib/orders";
import { PREVIEW_FROM_PANEL } from "@/lib/preview";
import type { Store } from "@/lib/sample-data";

export type PanelTab = "pedidos" | "itens" | "vendas" | "dados";

// Seção 14.4: Pedidos, Itens, Financeiro (Vendas until Etapa 22) and Configurações.
const panelTabs = [
  { id: "pedidos", to: "/painel/$slug", name: "Pedidos", icon: ClipboardList },
  { id: "itens", to: "/painel/$slug/itens", name: "Itens", icon: UtensilsCrossed },
  { id: "vendas", to: "/painel/$slug/vendas", name: "Financeiro", icon: Wallet },
  { id: "dados", to: "/painel/$slug/dados", name: "Configurações", icon: Settings },
] as const;

/**
 * The bar of a form screen: fixed at the bottom on the phone; on the computer it sits at the
 * end of the card (Etapa 22). On the tablet (Etapa T7 do polimento), in the middle of the part
 * of the screen beside the menu.
 */
export const panelBarClass =
  "fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 md:left-[calc(50%+8rem)] md:max-w-[min(480px,calc(100%-16rem))] border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:max-w-none lg:translate-x-0 lg:pb-5";

/** Read out after the tab's name, which is the text on the screen (Etapa 44). */
function waitingText(waiting: number) {
  return `(${waiting === 1 ? "1 pedido novo" : `${waiting} pedidos novos`})`;
}

/** The bottom bar of the store panel on the phone (fonte da verdade, Tela 26). */
export function PanelNav({ slug, active }: { slug: string; active: PanelTab }) {
  const { ready, orders } = useApp();
  // The orders waiting for the store, on the Pedidos tab (Etapa 9).
  const waiting = ready ? ordersInTab(orders, slug, "novos").length : 0;
  return (
    <nav
      aria-label="Menu da loja"
      className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:hidden"
    >
      {panelTabs.map(({ id, to, name, icon: Icon }) => {
        const current = id === active;
        return (
          <Link
            key={id}
            to={to}
            params={{ slug }}
            {...(current ? { "aria-current": "page" as const } : {})}
            className={`flex min-w-0 flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
          >
            <span
              className={`relative flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
            >
              <Icon className="size-[22px]" strokeWidth={2} />
              {id === "pedidos" && <CountBadge count={waiting} />}
            </span>
            {name}
            {id === "pedidos" && waiting > 0 && (
              <span className="sr-only">{waitingText(waiting)}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The menu of the Painel da loja on the computer (seção 14.4): logo and "Painel da loja"; the
 * open store with Trocar de loja and Aberta / Fechada; the options; Ver minha loja; at the
 * foot, the account's name, Minha conta and Sair. Without a store open (Suas lojas, Cadastrar
 * loja and Minha conta), only the logo and the foot.
 */
function StoreMenu({ store, active }: { store?: Store; active?: PanelTab }) {
  const { ready, orders, storeProfile, storeSignOut } = useApp();
  const navigate = useNavigate();
  const waiting = ready && store ? ordersInTab(orders, store.slug, "novos").length : 0;
  return (
    <div className="flex h-full flex-col bg-brand text-brand-foreground">
      <div className="flex items-center gap-3 px-6 pt-7 pb-5">
        <ZuptLogo className="h-8 w-auto" />
        <span className="text-[15px] leading-tight font-semibold">Painel da loja</span>
      </div>
      <div className="flex-1 overflow-y-auto px-3">
        {store && (
          <>
            <div className="flex items-center gap-3 px-3 pb-1">
              <Picture
                src={store.photo}
                alt={`Logo da ${store.name}`}
                className="size-11 shrink-0 rounded-[14px] object-cover"
              />
              <span className="min-w-0 leading-snug">
                <span className="block truncate text-base font-bold">{store.name}</span>
                <Link to="/painel" className="text-[15px] font-medium underline">
                  Trocar de loja
                </Link>
              </span>
            </div>
            <div className="mt-3 text-foreground">
              <OpenSwitch store={store} />
            </div>
            <nav aria-label="Menu da loja" className="mt-4 space-y-1">
              {panelTabs.map(({ id, to, name, icon: Icon }) => {
                const current = id === active;
                return (
                  <Link
                    key={id}
                    to={to}
                    params={{ slug: store.slug }}
                    activeOptions={{ exact: true, includeSearch: false }}
                    {...(current ? { "aria-current": "page" as const } : {})}
                    className={`flex h-12 items-center gap-3 rounded-2xl px-4 text-base ${current ? "bg-brand-soft font-bold" : "font-medium"}`}
                  >
                    <Icon className="size-[22px] shrink-0" strokeWidth={2} />
                    <span className="flex-1">
                      {name}
                      {id === "pedidos" && waiting > 0 && (
                        <span className="sr-only">{waitingText(waiting)}</span>
                      )}
                    </span>
                    {id === "pedidos" && waiting > 0 && (
                      <span
                        aria-hidden
                        className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-sm font-bold text-primary-foreground"
                      >
                        {waiting}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            <Link
              to="/loja/$slug"
              params={{ slug: store.slug }}
              search={{ previa: PREVIEW_FROM_PANEL }}
              className="mt-1 flex h-12 items-center gap-3 rounded-2xl px-4 text-base font-medium"
            >
              <Eye className="size-[22px] shrink-0" strokeWidth={2} />
              Ver minha loja
            </Link>
          </>
        )}
      </div>
      <div className="border-t border-brand-soft px-6 pt-4 pb-5">
        <p className="truncate text-[15px] font-semibold">{storeProfile.name}</p>
        <Link
          to="/painel/conta"
          className="mt-2 flex h-11 items-center gap-3 text-base font-semibold"
        >
          <UserRound className="size-5" strokeWidth={2} />
          Minha conta
        </Link>
        <button
          type="button"
          onClick={() => {
            // Leave first, so the screen does not ask to sign in again on the way out.
            void navigate({ to: "/painel/entrar" }).then(storeSignOut);
          }}
          className="flex h-11 items-center gap-3 text-base font-semibold"
        >
          <LogOut className="size-5" strokeWidth={2} />
          Sair
        </button>
      </div>
    </div>
  );
}

/**
 * "Sair da conta de loja" on the phone: in Minha conta (Etapa 16) and, since 28/12/2026 (pedido
 * do dono), also in Suas lojas. It leaves first, so the screen does not ask to sign in again on
 * the way out, and signs out only of the Painel da loja.
 */
export function StoreSignOutButton({ className = "" }: { className?: string | undefined }) {
  const { storeSignOut } = useApp();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => {
        void navigate({ to: "/painel/entrar" }).then(storeSignOut);
      }}
      className={`flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground ${className}`}
    >
      <LogOut className="size-5" strokeWidth={2} />
      Sair da conta de loja
    </button>
  );
}

/**
 * The sound and the tab title of an open store (Etapa 22) and, with the switch on, the new
 * orders accepted by themselves (Polimento 82); nothing to draw.
 */
function NewOrderSound({ store }: { store: Store }) {
  useNewOrderSound(store);
  useAutoAccept(store);
  return null;
}

/**
 * The frame of every screen of the Painel da loja (Etapa 22, seção 14.4). Computer (1024 px
 * or wider): the menu fixed on the left and the screen in a card; `wide` uses the width up
 * to 1280 px (Pedidos and Pedido), the other screens keep a narrower card; `cards` drops the
 * card around the screen, for a screen made of its own cards (Financeiro da loja). Phone: the
 * same column as before, with the bottom bar on the 4 main screens (`active`).
 */
export function StoreFrame({
  store,
  active,
  wide = false,
  cards = false,
  className = "",
  children,
}: {
  store?: Store | undefined;
  active?: PanelTab;
  wide?: boolean;
  cards?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { storeSignedIn } = useApp();
  // Etapa 54: the aviso of pedido novo with the panel closed.
  usePushAlerts("loja", storeSignedIn);
  return (
    <div className="min-h-screen bg-card lg:bg-background">
      {/* Etapa T7 do polimento: the menu on the side from 768 px (the tablet standing up too). */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 md:block">
        <StoreMenu {...(store ? { store } : {})} {...(active ? { active } : {})} />
      </aside>
      <div className="md:pl-64">
        <div className="lg:px-8 lg:py-8">
          <div
            className={`mx-auto min-h-screen w-full max-w-[480px] bg-card ${className} lg:min-h-0 ${cards ? "lg:bg-transparent lg:pb-0" : "lg:rounded-3xl lg:border lg:border-border lg:pb-2"} ${wide || cards ? "lg:max-w-[1280px]" : "lg:max-w-[720px]"}`}
          >
            {children}
          </div>
        </div>
      </div>
      {store && active && <PanelNav slug={store.slug} active={active} />}
      {store && <NewOrderSound store={store} />}
    </div>
  );
}

/** An on/off switch big enough for a thumb. */
export function OnOff({
  on,
  label,
  onChange,
  disabled = false,
}: {
  on: boolean;
  label: string;
  onChange: (on: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-8 w-[52px] shrink-0 rounded-full transition-colors disabled:opacity-40 ${on ? "bg-brand" : "bg-muted-foreground/35"}`}
    >
      <span
        aria-hidden
        className={`absolute top-1 left-1 size-6 rounded-full bg-card transition-transform ${on ? "translate-x-5" : ""}`}
      />
    </button>
  );
}

/** "Loja aberta" / "Loja fechada" with the switch that turns orders on or off. */
export function OpenSwitch({ store }: { store: Store }) {
  const { setStoreOpen } = useApp();
  // Etapa 36: when the store opens or closes by itself (the hours, or the switch holding).
  const now = clockNow();
  const next = storeNextChange(store, now);
  const when = next ? ` ${store.open ? "Fecha" : "Abre"} ${whenText(next, now)}.` : "";
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-3xl p-4 ${store.open ? "bg-tint-mint" : "bg-background"}`}
    >
      <span className="min-w-0 leading-snug">
        <span className="block text-[17px] font-bold">
          {store.open ? "Loja aberta" : "Loja fechada"}
        </span>
        <span className="block text-[15px] text-muted-foreground">
          {next
            ? `${store.open ? "Recebendo pedidos." : "Os clientes não conseguem pedir."}${when}`
            : store.open
              ? "Recebendo pedidos"
              : "Os clientes não conseguem pedir"}
        </span>
      </span>
      <OnOff
        on={store.open}
        label="Receber pedidos"
        // Only a store approved by the Zupt can open (seção 8, Situação da loja).
        disabled={store.status !== "aprovada"}
        onChange={(open) => setStoreOpen(store.slug, open)}
      />
    </div>
  );
}

/**
 * The banner on top of the 4 panel tabs while the store is not approved (seção 8). In
 * Dados da loja, a store that was not approved can ask for a new review. Etapa 111: below it,
 * the notice of the city not liberated or paused (docs/plano-cidades.md).
 */
export function StatusBanner({
  store,
  canAskReview = false,
}: {
  store: Store;
  canAskReview?: boolean;
}) {
  const { moveStoreStatus } = useApp();
  const cityNotice = useStoreCityNotice(store.address);
  const cityBanner = cityNotice && (
    <div role="status" className="mb-3 rounded-3xl bg-background p-4 text-[15px]">
      <p>{cityNotice}</p>
    </div>
  );
  if (store.status === "aprovada") return cityBanner;
  const text =
    store.status === "aguardando"
      ? "Sua loja está esperando a aprovação da Zupz. Enquanto isso, monte os itens e o perfil."
      : store.status === "nao-aprovada"
        ? `A Zupz não aprovou a sua loja: ${store.statusReason}`
        : `A Zupz suspendeu a sua loja: ${store.statusReason}`;
  return (
    <>
      <div role="status" className="mb-3 rounded-3xl bg-background p-4 text-[15px]">
        <p>{text}</p>
        {canAskReview && store.status === "nao-aprovada" && (
          <button
            type="button"
            onClick={() => moveStoreStatus(store.slug, "aguardando", "loja")}
            className="mt-3 flex h-12 w-full items-center justify-center rounded-full bg-secondary text-base font-bold text-secondary-foreground"
          >
            Pedir nova análise
          </button>
        )}
      </div>
      {cityBanner}
    </>
  );
}

export function StoreNotFound() {
  return (
    <ScreenNotFound title="Loja não encontrada" text="Não achamos uma loja com esse endereço." />
  );
}
