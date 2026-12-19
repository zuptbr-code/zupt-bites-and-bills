import { Link } from "@tanstack/react-router";
import { ClipboardList, Store as StoreIcon, UtensilsCrossed, Wallet } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { CountBadge } from "@/components/CountBadge";
import { ScreenNotFound } from "@/components/ScreenMessage";
import { ordersInTab } from "@/lib/orders";
import type { Store } from "@/lib/sample-data";

type PanelTab = "pedidos" | "itens" | "dados" | "vendas";

const panelTabs = [
  { id: "pedidos", to: "/painel/$slug", name: "Pedidos", icon: ClipboardList },
  { id: "itens", to: "/painel/$slug/itens", name: "Itens", icon: UtensilsCrossed },
  { id: "dados", to: "/painel/$slug/dados", name: "Dados", icon: StoreIcon },
  { id: "vendas", to: "/painel/$slug/vendas", name: "Vendas", icon: Wallet },
] as const;

/** The bottom bar of the store panel (fonte da verdade, Tela 26). */
export function PanelNav({ slug, active }: { slug: string; active: PanelTab }) {
  const { ready, orders } = useApp();
  // The orders waiting for the store, on the Pedidos tab (Etapa 9).
  const waiting = ready ? ordersInTab(orders, slug, "novos").length : 0;
  return (
    <nav
      aria-label="Menu da loja"
      className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
    >
      {panelTabs.map(({ id, to, name, icon: Icon }) => {
        const current = id === active;
        return (
          <Link
            key={id}
            to={to}
            params={{ slug }}
            {...(current ? { "aria-current": "page" as const } : {})}
            {...(id === "pedidos" && waiting > 0
              ? {
                  "aria-label": `${name}, ${waiting === 1 ? "1 pedido novo" : `${waiting} pedidos novos`}`,
                }
              : {})}
            className={`flex flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
          >
            <span
              className={`relative flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
            >
              <Icon className="size-[22px]" strokeWidth={2} />
              {id === "pedidos" && <CountBadge count={waiting} />}
            </span>
            {name}
          </Link>
        );
      })}
    </nav>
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
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-3xl p-4 ${store.open ? "bg-tint-mint" : "bg-background"}`}
    >
      <span className="min-w-0 leading-snug">
        <span className="block text-[17px] font-bold">
          {store.open ? "Loja aberta" : "Loja fechada"}
        </span>
        <span className="block text-[15px] text-muted-foreground">
          {store.open ? "Recebendo pedidos" : "Os clientes não conseguem pedir"}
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
 * Dados da loja, a store that was not approved can ask for a new review.
 */
export function StatusBanner({
  store,
  canAskReview = false,
}: {
  store: Store;
  canAskReview?: boolean;
}) {
  const { moveStoreStatus } = useApp();
  if (store.status === "aprovada") return null;
  const text =
    store.status === "aguardando"
      ? "Sua loja está esperando a aprovação da Zupt. Enquanto isso, monte os itens e o perfil."
      : store.status === "nao-aprovada"
        ? `A Zupt não aprovou a sua loja: ${store.statusReason}`
        : `A Zupt suspendeu a sua loja: ${store.statusReason}`;
  return (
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
  );
}

export function StoreNotFound() {
  return (
    <ScreenNotFound title="Loja não encontrada" text="Não achamos uma loja com esse endereço." />
  );
}
