import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  Download,
  FileText,
  LogOut,
  Mail,
  Phone,
  Shield,
  Star,
  User,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { appDialogClass, appQuietButtonClass, useApp } from "@/components/AppProvider";
import {
  CourierAlerts,
  CourierFrame,
  CourierLoading,
  CourierSignIn,
  courierMainButton,
} from "@/components/Courier";
import { TextField } from "@/components/Field";
import { OnOff } from "@/components/Panel";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { canKeepScreenOn } from "@/components/useCourierAlert";
import { useInstallApp } from "@/hooks/use-install-app";
import { formatBRL } from "@/lib/cart";
import { courierRating, courierTagCounts } from "@/lib/ratings";
import {
  COURIER_PHONE_HINT,
  courierAccountErrors,
  toReceiveByStore,
  type CourierAccount,
} from "@/lib/courier";
import { NO_CONNECTION } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import type { Profile } from "@/lib/validation";

export const Route = createFileRoute("/entregador/conta")({
  head: () => pageHead("Conta | App do entregador", "A sua conta de entregador do Zupt.", true),
  component: CourierAccountPage,
});

/** Tela 64 — Conta (entregador), Etapas 26 and 27. Sua nota comes in Etapa 30. */
function CourierAccountPage() {
  const { ready, courierAccount } = useApp();
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back="/entregador/conta" />;
  // The saved account is only known once the app is ready.
  return <AccountForm key={courierAccount.email} start={courierAccount} />;
}

const rowClass =
  "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 py-[11px] text-left";

function RowBody({ icon: Icon, title, text }: { icon: typeof User; title: string; text?: string }) {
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

function AccountForm({ start }: { start: CourierAccount }) {
  const {
    courierApp,
    courierAccount,
    saveCourierAccount,
    courierSignOut,
    deleteCourierAccount,
    setCourierScreenOn,
    notify,
    orders,
    catalog,
  } = useApp();
  // Etapa 29: what the stores still have to pay him, for the Excluir minha conta warning.
  const toReceive = toReceiveByStore(orders, courierApp.payments, catalog, start.phone);
  const { installed, install } = useInstallApp();
  // Sua nota (Etapa 30): the rating and how many times each button was chosen, not who gave it.
  const myPhone = courierAccount?.phone ?? start.phone;
  const score = courierRating(orders, myPhone);
  const tagCounts = courierTagCounts(orders, myPhone);
  // Manter a tela ligada only shows where the phone allows it (read after the page opens).
  const [screenOnWorks, setScreenOnWorks] = useState(false);
  useEffect(() => setScreenOnWorks(canKeepScreenOn()), []);
  const navigate = useNavigate();
  const [form, setForm] = useState<Profile>({
    name: start.name,
    phone: start.phone,
    email: start.email,
  });
  const [tried, setTried] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const errors = tried ? courierAccountErrors(form, courierApp, courierAccount) : {};
  const change = (field: keyof Profile) => (event: { target: { value: string } }) =>
    setForm((value) => ({ ...value, [field]: event.target.value }));

  return (
    <CourierFrame active="conta">
      <ScreenHeader title="Conta" subtitle="App do entregador" />
      <CourierAlerts />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (!saveCourierAccount(form)) return;
          setTried(false);
          notify("Dados salvos", "As lojas onde você trabalha já veem o que mudou.");
        }}
        className="space-y-5 px-5 pt-3"
      >
        <TextField
          label="Nome"
          icon={User}
          type="text"
          autoComplete="off"
          placeholder="Seu nome"
          value={form.name}
          onChange={change("name")}
          error={errors.name}
        />
        <TextField
          label="Celular"
          icon={Phone}
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          placeholder="(00) 00000-0000"
          value={form.phone}
          onChange={change("phone")}
          error={errors.phone}
          hint={COURIER_PHONE_HINT}
        />
        <TextField
          label="E-mail"
          icon={Mail}
          type="email"
          autoComplete="off"
          placeholder="seu@email.com"
          value={form.email}
          onChange={change("email")}
          error={errors.email}
        />
        <button type="submit" className={courierMainButton}>
          Salvar
        </button>
      </form>

      <ul className="mt-6 divide-y divide-border px-5">
        {screenOnWorks && (
          <Row>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 py-3">
              <span className="min-w-0 leading-snug">
                <span className="block text-[17px] font-semibold">Manter a tela ligada</span>
                <span className="block text-[15px] text-muted-foreground">
                  Enquanto você está Disponível e com o app aberto
                </span>
              </span>
              <OnOff
                on={courierAccount?.screenOn ?? false}
                label="Manter a tela ligada"
                onChange={setCourierScreenOn}
              />
            </div>
          </Row>
        )}
        <Row>
          <section aria-labelledby="sua-nota" className="py-3">
            <h2 id="sua-nota" className="text-[17px] font-semibold">
              Sua nota
            </h2>
            {score.rating ? (
              <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-muted-foreground">
                <Star aria-hidden className="size-4 fill-rating text-rating" />
                <span className="font-bold text-foreground">{score.rating}</span>
                {score.reviews} avaliações
              </p>
            ) : (
              <p className="mt-0.5 text-[15px] text-muted-foreground">
                Sua nota aparece depois de 5 avaliações.
              </p>
            )}
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Botões escolhidos">
              {tagCounts.map((one) => (
                <li
                  key={one.tag}
                  className="rounded-full bg-background px-3 py-1 text-[14px] font-semibold"
                >
                  {one.tag}: {one.count}
                </li>
              ))}
            </ul>
          </section>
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
              className={rowClass}
            >
              <RowBody
                icon={Download}
                title="Baixar o app"
                text="Use o Zupt Entregador em tela cheia"
              />
            </button>
          </Row>
        )}
        <Row>
          <Link to="/termos" search={{ de: "conta-entregador" }} className={rowClass}>
            <RowBody icon={FileText} title="Termos de uso" />
          </Link>
        </Row>
        <Row>
          <Link to="/privacidade" search={{ de: "conta-entregador" }} className={rowClass}>
            <RowBody icon={Shield} title="Política de privacidade" />
          </Link>
        </Row>
      </ul>

      <div className="px-5 pt-4">
        <Link
          to="/"
          className="flex h-12 w-fit items-center text-base font-bold text-secondary-foreground"
        >
          Ir para o app de compras
        </Link>
        <button
          type="button"
          onClick={() => {
            // Leave first, so the screen does not ask to sign in again on the way out.
            void navigate({ to: "/entregador/entrar" }).then(courierSignOut);
          }}
          className="flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground"
        >
          <LogOut className="size-5" strokeWidth={2} />
          Sair
        </button>
        <button
          type="button"
          onClick={() => setDeleting(true)}
          className="mt-6 flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold text-destructive"
        >
          Excluir minha conta
        </button>
      </div>

      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Excluir sua conta?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Sua conta de entregador, suas lojas, convites e pedidos para entregar serão apagados.
              As entregas que você já fez continuam com as lojas. Isso não tem volta.
              {toReceive.map((one) => (
                <span key={one.slug} className="mt-2 block font-semibold text-foreground">
                  Você ainda tem {formatBRL(one.cents)} a receber de {one.name}. Combine com a loja
                  antes de excluir.
                </span>
              ))}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              onClick={() => {
                setDeleting(false);
                // Etapa 49: the conta de entregador is erased in the banco do Zupt.
                void deleteCourierAccount().then((ok) => {
                  if (ok) void navigate({ to: "/entregador/entrar" });
                  else notify("Não deu para excluir a conta", NO_CONNECTION);
                });
              }}
              className="h-12 rounded-full bg-destructive text-base font-bold text-destructive-foreground"
            >
              Excluir conta
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CourierFrame>
  );
}
