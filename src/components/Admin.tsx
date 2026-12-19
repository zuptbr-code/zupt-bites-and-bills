import { Link, Navigate } from "@tanstack/react-router";
import { ClipboardList, House, MessageCircleWarning, Store as StoreIcon } from "lucide-react";
import type { ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { CountBadge } from "@/components/CountBadge";
import { statusNames, unansweredCount, type StoreStatus } from "@/lib/admin";

const adminTabs = [
  { id: "inicio", to: "/admin", name: "Início", icon: House },
  { id: "lojas", to: "/admin/lojas", name: "Lojas", icon: StoreIcon },
  { id: "pedidos", to: "/admin/pedidos", name: "Pedidos", icon: ClipboardList },
  { id: "problemas", to: "/admin/problemas", name: "Problemas", icon: MessageCircleWarning },
] as const;

type AdminTab = (typeof adminTabs)[number]["id"];

/**
 * The bottom bar of the Painel da Zupt, like the store panel's (seção 3.1). Lojas shows how
 * many stores wait for approval; Problemas, how many problems have no answer.
 */
export function AdminNav({ active }: { active: AdminTab }) {
  const { catalog, orders } = useApp();
  const waiting = catalog.stores.filter((store) => store.status === "aguardando").length;
  const unanswered = unansweredCount(orders);
  const badge: Partial<Record<AdminTab, { count: number; label: string }>> = {
    lojas: {
      count: waiting,
      label:
        waiting === 1 ? "1 loja aguardando aprovação" : `${waiting} lojas aguardando aprovação`,
    },
    problemas: {
      count: unanswered,
      label: unanswered === 1 ? "1 problema sem resposta" : `${unanswered} problemas sem resposta`,
    },
  };
  return (
    <nav
      aria-label="Menu do Painel da Zupt"
      className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
    >
      {adminTabs.map(({ id, to, name, icon: Icon }) => {
        const current = id === active;
        const count = badge[id]?.count ?? 0;
        return (
          <Link
            key={id}
            to={to}
            {...(current ? { "aria-current": "page" as const } : {})}
            {...(count > 0 ? { "aria-label": `${name}, ${badge[id]?.label}` } : {})}
            className={`flex flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
          >
            <span
              className={`relative flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
            >
              <Icon className="size-[22px]" strokeWidth={2} />
              <CountBadge count={count} />
            </span>
            {name}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Only the owner enters the Painel da Zupt, with its own account (Etapa 16). Outside it, every
 * screen opens Entrar (dono), which comes back to the screen that was opening.
 */
export function AdminGate({ back, children }: { back: string; children: ReactNode }) {
  const { ready, isOwner } = useApp();
  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (isOwner) return <>{children}</>;
  return <Navigate to="/admin/entrar" search={{ volta: back }} replace />;
}

/** The store's situation: green for Aprovada, pink for what needs attention (seção 3.1). */
export function StatusChip({ status }: { status: StoreStatus }) {
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-sm font-semibold ${status === "aprovada" ? "bg-tint-mint text-brand" : "bg-tint-pink text-secondary-foreground"}`}
    >
      {statusNames[status]}
    </span>
  );
}

/** The filter buttons on top of Lojas, Pedidos and Problemas, each with its count. */
export function FilterChips<Id extends string>({
  options,
  value,
  onPick,
}: {
  options: { id: Id; name: string; count: number }[];
  value: Id;
  onPick: (id: Id) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Filtros"
      className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
    >
      {options.map((one) => {
        const on = one.id === value;
        return (
          <button
            key={one.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(one.id)}
            className={`h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap ${on ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}
          >
            {one.name} ({one.count})
          </button>
        );
      })}
    </div>
  );
}

/** Empty list of the Painel da Zupt ("Nenhuma loja aqui.", "Nenhum pedido aqui."...). */
export function EmptyList({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center pt-14 text-center">
      <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
        {icon}
      </span>
      <h2 className="mt-5 text-[22px] font-bold">{text}</h2>
    </div>
  );
}
