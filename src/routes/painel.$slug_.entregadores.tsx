import { clockNow } from "@/lib/clock";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Copy } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { AdminTable, PanelCard } from "@/components/Admin";
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { CourierAvatar } from "@/components/CourierAvatar";
import { PanelSignIn } from "@/components/SignInPrompt";
import { useSeenCouriers } from "@/components/useSeenCouriers";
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
import { formatBRL } from "@/lib/cart";
import {
  courierStatus,
  dayName,
  deliveryValue,
  payWayName,
  paymentsOf,
  toPayOf,
  type CourierPayment,
  type PayWay,
} from "@/lib/courier";
import { fullDate } from "@/lib/finance";
import { pageHead } from "@/lib/head";
import { phoneDigits as phoneKey } from "@/lib/validation";

export const Route = createFileRoute("/painel/$slug_/entregadores")({
  // Voltar goes back to where it came from: Financeiro da loja (default) or tela 39.
  validateSearch: z.object({ de: z.enum(["financeiro", "entrega"]).optional().catch(undefined) }),
  head: () =>
    pageHead(
      "Pagar entregadores | Zupt",
      "O que falta pagar a cada entregador e os pagamentos feitos.",
      true,
    ),
  component: PayCouriersPage,
});

const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

const ways: PayWay[] = ["pix", "dinheiro"];

type ToPay = ReturnType<typeof toPayOf>[number];

type Ask = { kind: "pagar"; one: ToPay } | { kind: "desfazer"; payment: CourierPayment };

type Seen = ReturnType<typeof useSeenCouriers>;

/**
 * Etapa 81 (plano do perfil do entregador): the chave Pix of a courier who works with the store
 * by the app, with Copiar. Without a key: "Rafael ainda não pôs a chave Pix no app.". "Sem app"
 * and a banco without the new parts show nothing, as before.
 */
function CourierPix({
  name,
  phone,
  slug,
  seen,
}: {
  name: string;
  phone: string;
  slug: string;
  seen: Seen;
}) {
  const { courierApp, notify } = useApp();
  const [copied, setCopied] = useState(false);
  if (!seen.loaded || courierStatus(courierApp, slug, phone) !== "No app") return null;
  const key = seen.of(phone)?.pixKey ?? "";
  const firstName = name.split(" ")[0] || name;
  if (!key) {
    return (
      <p className="text-[15px] text-muted-foreground">
        {firstName} ainda não pôs a chave Pix no app.
      </p>
    );
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
    } catch {
      setCopied(false);
      notify("Não deu para copiar", key);
    }
  };
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
      <p className="min-w-0 text-[15px] break-all">
        <span className="text-muted-foreground">Chave Pix: </span>
        <span className="font-semibold">{key}</span>
      </p>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={`Copiar a chave Pix de ${name}`}
        className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-[15px] font-bold whitespace-nowrap"
      >
        <Copy className="size-4" strokeWidth={2} />
        Copiar
      </button>
      <span role="status" className="text-[15px] font-semibold text-brand">
        {copied ? "Chave copiada" : ""}
      </span>
    </div>
  );
}

/** Etapa 81: the photo of a courier who works with the store by the app, next to the name. */
function SeenName({
  name,
  phone,
  slug,
  seen,
  className,
}: {
  name: string;
  phone: string;
  slug: string;
  seen: Seen;
  className: string;
}) {
  const { courierApp } = useApp();
  const one = courierStatus(courierApp, slug, phone) === "No app" ? seen.of(phone) : null;
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {one && (
        <CourierAvatar
          name={name}
          photoUrl={one.photoUrl}
          alt={one.photoUrl ? `Foto de ${name}` : undefined}
          className="size-9 text-sm"
        />
      )}
      <span className={`min-w-0 ${className}`}>{name}</span>
    </span>
  );
}

/** Tela 65 — Pagar entregadores (Painel da loja, Etapa 29). */
function PayCouriersPage() {
  const { slug } = Route.useParams();
  const { de } = Route.useSearch();
  const {
    ready,
    storeSignedIn,
    panelStore,
    orders,
    catalog,
    courierApp,
    markCourierPaid,
    undoCourierPayment,
    notify,
  } = useApp();
  const [shown, setShown] = useState<string | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [way, setWay] = useState<PayWay>("pix");
  const store = panelStore(slug);
  const seen = useSeenCouriers("loja", slug, storeSignedIn);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/entregadores`} />;
  if (!store) return <StoreNotFound />;

  const now = clockNow();
  const toPay = toPayOf(orders, courierApp.payments, catalog, slug);
  const done = paymentsOf(courierApp.payments, slug);
  const open = toPay.find((one) => phoneKey(one.courier.phone) === shown) ?? null;
  const toggle = (one: ToPay) =>
    setShown((current) =>
      current === phoneKey(one.courier.phone) ? null : phoneKey(one.courier.phone),
    );
  const pay = (one: ToPay) => {
    setWay("pix");
    setAsk({ kind: "pagar", one });
  };

  const deliveriesList = (one: ToPay) => (
    <ul aria-label={`Entregas de ${one.courier.name}`} className="divide-y divide-border">
      {one.orders.map((order) => (
        <li
          key={order.number}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
        >
          <span className="leading-snug">
            <span className="block text-base font-bold">Pedido {order.number}</span>
            <span className="block text-[15px] text-muted-foreground">
              {dayName(order.day, now)}
            </span>
          </span>
          <span className="text-base font-bold">{formatBRL(deliveryValue(order, catalog))}</span>
        </li>
      ))}
    </ul>
  );

  const showButton = (one: ToPay) => (
    <button
      type="button"
      onClick={() => toggle(one)}
      aria-expanded={shown === phoneKey(one.courier.phone)}
      className="h-11 rounded-full border border-border bg-card px-4 text-[15px] font-bold whitespace-nowrap"
    >
      Ver entregas
    </button>
  );

  const payButton = (one: ToPay) => (
    <button
      type="button"
      onClick={() => pay(one)}
      className="h-11 rounded-full bg-primary px-4 text-[15px] font-bold whitespace-nowrap text-primary-foreground"
    >
      Marcar como pago
    </button>
  );

  const undoButton = (payment: CourierPayment) => (
    <button
      type="button"
      onClick={() => setAsk({ kind: "desfazer", payment })}
      className="h-11 rounded-full border border-border bg-card px-4 text-[15px] font-bold whitespace-nowrap"
    >
      Desfazer pagamento
    </button>
  );

  return (
    <StoreFrame store={store} active="vendas" cards className="pb-28">
      <div className="lg:-mx-5">
        <ScreenHeader title="Pagar entregadores" subtitle={store.name}>
          <Link
            to={de === "entrega" ? "/painel/$slug/entrega" : "/painel/$slug/vendas"}
            params={{ slug }}
            aria-label="Voltar"
            className={backButtonClass}
          >
            <BackIcon />
          </Link>
        </ScreenHeader>
      </div>

      <main className="space-y-6">
        <PanelCard title="Entregadores">
          {toPay.length === 0 ? (
            <p className="text-base text-muted-foreground">
              Nenhum valor para pagar aos entregadores.
            </p>
          ) : (
            <>
              <ul className="space-y-3 lg:hidden">
                {toPay.map((one) => (
                  <li key={phoneKey(one.courier.phone)} className="rounded-3xl bg-background p-4">
                    <p>
                      <SeenName
                        name={one.courier.name}
                        phone={one.courier.phone}
                        slug={slug}
                        seen={seen}
                        className="text-[17px] font-bold"
                      />
                    </p>
                    <CourierPix
                      name={one.courier.name}
                      phone={one.courier.phone}
                      slug={slug}
                      seen={seen}
                    />
                    <p className="mt-0.5 text-[17px]">
                      Falta pagar <span className="font-extrabold">{formatBRL(one.cents)}</span>
                    </p>
                    <p className="text-[15px] text-muted-foreground">
                      {count(one.orders.length, "entrega", "entregas")} · desde{" "}
                      {dayName(one.since, now)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {payButton(one)}
                      {showButton(one)}
                    </div>
                    {shown === phoneKey(one.courier.phone) && (
                      <div className="mt-2">{deliveriesList(one)}</div>
                    )}
                  </li>
                ))}
              </ul>
              <AdminTable
                label="Entregadores"
                rows={toPay}
                rowKey={(one) => phoneKey(one.courier.phone)}
                columns={[
                  {
                    name: "Entregador",
                    cell: (one) => (
                      <span className="block">
                        <SeenName
                          name={one.courier.name}
                          phone={one.courier.phone}
                          slug={slug}
                          seen={seen}
                          className="font-bold"
                        />
                        <CourierPix
                          name={one.courier.name}
                          phone={one.courier.phone}
                          slug={slug}
                          seen={seen}
                        />
                      </span>
                    ),
                  },
                  {
                    name: "Entregas",
                    cell: (one) => count(one.orders.length, "entrega", "entregas"),
                  },
                  { name: "Desde", cell: (one) => dayName(one.since, now) },
                  {
                    name: "Falta pagar",
                    end: true,
                    cell: (one) => <span className="font-bold">{formatBRL(one.cents)}</span>,
                  },
                  {
                    name: "Ações",
                    end: true,
                    cell: (one) => (
                      <span className="inline-flex gap-2">
                        {showButton(one)}
                        {payButton(one)}
                      </span>
                    ),
                  },
                ]}
              />
              {open && (
                <div className="mt-4 hidden rounded-3xl bg-background p-4 lg:block">
                  <p className="text-base font-bold">Entregas de {open.courier.name}</p>
                  {deliveriesList(open)}
                </div>
              )}
            </>
          )}
        </PanelCard>

        {done.length > 0 && (
          <PanelCard title="Pagamentos feitos">
            <ul className="divide-y divide-border lg:hidden">
              {done.map((payment) => (
                <li key={payment.id} className="py-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <span className="leading-snug">
                      <span className="block text-base font-bold">{payment.courier.name}</span>
                      <span className="block text-[15px] text-muted-foreground">
                        {dayName(payment.day, now)} · {payWayName[payment.way]}
                      </span>
                    </span>
                    <span className="text-base font-bold">{formatBRL(payment.cents)}</span>
                  </div>
                  <div className="mt-2">{undoButton(payment)}</div>
                </li>
              ))}
            </ul>
            <AdminTable
              label="Pagamentos feitos"
              rows={done}
              rowKey={(payment) => payment.id}
              columns={[
                { name: "Dia", cell: (payment) => dayName(payment.day, now) },
                {
                  name: "Entregador",
                  cell: (payment) => <span className="font-bold">{payment.courier.name}</span>,
                },
                { name: "Forma", cell: (payment) => payWayName[payment.way] },
                {
                  name: "Valor",
                  end: true,
                  cell: (payment) => <span className="font-bold">{formatBRL(payment.cents)}</span>,
                },
                { name: "Ações", end: true, cell: (payment) => undoButton(payment) },
              ]}
            />
          </PanelCard>
        )}
      </main>

      <AlertDialog
        open={ask !== null}
        onOpenChange={(value) => {
          if (!value) setAsk(null);
        }}
      >
        <AlertDialogContent className={appDialogClass}>
          {ask?.kind === "pagar" && (
            <>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Marcar como pago?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  {ask.one.courier.name}, {count(ask.one.orders.length, "entrega", "entregas")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <dl className="space-y-1 rounded-3xl bg-background px-[18px] py-3 text-base">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Valor</dt>
                  <dd className="font-bold">{formatBRL(ask.one.cents)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Dia</dt>
                  <dd className="font-bold">Hoje</dd>
                </div>
              </dl>
              <fieldset>
                <legend className="text-[15px] font-bold">Forma</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ways.map((one) => (
                    <label
                      key={one}
                      className={`flex h-11 cursor-pointer items-center rounded-full border px-4 text-[15px] font-semibold has-focus-visible:ring-2 has-focus-visible:ring-ring ${way === one ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}
                    >
                      <input
                        type="radio"
                        name="forma"
                        value={one}
                        checked={way === one}
                        onChange={() => setWay(one)}
                        className="sr-only"
                      />
                      {payWayName[one]}
                    </label>
                  ))}
                </div>
              </fieldset>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => {
                    if (markCourierPaid(slug, ask.one.courier.phone, way)) {
                      setShown(null);
                      notify(
                        "Pagamento registrado",
                        `${ask.one.courier.name} já vê o valor como Recebido.`,
                      );
                    }
                  }}
                >
                  Confirmar
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
          {ask?.kind === "desfazer" && (
            <>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Desfazer pagamento?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  {formatBRL(ask.payment.cents)} para {ask.payment.courier.name}, pago em{" "}
                  {fullDate(ask.payment.day)} ({payWayName[ask.payment.way]}). As entregas voltam a
                  faltar pagar.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => {
                    if (undoCourierPayment(ask.payment.id)) {
                      notify(
                        "Pagamento desfeito",
                        `As entregas de ${ask.payment.courier.name} voltaram a faltar pagar.`,
                      );
                    }
                  }}
                >
                  Desfazer pagamento
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </StoreFrame>
  );
}
