import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  BellRing,
  Bike,
  ChevronRight,
  CircleHelp,
  Download,
  Heart,
  LogOut,
  MapPin,
  MessageCircle,
  Pencil,
  RotateCcw,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { BottomNav } from "@/components/BottomNav";
import { useStoreMode } from "@/components/StoreMode";
import { useCustomerPush } from "@/components/useCustomerPush";
import { OnOff } from "@/components/Panel";
import { useInstallApp } from "@/hooks/use-install-app";
import { SignInPrompt } from "@/components/SignInPrompt";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CUSTOMER_PUSH_TEXT } from "@/lib/aviso-do-cliente";
import { paymentText } from "@/lib/cart";
import { WHATSAPP_ON } from "@/lib/whatsapp";
import { getStore, storeShows } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/perfil")({
  head: () =>
    pageHead("Perfil | Zupz", "Seus endereços, formas de pagamento, avisos e ajuda no Zupz.", true),
  component: ProfilePage,
});

const rowClass = "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 py-[11px]";

function RowBody({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text?: string }) {
  return (
    <>
      <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
        <Icon className="size-[22px]" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 leading-snug">
        <span className="block truncate text-[17px] font-semibold">{title}</span>
        {text && <span className="block truncate text-[15px] text-muted-foreground">{text}</span>}
      </span>
      <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
    </>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <li>{children}</li>;
}

function ProfilePage() {
  const {
    ready,
    addresses,
    payment,
    unread,
    profile,
    signedIn,
    signOut,
    favorites,
    notify,
    catalog,
    customerWhatsapp,
    setCustomerWhatsapp,
  } = useApp();
  const { installed, install } = useInstallApp();
  const navigate = useNavigate();
  // Etapa 115 (docs/plano-so-pelo-link.md, D6): in the store mode, no "Quero vender no Zupz" and
  // no "Quero fazer entregas".
  const storeMode = useStoreMode() !== null;
  // Only the favorites the customer can see now (seção 8, Etapa 12).
  const shown = favorites.filter((slug) => {
    const store = getStore(slug, catalog);
    return store !== undefined && storeShows(store, catalog);
  }).length;
  const favoriteText = shown === 0 ? "Nenhuma loja" : shown === 1 ? "1 loja" : `${shown} lojas`;
  const labels = addresses.map((address) => address.label);
  const addressText =
    labels.length === 0
      ? "Nenhum endereço"
      : labels.length <= 2
        ? labels.join(" e ")
        : `${labels.length} endereços`;
  const noticeText =
    unread.length === 0 ? "Nenhum novo" : unread.length === 1 ? "1 novo" : `${unread.length} novos`;

  if (ready && !signedIn) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-28">
        <h1 className="px-5 pt-6 text-[28px] font-bold">Perfil</h1>
        <SignInPrompt
          text="Entre para ver seus dados, endereços e formas de pagamento."
          back="/perfil"
          withSignUp
        />
        <BottomNav active="perfil" />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-28">
      <header className="relative overflow-hidden bg-brand px-5 py-[26px] text-brand-foreground">
        <div
          aria-hidden
          className="absolute top-[-120px] right-[-90px] h-[300px] w-[150px] rotate-45 bg-brand-soft"
        />
        <div className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">
          <span
            aria-hidden
            className="flex size-[72px] items-center justify-center rounded-full bg-primary text-[30px] font-bold text-primary-foreground"
          >
            {profile.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-[26px] font-bold">{profile.name}</h1>
            <p className="mt-1 truncate text-base text-brand-foreground/85">{profile.phone}</p>
          </div>
          <Link
            to="/perfil/editar"
            aria-label="Editar perfil"
            className="flex size-[46px] items-center justify-center rounded-full bg-brand-mid"
          >
            <Pencil className="size-5" strokeWidth={2} />
          </Link>
        </div>
      </header>

      <main className="px-5">
        <ul className="mt-2.5 divide-y divide-border">
          <Row>
            <Link to="/enderecos" search={{ de: "perfil" }} className={rowClass}>
              <RowBody icon={MapPin} title="Meus endereços" text={addressText} />
            </Link>
          </Row>
          <Row>
            <Link to="/pagamento" search={{ de: "perfil" }} className={rowClass}>
              <RowBody
                icon={Wallet}
                title="Formas de pagamento"
                text={paymentText(payment, false)}
              />
            </Link>
          </Row>
          <Row>
            <Link to="/favoritos" className={rowClass}>
              <RowBody icon={Heart} title="Lojas favoritas" text={favoriteText} />
            </Link>
          </Row>
          <Row>
            <Link to="/avisos" search={{ de: "perfil" }} className={rowClass}>
              <RowBody icon={Bell} title="Avisos" text={noticeText} />
            </Link>
          </Row>
          <PushRow />
          {/* Etapa 43: the customer authorizes the notices of his orders on WhatsApp. */}
          <li className={rowClass}>
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
              <MessageCircle className="size-[22px]" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block truncate text-[17px] font-semibold">Avisos pelo WhatsApp</span>
              <span className="block text-[15px] text-muted-foreground">
                {/* Acerto da Etapa T11: the number of the phone always whole on one line. */}
                Dos seus pedidos, no <span className="whitespace-nowrap">{profile.phone}</span>
              </span>
              {/* Etapa T10 do polimento (27/12/2026; decisão D2): while the WhatsApp is off in the
                  app, the customer knows the notices do not come yet. The switch keeps the choice. */}
              {!WHATSAPP_ON && (
                <span className="block text-[15px] text-muted-foreground">
                  Os avisos pelo WhatsApp começam em breve.
                </span>
              )}
            </span>
            <OnOff
              on={customerWhatsapp}
              label="Avisos pelo WhatsApp"
              onChange={setCustomerWhatsapp}
            />
          </li>
          <Row>
            <Link to="/ajuda" className={rowClass}>
              <RowBody icon={CircleHelp} title="Ajuda" />
            </Link>
          </Row>
          {!installed && (
            <Row>
              <button
                type="button"
                onClick={async () => {
                  if (!(await install())) {
                    notify(
                      "Baixar o app",
                      "No Android: toque no menu ⋮ do navegador e depois em Instalar app. No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.",
                    );
                  }
                }}
                className={`${rowClass} w-full text-left`}
              >
                <RowBody icon={Download} title="Baixar o app" text="Use o Zupz em tela cheia" />
              </button>
            </Row>
          )}
        </ul>

        {!storeMode && (
          <>
            <Link
              to="/painel"
              className="mt-4 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-3xl bg-tint-pink p-[18px] text-left"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-card text-secondary-foreground">
                <Store className="size-[22px]" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 leading-snug">
                <span className="block truncate text-[17px] font-bold">Quero vender no Zupz</span>
                <span className="block truncate text-[15px] text-secondary-foreground">
                  Cadastre uma loja ou várias
                </span>
              </span>
              <ChevronRight className="size-5 text-secondary-foreground" strokeWidth={2.25} />
            </Link>

            <Link
              to="/entregador"
              className="mt-3 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-3xl bg-tint-pink p-[18px] text-left"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-card text-secondary-foreground">
                <Bike className="size-[22px]" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 leading-snug">
                <span className="block truncate text-[17px] font-bold">Quero fazer entregas</span>
                <span className="block truncate text-[15px] text-secondary-foreground">
                  Entregue para as lojas pelo app
                </span>
              </span>
              <ChevronRight className="size-5 text-secondary-foreground" strokeWidth={2.25} />
            </Link>
          </>
        )}

        <button
          type="button"
          onClick={() => {
            signOut();
            void navigate({ to: "/entrar" });
          }}
          className="mt-5 flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground"
        >
          <LogOut className="size-5" strokeWidth={2} />
          Sair da conta
        </button>
      </main>

      <BottomNav active="perfil" />
    </div>
  );
}

/** Etapa 73 (plano do fechamento final): the aviso of the orders on this phone, app closed. */
function PushRow() {
  const { state, busy, turnOn, turnOff } = useCustomerPush();
  if (state === null || state === "sem-aviso") return null;
  const text =
    state === "ligado"
      ? CUSTOMER_PUSH_TEXT.rowOn
      : state === "desligado"
        ? CUSTOMER_PUSH_TEXT.rowOff
        : state === "bloqueado"
          ? CUSTOMER_PUSH_TEXT.rowBlocked
          : CUSTOMER_PUSH_TEXT.rowIphone;
  return (
    <li data-avisos-no-celular={state} className={rowClass}>
      <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
        <BellRing className="size-[22px]" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 leading-snug">
        <span className="block truncate text-[17px] font-semibold">
          {CUSTOMER_PUSH_TEXT.rowTitle}
        </span>
        <span className="block text-[15px] text-muted-foreground">{text}</span>
      </span>
      {(state === "ligado" || state === "desligado") && (
        <OnOff
          on={state === "ligado"}
          label={CUSTOMER_PUSH_TEXT.rowTitle}
          disabled={busy}
          onChange={(on) => void (on ? turnOn() : turnOff())}
        />
      )}
    </li>
  );
}
