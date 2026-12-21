import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bell,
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
import { paymentLabel } from "@/lib/cart";
import { getStore, storeShows } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/perfil")({
  head: () =>
    pageHead("Perfil | Zupt", "Seus endereços, formas de pagamento, avisos e ajuda no Zupt.", true),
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
    resetDemo,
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
  const [askReset, setAskReset] = useState(false);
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
                text={paymentLabel[payment.method]}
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
          {/* Etapa 43: the customer authorizes the notices of his orders on WhatsApp. */}
          <li className={rowClass}>
            <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
              <MessageCircle className="size-[22px]" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block truncate text-[17px] font-semibold">Avisos pelo WhatsApp</span>
              <span className="block text-[15px] text-muted-foreground">
                Dos seus pedidos, no {profile.phone}
              </span>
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
                <RowBody icon={Download} title="Baixar o app" text="Use o Zupt em tela cheia" />
              </button>
            </Row>
          )}
        </ul>

        <Link
          to="/painel"
          className="mt-4 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-3xl bg-tint-pink p-[18px] text-left"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-card text-secondary-foreground">
            <Store className="size-[22px]" strokeWidth={1.75} />
          </span>
          <span className="min-w-0 leading-snug">
            <span className="block truncate text-[17px] font-bold">Quero vender no Zupt</span>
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

        <button
          type="button"
          onClick={() => setAskReset(true)}
          className="flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground"
        >
          <RotateCcw className="size-5" strokeWidth={2} />
          Recomeçar com os dados de exemplo
        </button>
      </main>

      <AlertDialog open={askReset} onOpenChange={setAskReset}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Recomeçar?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Sacola, pedidos, avisos, endereços, conta e favoritos voltam a ser os de exemplo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction className={appMainButtonClass} onClick={resetDemo}>
              Recomeçar
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BottomNav active="perfil" />
    </div>
  );
}
