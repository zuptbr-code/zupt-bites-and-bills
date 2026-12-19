import { Link } from "@tanstack/react-router";
import { House, ShieldAlert, Store as StoreIcon } from "lucide-react";
import type { ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { CountBadge } from "@/components/CountBadge";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { SignInPrompt } from "@/components/SignInPrompt";
import { statusNames, type StoreStatus } from "@/lib/admin";

const adminTabs = [
  { id: "inicio", to: "/admin", name: "Início", icon: House },
  { id: "lojas", to: "/admin/lojas", name: "Lojas", icon: StoreIcon },
] as const;

type AdminTab = (typeof adminTabs)[number]["id"];

/**
 * The bottom bar of the Painel da Zupt, like the store panel's (seção 3.1). Pedidos and
 * Problemas join in Etapa 13. The Lojas tab shows how many stores wait for approval.
 */
export function AdminNav({ active }: { active: AdminTab }) {
  const { catalog } = useApp();
  const waiting = catalog.stores.filter((store) => store.status === "aguardando").length;
  return (
    <nav
      aria-label="Menu do Painel da Zupt"
      className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-2 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
    >
      {adminTabs.map(({ id, to, name, icon: Icon }) => {
        const current = id === active;
        return (
          <Link
            key={id}
            to={to}
            {...(current ? { "aria-current": "page" as const } : {})}
            {...(id === "lojas" && waiting > 0
              ? {
                  "aria-label": `${name}, ${waiting === 1 ? "1 loja aguardando aprovação" : `${waiting} lojas aguardando aprovação`}`,
                }
              : {})}
            className={`flex flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
          >
            <span
              className={`relative flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
            >
              <Icon className="size-[22px]" strokeWidth={2} />
              {id === "lojas" && <CountBadge count={waiting} />}
            </span>
            {name}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Only the owner enters the Painel da Zupt. Signed out: "Entre na sua conta", like the
 * store panel. In another account: "Esta área é só para o dono da Zupt."
 */
export function AdminGate({ back, children }: { back: string; children: ReactNode }) {
  const { ready, signedIn, isOwner } = useApp();
  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (isOwner) return <>{children}</>;
  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <ScreenHeader title="Painel da Zupt">
        <Link to="/" aria-label="Voltar às compras" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      {signedIn ? (
        <div className="flex flex-col items-center px-8 pt-16 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
            <ShieldAlert className="size-8" strokeWidth={1.75} />
          </span>
          <h2 className="mt-5 text-2xl font-bold">Esta área é só para o dono da Zupt.</h2>
          <Link
            to="/"
            className="mt-7 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
          >
            Voltar para o início
          </Link>
        </div>
      ) : (
        <SignInPrompt text="Entre com a conta do dono da Zupt." back={back} />
      )}
    </div>
  );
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
