import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { MapPin, MessageCircle, Package, Phone, PackageCheck } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { z } from "zod";

import { appDialogClass, appQuietButtonClass, useApp } from "@/components/AppProvider";
import { CallDialog } from "@/components/Chat";
import {
  CourierAlerts,
  CourierEmpty,
  CourierFrame,
  CourierLoading,
  CourierSignIn,
  MapDialog,
  courierMainButton,
} from "@/components/Courier";
import { boxClass } from "@/components/Field";
import { RatingDialog, StarsShown, TagList } from "@/components/Rating";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { changeCents, formatBRL, paymentText } from "@/lib/cart";
import { getStore, storeAddressLine } from "@/lib/catalog";
import {
  CARRY_SHOWN,
  WRONG_CODE,
  DECLINED_BY_HIM,
  acceptedByHim,
  canAccept,
  canPickUp,
  carryLines,
  customerView,
  earnCents,
  earningsOf,
  goneText,
  seesDelivery,
  todayText,
} from "@/lib/courier";
import { dayKey } from "@/lib/dates";
import { pageHead } from "@/lib/head";
import { buttonsFor, canRate, ratingOf } from "@/lib/ratings";
import { courierHello, orderMapAddress, storeMapAddress, whatsappLink } from "@/lib/maps";
import { linkText } from "@/lib/link-texto";
import {
  acceptedOf,
  chargeAtDelivery,
  districtOf,
  placeLines,
  statusName,
  type Order,
} from "@/lib/orders";

export const Route = createFileRoute("/entregador/entrega/$numero")({
  // Etapa 117: "?aceitar=1" comes from "Aceitar" in the aviso: the corrida is accepted on opening.
  validateSearch: z.object({ aceitar: linkText }),
  loader: ({ params }) => ({ numero: params.numero }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData
        ? `Entrega ${loaderData.numero} | App do entregador`
        : "Entrega | App do entregador",
      "A entrega de um pedido.",
      true,
    ),
  component: DeliveryPage,
});

const sectionClass = "mt-4 rounded-3xl bg-background p-[18px]";
const sectionTitle = "text-[17px] font-bold";
// Etapa 85 (P3): side by side, the same size, the drawing on top, easy with one hand.
const tileButton = `flex h-[72px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border border-border bg-card px-1 text-[15px] font-bold`;

/**
 * Tela 59 — Entrega (Etapas 27 and 28): the store and the customer (what the courier may see,
 * seção 15.8), Abrir no mapa, Ligar, WhatsApp, Cobrar na entrega, Você ganha and the next step
 * (Peguei o pedido, Cheguei, Confirmar entrega). After the delivery, Avaliar a loja (Etapa 30).
 */
function DeliveryPage() {
  const { numero } = Route.useLoaderData();
  const { aceitar } = Route.useSearch();
  const navigate = useNavigate();
  const {
    ready,
    orders,
    courierApp,
    courierAccount,
    catalog,
    pickUpOrder,
    acceptOrder,
    declineOrder,
    courierArrive,
    rate,
  } = useApp();
  const [taken, setTaken] = useState<string | null>(null);
  const [rateStore, setRateStore] = useState(false);
  const [allItems, setAllItems] = useState(false);
  // Etapa 85 (P5): the party only right after he confirms, not when an old delivery opens.
  const [justDelivered, setJustDelivered] = useState<string | null>(null);
  const [dialog, setDialog] = useState<
    "mapa-loja" | "mapa-cliente" | "ligar-loja" | "ligar-cliente" | "codigo" | null
  >(null);
  // Acerto A2: the number of the order that was on his screen to take. When it goes to another
  // courier, the banco hides it from him, and the screen says "Outro entregador já pegou".
  const [offered, setOffered] = useState<string | null>(null);
  const shown = courierAccount ? orders.find((one) => one.number === numero) : undefined;
  if (
    ready &&
    courierAccount &&
    shown &&
    offered !== numero &&
    shown.status === "pronto" &&
    seesDelivery(courierApp, catalog, shown, courierAccount)
  ) {
    setOffered(numero);
  }
  // Etapa 117: the number of the order he accepted on this screen. When the store calls again
  // someone else, the screen says so (not "Outro entregador já aceitou").
  const [hadAccepted, setHadAccepted] = useState<string | null>(null);
  if (
    courierAccount &&
    shown &&
    hadAccepted !== numero &&
    shown.status === "pronto" &&
    acceptedByHim(shown, courierAccount)
  ) {
    setHadAccepted(numero);
  }
  // Etapa 117: "Aceitar" in the aviso opens here with "?aceitar=1": once, when it can be accepted.
  const autoAccepted = useRef<string | null>(null);
  useEffect(() => {
    if (aceitar !== "1" || !ready || !courierAccount || autoAccepted.current === numero) return;
    autoAccepted.current = numero;
    const order = orders.find((one) => one.number === numero);
    if (order && canAccept(courierApp, catalog, order, courierAccount)) {
      const result = acceptOrder(numero);
      setTaken(typeof result === "string" ? result : null);
    }
    void navigate({
      to: "/entregador/entrega/$numero",
      params: { numero },
      search: {},
      replace: true,
    });
  }, [aceitar, ready, courierAccount, numero, orders, courierApp, catalog, acceptOrder, navigate]);
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back={`/entregador/entrega/${numero}`} />;
  const order = orders.find((one) => one.number === numero);

  const top = (subtitle?: string) => (
    <ScreenHeader title={`Pedido ${numero}`} subtitle={subtitle}>
      <Link to="/entregador" aria-label="Voltar" className={backButtonClass}>
        <BackIcon />
      </Link>
    </ScreenHeader>
  );

  if (!order || !seesDelivery(courierApp, catalog, order, courierAccount)) {
    // He was called, but another courier took it first (Acerto A2: also when it was on his
    // screen and the banco no longer shows it).
    return (
      <CourierFrame active="entregas">
        {top()}
        <CourierEmpty
          icon={Package}
          text={goneText(
            order,
            courierAccount,
            offered === numero || aceitar === "1" || autoAccepted.current === numero,
            hadAccepted === numero,
          )}
        >
          <Link to="/entregador" className={`mt-7 ${courierMainButton}`}>
            Voltar para Entregas
          </Link>
        </CourierEmpty>
      </CourierFrame>
    );
  }

  const store = getStore(order.storeSlug, catalog);
  const storeName = store?.name ?? "Loja";
  const earn = earnCents(order, store);
  const view = customerView(order, courierAccount);
  const district = districtOf(order);
  // Avaliar a loja (Etapa 30): only the Zupt sees it.
  const courierRated = ratingOf(order, "entregador-loja");

  // Depois de entregue: only the store, the day, the bairro and the value (LGPD).
  if (view === "depois") {
    const party = justDelivered === order.number;
    // Etapa 85 (P5): the day's total, with the numbers of Ganhos (Hoje), on today's deliveries.
    const now = clockNow();
    const today =
      order.day === dayKey(now)
        ? earningsOf(orders, courierApp.payments, catalog, courierAccount.phone, "hoje", now)
        : null;
    return (
      <CourierFrame active="entregas">
        {top(storeName)}
        <CourierAlerts withView={false} />
        <main className="px-5">
          <section role="status" className="rounded-3xl bg-tint-mint p-[18px]">
            <p className="flex items-center gap-2 text-[21px] font-bold">
              {/* Etapa 85 (P5): a short party (less than 1 second, no sound), only right after
                  he confirms; still for people who turned off the animations. */}
              <PackageCheck
                data-festa={party || undefined}
                className={`size-7 text-brand ${party ? "z-festa" : ""}`}
                strokeWidth={2}
              />
              Entrega feita!
            </p>
            {earn !== null && (
              <p className="mt-1 text-[17px] font-semibold">Você ganhou {formatBRL(earn)}</p>
            )}
            {today && <p className="mt-0.5 text-base">{todayText(today)}</p>}
          </section>
          <dl className={`${sectionClass} space-y-1.5 text-base`}>
            <Line label="Loja" value={storeName} />
            <Line label="Dia" value={order.date} />
            {district && <Line label="Bairro" value={district} />}
            {earn !== null && <Line label="Valor" value={formatBRL(earn)} />}
          </dl>
          {courierRated ? (
            <section className={sectionClass}>
              <h2 className={sectionTitle}>Sua nota para {storeName}</h2>
              <div className="mt-1">
                <StarsShown stars={courierRated.stars} size="size-6" />
              </div>
              <TagList tags={courierRated.tags ?? []} />
            </section>
          ) : (
            canRate(order, "entregador-loja", clockNow()) && (
              <button
                type="button"
                onClick={() => setRateStore(true)}
                className="mt-5 flex h-[52px] w-full items-center justify-center rounded-full border-2 border-brand text-[17px] font-bold text-brand"
              >
                Avaliar a loja
              </button>
            )
          )}
          <Link to="/entregador" className={`mt-5 ${courierMainButton}`}>
            Voltar para Entregas
          </Link>
        </main>
        <RatingDialog
          open={rateStore}
          onOpenChange={setRateStore}
          title={`Como foi a ${storeName}?`}
          name={storeName}
          buttons={buttonsFor("entregador-loja")}
          onSend={(draft) => rate(order.number, { "entregador-loja": draft })}
        />
      </CourierFrame>
    );
  }

  // Etapa 117: first Aceitar (or Não posso agora); Peguei o pedido only after he accepted.
  const canPick =
    canPickUp(courierApp, catalog, order, courierAccount) && acceptedByHim(order, courierAccount);
  const canTake = canAccept(courierApp, catalog, order, courierAccount);
  const accepted = order.status === "pronto" ? acceptedOf(order) : null;
  const storeMap = storeMapAddress(store?.address ?? null);
  const customer = order.customer;
  const lines = placeLines(order);
  const charge = chargeAtDelivery(order);
  const carry = carryLines(order, catalog);
  const change =
    order.payment.method === "dinheiro" && order.payment.cashCents
      ? changeCents(charge, order.payment.cashCents)
      : null;

  // Etapa 85 (plano do polimento do entregador, P2): before taking the order, the store first;
  // after, the customer right under the main button and the store at the end.
  const storeBox = (
    <>
      <section className={sectionClass}>
        <h2 className={sectionTitle}>Loja</h2>
        <p className="mt-0.5 text-base font-semibold">{storeName}</p>
        {store?.address && (
          <p className="text-[15px] text-muted-foreground">{storeAddressLine(store.address)}</p>
        )}
        <Buttons>
          {storeMap && (
            <button
              type="button"
              onClick={() => setDialog("mapa-loja")}
              aria-label="Abrir no mapa o endereço da loja"
              className={tileButton}
            >
              <MapPin className="size-6" strokeWidth={2.25} />
              Mapa
            </button>
          )}
          {store?.phone && (
            <button
              type="button"
              onClick={() => setDialog("ligar-loja")}
              aria-label="Ligar para a loja"
              className={tileButton}
            >
              <Phone className="size-6" strokeWidth={2.25} />
              Ligar
            </button>
          )}
        </Buttons>
      </section>
    </>
  );
  const customerBox = (
    <>
      <section className={sectionClass}>
        <h2 className={sectionTitle}>Cliente</h2>
        {view === "antes" ? (
          <>
            {district && <p className="mt-0.5 text-base font-semibold">{district}</p>}
            <p className="mt-0.5 text-[15px] text-muted-foreground">
              O endereço aparece quando você pegar o pedido.
            </p>
          </>
        ) : (
          <>
            <p className="mt-0.5 text-base font-semibold">{customer?.name ?? "Cliente"}</p>
            <p className="text-base">{lines.line}</p>
            {lines.area && <p className="text-base">{lines.area}</p>}
            {lines.reference && (
              <p className="text-[15px] text-muted-foreground">
                Ponto de referência: {lines.reference}
              </p>
            )}
            <Buttons>
              <button
                type="button"
                onClick={() => setDialog("mapa-cliente")}
                aria-label="Abrir no mapa o endereço do cliente"
                className={tileButton}
              >
                <MapPin className="size-6" strokeWidth={2.25} />
                Mapa
              </button>
              {customer?.phone && (
                <button
                  type="button"
                  onClick={() => setDialog("ligar-cliente")}
                  aria-label="Ligar para o cliente"
                  className={tileButton}
                >
                  <Phone className="size-6" strokeWidth={2.25} />
                  Ligar
                </button>
              )}
              {customer?.phone && (
                <a
                  href={whatsappLink(customer.phone, courierHello(courierAccount.name, storeName))}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Mandar WhatsApp para o cliente"
                  className={tileButton}
                >
                  <MessageCircle className="size-6" strokeWidth={2.25} />
                  WhatsApp
                </a>
              )}
            </Buttons>
          </>
        )}
      </section>
    </>
  );
  const chargeBox = (
    <>
      <section className={sectionClass}>
        <h2 className={sectionTitle}>Cobrar na entrega</h2>
        <p className="mt-0.5 text-[21px] font-bold">{formatBRL(charge)}</p>
        <p className="text-base">{paymentText(order.payment, false)}</p>
        {order.payment.method === "dinheiro" && (
          <p className="mt-1 text-[15px] text-muted-foreground">
            {order.payment.cashCents && change !== null
              ? `Levar troco de ${formatBRL(change)} para uma nota de ${formatBRL(order.payment.cashCents)}.`
              : "Sem troco."}
          </p>
        )}
      </section>
    </>
  );
  const earnBox = (
    <>
      {earn !== null && (
        <section className={sectionClass}>
          <h2 className={sectionTitle}>Você ganha</h2>
          <p className="mt-0.5 text-[21px] font-bold">{formatBRL(earn)}</p>
        </section>
      )}
    </>
  );
  const carryBox = (
    <>
      {/* Etapa 85 (P4, decisão D1): what to take, with the amounts and no prices. */}
      {carry.length > 0 && (
        <section className={sectionClass}>
          <h2 className={sectionTitle}>O que levar</h2>
          <ul className="mt-1 space-y-0.5 text-base">
            {(allItems ? carry : carry.slice(0, CARRY_SHOWN)).map((line, index) => (
              <li key={index} className="break-words">
                {line}
              </li>
            ))}
          </ul>
          {carry.length > CARRY_SHOWN && !allItems && (
            <button
              type="button"
              onClick={() => setAllItems(true)}
              className="toque-maior mt-1.5 text-[15px] font-bold text-brand underline"
            >
              Ver todos ({carry.length})
            </button>
          )}
        </section>
      )}
    </>
  );

  return (
    <CourierFrame active="entregas">
      {top(storeName)}
      <CourierAlerts withView={false} />
      <main className="px-5">
        <p className="flex h-9 w-fit items-center rounded-full bg-tint-mint px-3.5 text-sm font-semibold text-brand">
          {statusName[order.status]}
        </p>
        {taken && (
          <p role="alert" className="mt-4 rounded-3xl bg-tint-pink p-4 text-base font-semibold">
            {taken}
          </p>
        )}
        {canPick && accepted && (
          <p className="mt-3 flex h-9 w-fit items-center rounded-full bg-tint-mint px-3.5 text-sm font-semibold text-brand">
            Você aceitou às {accepted.at}
          </p>
        )}
        {canPick && (
          <button
            type="button"
            onClick={() => {
              const result = pickUpOrder(order.number);
              setTaken(typeof result === "string" ? result : null);
            }}
            className={`mt-4 ${courierMainButton}`}
          >
            Peguei o pedido
          </button>
        )}
        {canTake && (
          <>
            <button
              type="button"
              onClick={() => {
                const result = acceptOrder(order.number);
                setTaken(typeof result === "string" ? result : null);
              }}
              className={`mt-4 ${courierMainButton}`}
            >
              Aceitar
            </button>
            <button
              type="button"
              onClick={() => {
                if (declineOrder(order.number)) setTaken(DECLINED_BY_HIM);
              }}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-full border border-border bg-card text-base font-bold"
            >
              Não posso agora
            </button>
          </>
        )}
        {view === "durante" && order.status === "saiu" && (
          <button
            type="button"
            onClick={() => courierArrive(order.number)}
            className={`mt-4 ${courierMainButton}`}
          >
            Cheguei
          </button>
        )}
        {view === "durante" && order.status === "chegou" && (
          <button
            type="button"
            onClick={() => setDialog("codigo")}
            className={`mt-4 ${courierMainButton}`}
          >
            Confirmar entrega
          </button>
        )}

        {view === "antes" ? (
          <>
            {storeBox}
            {carryBox}
            {customerBox}
            {chargeBox}
            {earnBox}
          </>
        ) : (
          <>
            {customerBox}
            {chargeBox}
            {earnBox}
            {carryBox}
            {storeBox}
          </>
        )}
      </main>

      {storeMap && (
        <MapDialog
          open={dialog === "mapa-loja"}
          onOpenChange={(open) => !open && setDialog(null)}
          address={storeMap}
        />
      )}
      {view === "durante" && (
        <MapDialog
          open={dialog === "mapa-cliente"}
          onOpenChange={(open) => !open && setDialog(null)}
          address={orderMapAddress(order)}
        />
      )}
      {store?.phone && (
        <CallDialog
          open={dialog === "ligar-loja"}
          onOpenChange={(open) => !open && setDialog(null)}
          title="Ligar para a loja"
          name={store.name}
          phone={store.phone}
        />
      )}
      {view === "durante" && customer?.phone && (
        <CallDialog
          open={dialog === "ligar-cliente"}
          onOpenChange={(open) => !open && setDialog(null)}
          title="Ligar para o cliente"
          name={customer.name}
          phone={customer.phone}
        />
      )}
      {view === "durante" && (
        <CodeDialog
          order={order}
          onDelivered={() => setJustDelivered(order.number)}
          open={dialog === "codigo"}
          onOpenChange={(open) => !open && setDialog(null)}
        />
      )}
    </CourierFrame>
  );
}

function Buttons({ children }: { children: ReactNode }) {
  return <div className="mt-3 flex gap-2">{children}</div>;
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}

/** Confirmar entrega: the 4 numbers the customer says; the wrong ones do not deliver. */
function CodeDialog({
  order,
  onDelivered,
  open,
  onOpenChange,
}: {
  order: Order;
  onDelivered: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { courierDeliver } = useApp();
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setCode("");
          setWrong(false);
        }
        onOpenChange(next);
      }}
    >
      <AlertDialogContent className={appDialogClass}>
        <AlertDialogHeader className="space-y-2 text-left">
          <AlertDialogTitle className="text-[22px] font-bold">Código de entrega</AlertDialogTitle>
          <AlertDialogDescription className="text-base text-muted-foreground">
            Digite os 4 números que o cliente disser.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label="Código de entrega"
            aria-invalid={wrong || undefined}
            maxLength={4}
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, "").slice(0, 4));
              setWrong(false);
            }}
            className={`h-14 w-full px-4 text-center text-[28px] font-extrabold tracking-[0.3em] ${boxClass}`}
          />
          {wrong && (
            <p role="alert" className="mt-2 text-sm font-semibold text-destructive">
              {WRONG_CODE}
            </p>
          )}
        </div>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <button
            type="button"
            disabled={code.length !== 4}
            onClick={() => {
              if (courierDeliver(order.number, code)) {
                onDelivered();
                onOpenChange(false);
              } else setWrong(true);
            }}
            className={`${courierMainButton} disabled:bg-muted disabled:text-muted-foreground`}
          >
            Confirmar
          </button>
          <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
