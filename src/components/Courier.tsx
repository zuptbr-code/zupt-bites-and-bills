import { Link, Navigate } from "@tanstack/react-router";
import { Package, Store, User, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { invitesOf } from "@/lib/courier";

// O app do entregador (fonte da verdade, seções 15.4 e 15.7): a coluna de celular, com a
// barra embaixo. Ganhos entra na Etapa 29.

type Tab = "entregas" | "lojas" | "conta";

const tabs = [
  { id: "entregas", to: "/entregador", name: "Entregas", icon: Package },
  { id: "lojas", to: "/entregador/lojas", name: "Lojas", icon: Store },
  { id: "conta", to: "/entregador/conta", name: "Conta", icon: User },
] as const;

/** The blank page while the device data is read. */
export function CourierLoading() {
  return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
}

/**
 * Outside the conta de entregador: opens Entrar (entregador), which comes back to the screen
 * that was opening (seção 15.7).
 */
export function CourierSignIn({ back }: { back: string }) {
  return <Navigate to="/entregador/entrar" search={{ volta: back }} replace />;
}

export function CourierFrame({ active, children }: { active: Tab; children: ReactNode }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      {children}
      <CourierNav active={active} />
    </div>
  );
}

function CourierNav({ active }: { active: Tab }) {
  const { courierApp, courierAccount, catalog } = useApp();
  const invites = courierAccount ? invitesOf(courierApp, catalog, courierAccount).length : 0;
  return (
    <nav
      aria-label="Menu do entregador"
      className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-3 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
    >
      {tabs.map(({ id, to, name, icon }) => (
        <NavLink
          key={id}
          to={to}
          name={name}
          icon={icon}
          current={id === active}
          count={id === "lojas" ? invites : 0}
        />
      ))}
    </nav>
  );
}

function NavLink({
  to,
  name,
  icon: Icon,
  current,
  count,
}: {
  to: (typeof tabs)[number]["to"];
  name: string;
  icon: LucideIcon;
  current: boolean;
  count: number;
}) {
  return (
    <Link
      to={to}
      {...(current ? { "aria-current": "page" as const } : {})}
      aria-label={count > 0 ? `${name}, ${count} ${count === 1 ? "convite" : "convites"}` : name}
      className={`flex flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
    >
      <span
        className={`relative flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
      >
        <Icon className="size-[22px]" strokeWidth={2} />
        {count > 0 && (
          <span
            aria-hidden
            className="absolute -top-1 right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground"
          >
            {count}
          </span>
        )}
      </span>
      {name}
    </Link>
  );
}

/** A screen or a part with nothing to show: the icon, the text and one way forward. */
export function CourierEmpty({
  icon: Icon,
  text,
  children,
}: {
  icon: LucideIcon;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-8 pt-12 text-center">
      <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
        <Icon className="size-8" strokeWidth={1.75} />
      </span>
      <p className="mt-5 text-[17px] leading-snug">{text}</p>
      {children}
    </div>
  );
}

export const courierMainButton =
  "flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground";
export const courierQuietButton =
  "flex h-12 items-center justify-center rounded-full border border-border bg-card px-5 text-base font-bold";
