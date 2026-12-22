import { Link, Navigate } from "@tanstack/react-router";
import {
  Bell,
  Package,
  Store,
  User,
  Volume2,
  VolumeX,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { usePushAlerts } from "@/components/usePushAlerts";
import { PhoneCode } from "@/components/PhoneCode";

import { appDialogClass, appQuietButtonClass, useApp } from "@/components/AppProvider";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCourierAlert, useCourierAlertState } from "@/components/useCourierAlert";
import { getStore } from "@/lib/catalog";
import { invitesOf, toPickUp } from "@/lib/courier";
import { mapApps, mapLink } from "@/lib/maps";

// O app do entregador (fonte da verdade, seções 15.4 e 15.7): a coluna de celular, com a
// barra embaixo: Entregas, Ganhos (Etapa 29), Lojas e Conta.

type Tab = "entregas" | "ganhos" | "lojas" | "conta";

const tabs = [
  { id: "entregas", to: "/entregador", name: "Entregas", icon: Package },
  { id: "ganhos", to: "/entregador/ganhos", name: "Ganhos", icon: Wallet },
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
  // Etapa 27: the aviso de entrega rings on any screen of the courier app.
  useCourierAlert();
  // Etapa 54: and the aviso with the app closed.
  const { courierApp, courierAccount, phoneConfirmed } = useApp();
  usePushAlerts("entregador", courierApp.session !== null);
  // Etapa 57: the stores call the courier by his phone, so it is confirmed by code first. The
  // Conta screen stays open, to change the phone or leave.
  if (courierAccount && active !== "conta" && !phoneConfirmed("entregador")) {
    return (
      <PhoneCode
        area="entregador"
        phone={courierAccount.phone}
        title="Confirme o seu celular"
        subtitle="As lojas chamam você por este número."
        footer={
          <Link to="/entregador/conta" className="font-bold text-secondary-foreground">
            Trocar o celular ou sair
          </Link>
        }
      />
    );
  }
  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      {children}
      <CourierNav active={active} />
    </div>
  );
}

function CourierNav({ active }: { active: Tab }) {
  const { courierApp, courierAccount, catalog, orders } = useApp();
  const invites = courierAccount ? invitesOf(courierApp, catalog, courierAccount).length : 0;
  // Seção 15.4: Entregas shows how many orders are waiting for him to pick up.
  const toPick = courierAccount ? toPickUp(courierApp, catalog, orders, courierAccount).length : 0;
  return (
    <nav
      aria-label="Menu do entregador"
      className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
    >
      {tabs.map(({ id, to, name, icon }) => (
        <NavLink
          key={id}
          to={to}
          name={name}
          icon={icon}
          current={id === active}
          count={id === "lojas" ? invites : id === "entregas" ? toPick : 0}
          countName={
            id === "entregas"
              ? ["pedido para pegar", "pedidos para pegar"]
              : ["convite", "convites"]
          }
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
  countName,
}: {
  to: (typeof tabs)[number]["to"];
  name: string;
  icon: LucideIcon;
  current: boolean;
  count: number;
  countName: [string, string];
}) {
  return (
    <Link
      to={to}
      {...(current ? { "aria-current": "page" as const } : {})}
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
      {count > 0 && (
        <span className="sr-only">{`(${count} ${count === 1 ? countName[0] : countName[1]})`}</span>
      )}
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

/**
 * O aviso de entrega (Etapa 27): the banner that turns it on (the phone only plays after a
 * touch) and the faixa de chamado with Ver and Silenciar. Each screen puts it under its top.
 */
export function CourierAlerts() {
  const alert = useCourierAlertState();
  const store = alert.call ? getStore(alert.call.storeSlug) : undefined;
  if (!alert.banner && !alert.call) return null;
  return (
    <div className="space-y-3 px-5 pb-3">
      {alert.banner && (
        <button
          type="button"
          onClick={alert.unlock}
          className="flex w-full items-center gap-3 rounded-3xl bg-tint-cream p-4 text-left text-base font-semibold"
        >
          <Volume2 className="size-6 shrink-0 text-brand" strokeWidth={2} />
          Toque para ativar o aviso de entrega
        </button>
      )}
      {alert.call && (
        <div role="status" className="rounded-3xl bg-tint-cream p-4">
          <p className="flex items-center gap-3 text-[17px] font-bold">
            <Bell className="size-6 shrink-0 text-brand" strokeWidth={2} />
            Pedido pronto na {store?.name ?? "loja"}
          </p>
          <div className="mt-3 flex gap-2">
            <Link
              to="/entregador"
              search={{ aba: "pegar" }}
              className="flex h-12 flex-1 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground"
            >
              Ver
            </Link>
            {alert.ringing && (
              <button
                type="button"
                onClick={alert.silence}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
              >
                <VolumeX className="size-5" strokeWidth={2} />
                Silenciar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Abrir no mapa (Etapa 28): "Abrir com" Google Maps or Waze, which open with the address and
 * the route. The Zupt itself shows no map.
 */
export function MapDialog({
  open,
  onOpenChange,
  address,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address: string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className={appDialogClass}>
        <AlertDialogHeader className="space-y-2 text-left">
          <AlertDialogTitle className="text-[22px] font-bold">Abrir com</AlertDialogTitle>
          <AlertDialogDescription className="text-base text-muted-foreground">
            {address}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          {mapApps.map((app) => (
            <a
              key={app.id}
              href={mapLink(app.id, address)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onOpenChange(false)}
              className={courierMainButton}
            >
              {app.name}
            </a>
          ))}
          <AlertDialogCancel className={appQuietButtonClass}>Cancelar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
