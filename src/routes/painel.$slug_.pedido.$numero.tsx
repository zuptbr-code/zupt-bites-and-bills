import { clockNow } from "@/lib/clock";
import { addMinutes, clockTime } from "@/lib/dates";
import { ProblemPhoto } from "@/components/ProblemPhoto";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Hand, MessageCircle, Phone, Printer, Star } from "lucide-react";
import { useState } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { AddressLines } from "@/components/AddressLines";
import { BlockCustomer } from "@/components/BlockCustomer";
import { CallDialog } from "@/components/Chat";
import { CountBadge } from "@/components/CountBadge";
import { CourierAvatar } from "@/components/CourierAvatar";
import { boxClass } from "@/components/Field";
import { BackIcon, ChoiceDot, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { StoreFrame, StoreNotFound } from "@/components/Panel";
import { CourierScore, RatingDialog, StarsShown, TagList } from "@/components/Rating";
import { PanelSignIn } from "@/components/SignInPrompt";
import { ZuptAnswer } from "@/components/ZuptAnswer";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useOrder } from "@/components/useOrder";
import { usePrint } from "@/components/usePrinter";
import { useSeenCouriers } from "@/components/useSeenCouriers";
import { printVias } from "@/lib/print";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { changeCents, formatBRL, formatFee, paymentText } from "@/lib/cart";
import { newMessagesText } from "@/lib/chat";
import { vehicleText } from "@/lib/courier-profile";
import { pageHead } from "@/lib/head";
import {
  acceptedLabel,
  acceptedOf,
  arrivedNow,
  calledLabel,
  declinedLabels,
  cancelReasons,
  cancelledByStore,
  chargeAtDelivery,
  deliveredWithoutCode,
  noCodeReasons,
  pickedLabel,
  refusalReasons,
  statusNameOf,
  storeCanCancel,
  tabOf,
  type Called,
  type OrderStatus,
  lineAmount,
  lineKgText,
} from "@/lib/orders";
import { couriersOf, getItem, getStore } from "@/lib/catalog";
import { availableCouriersOf, samePhone } from "@/lib/courier";
import { buttonsFor, canRate, ratingOf } from "@/lib/ratings";

export const Route = createFileRoute("/painel/$slug_/pedido/$numero")({
  // The store is looked up on the screen: stores made in this tab only exist there.
  loader: ({ params }) => ({ slug: params.slug, numero: params.numero }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `Pedido ${loaderData.numero} na loja | Zupz` : "Pedido na loja | Zupz",
      "Atenda o pedido: aceite, prepare, envie e confirme a entrega.",
      true,
    ),
  component: StoreOrderPage,
  notFoundComponent: () => (
    <ScreenNotFound title="Loja não encontrada" text="Não achamos uma loja com esse endereço." />
  ),
  errorComponent: ScreenError,
});

/** The store's next button for each step (fonte da verdade, tela 27). */
const nextAction: Partial<Record<OrderStatus, { to: OrderStatus; name: string }>> = {
  aguardando: { to: "aceito", name: "Aceitar" },
  aceito: { to: "preparando", name: "Começar a preparar" },
  preparando: { to: "pronto", name: "Pronto para retirar" },
  pronto: { to: "saiu", name: "Saiu para entrega" },
  saiu: { to: "chegou", name: "Entregador chegou" },
  chegou: { to: "entregue", name: "Confirmar entrega" },
};

/**
 * Polimento 68: picking up at the store, no courier. Preparando goes to Pronto para buscar, and
 * Pronto to Retirado, with the code the customer says at the store.
 */
const pickupAction: Partial<Record<OrderStatus, { to: OrderStatus; name: string }>> = {
  preparando: { to: "pronto", name: "Pronto para buscar" },
  pronto: { to: "entregue", name: "Retirado" },
};

const sectionTitle = "text-[17px] font-bold";
const roundButton = "flex size-12 items-center justify-center rounded-full bg-tint-mint text-brand";
const confirmButton = `${appMainButtonClass} w-full disabled:bg-muted disabled:text-muted-foreground`;

function StoreOrderPage() {
  const { slug, numero } = Route.useLoaderData();
  const {
    ready,
    moveOrder,
    seeArrival,
    callOrder,
    rate,
    storeSignedIn,
    catalog,
    courierApp,
    unseenMessages,
    panelStore,
  } = useApp();
  const order = useOrder(numero);
  const unseen = unseenMessages(numero, "loja");
  const couriers = couriersOf(slug, catalog);
  const [dialog, setDialog] = useState<
    | "recusar"
    | "cancelar"
    | "chamar"
    | "saiu"
    | "entregue"
    | "semcodigo"
    | "ligar"
    | "imprimir"
    | null
  >(null);
  // Chamar quem? (Etapa 27): "todos" or the phone of one courier.
  const [callChoice, setCallChoice] = useState("todos");
  const [reason, setReason] = useState<string | null>(null);
  const [otherReason, setOtherReason] = useState("");
  const [courierName, setCourierName] = useState(couriers[0]?.name ?? "");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [rateCourier, setRateCourier] = useState(false);
  const { printOrder } = usePrint();
  // Etapa 81 (plano do perfil do entregador): the photo and the vehicle of the courier.
  const seen = useSeenCouriers(
    "loja",
    order?.courier?.phone ?? "",
    storeSignedIn && !!order?.courier,
  );
  const seenCourier = order?.courier ? seen.of(order.courier.phone) : null;
  const courierVehicle = vehicleText(seenCourier?.details ?? null);

  if (!ready) return null;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/pedido/${numero}`} />;
  if (!panelStore(slug)) return <StoreNotFound />;
  if (!order || order.storeSlug !== slug) {
    return (
      <ScreenNotFound
        title="Pedido não encontrado"
        text="Esta loja não tem um pedido com esse número."
      />
    );
  }

  const pickup = order.pickup === true;
  const action = (pickup && pickupAction[order.status]) || nextAction[order.status];
  const change =
    order.payment.method === "dinheiro" && order.payment.cashCents
      ? changeCents(chargeAtDelivery(order), order.payment.cashCents)
      : null;
  const finalText: Partial<Record<OrderStatus, string>> = {
    // The example orders only keep the day they were delivered.
    entregue: deliveredWithoutCode(order)
      ? `${pickup ? "Retirado" : "Entregue"} às ${order.times.entregue ?? ""}, sem código: ${order.noCodeReason ?? ""}`
      : order.times.entregue
        ? `${pickup ? "Retirado" : "Entregue"} às ${order.times.entregue}.`
        : `${pickup ? "Retirado" : "Entregue"} em ${order.date}.`,
    recusado: `Recusado: ${order.refusalReason ?? ""}`,
    cancelado: cancelledByStore(order)
      ? `Cancelado pela loja: ${order.cancelReason ?? ""}`
      : "Cancelado pelo cliente antes de a loja aceitar.",
  };
  const refusal = reason === "Outro motivo" ? otherReason.trim() : reason;
  const customerName = order.customer?.name ?? "Cliente";
  const available = availableCouriersOf(courierApp, catalog, slug);
  const picked = pickedLabel(order);
  // Avaliar o entregador (Etapa 30): delivered with a courier, up to 7 days, one time.
  const storeRated = ratingOf(order, "loja-entregador");
  const canRateCourier = canRate(order, "loja-entregador", clockNow());

  const openCall = () => {
    setCallChoice("todos");
    setDialog("chamar");
  };

  const confirmCall = () => {
    const one = available.find((courier) => samePhone(courier.phone, callChoice));
    const called: Called = available.length === 0 ? "ninguem" : (one ?? "todos");
    const done =
      order.status === "pronto"
        ? callOrder(numero, called)
        : moveOrder(numero, "pronto", { called });
    if (done) setDialog(null);
  };

  const openAction = () => {
    if (!action) return;
    // Polimento 68: picking up, nobody is called: the customer comes to the store.
    if (action.to === "pronto" && pickup) {
      moveOrder(numero, "pronto", { called: "ninguem" });
      return;
    }
    if (action.to === "pronto") return openCall();
    if (action.to === "saiu") {
      setCourierName(couriers[0]?.name ?? "");
      return setDialog("saiu");
    }
    if (action.to === "entregue") {
      setCode("");
      setCodeError(false);
      return setDialog("entregue");
    }
    // Etapa 24: with "Imprimir ao aceitar o pedido" on, Aceitar also prints the comanda.
    const store = panelStore(slug);
    if (moveOrder(numero, action.to) && action.to === "aceito" && store?.printer?.printOnAccept) {
      // Polimento 76: the comanda already says by when (the same time the customer is told).
      const arrival = order.arrival ?? addMinutes(clockTime(clockNow()), store.minutes);
      void printOrder({ ...order, arrival }, store);
    }
  };

  return (
    <StoreFrame store={panelStore(slug)} wide className="pb-36">
      <ScreenHeader title={`Pedido ${numero}`} subtitle={statusNameOf(order)}>
        <Link
          to="/painel/$slug"
          params={{ slug }}
          search={{ aba: tabOf(order.status) }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>

      {/*
        Etapa 22 (tela 27): two columns on the computer. On the left, the items, the customer
        and the address, the rating and the problem; on the right, the step, the buttons,
        Cobrar na entrega and the courier. On the phone the columns open up (display:
        contents) and `order-*` keeps the parts in the order they had before.
      */}
      <main className="flex flex-col px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8 lg:pt-2">
        <div className="contents lg:block lg:[&>*:first-child]:mt-0">
          <div className="order-6 lg:[&>*:first-child]:mt-0">
            <h2 className={`mt-5 ${sectionTitle}`}>Itens</h2>
            <ul className="mt-1 divide-y divide-border border-b border-border">
              {order.lines.map((line, index) => {
                const item = getItem(line.itemId);
                return (
                  <li
                    key={`${line.itemId}-${index}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3"
                  >
                    <div className="min-w-0 leading-snug">
                      <p className="text-[17px] font-bold">
                        {lineAmount(line)} {item?.name ?? "Item"}
                      </p>
                      {line.options && (
                        <p className="text-sm break-words text-muted-foreground">{line.options}</p>
                      )}
                      {lineKgText(line) && (
                        <p className="text-sm text-muted-foreground">{lineKgText(line)}</p>
                      )}
                      {line.note && (
                        <p className="text-sm break-words text-muted-foreground">
                          Obs.: {line.note}
                        </p>
                      )}
                    </div>
                    <p className="text-base font-bold">
                      {formatBRL((line.unitCents ?? item?.priceCents ?? 0) * line.qty)}
                    </p>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-3 space-y-1.5">
              <div className="flex justify-between text-base text-muted-foreground">
                <dt>Itens</dt>
                <dd>{formatBRL(order.itemsCents)}</dd>
              </div>
              <div className="flex justify-between text-base text-muted-foreground">
                <dt>Entrega</dt>
                <dd>{formatFee(order.deliveryCents)}</dd>
              </div>
              <div className="flex justify-between pt-1 text-[21px] font-bold">
                <dt>Total</dt>
                <dd>{formatBRL(order.totalCents)}</dd>
              </div>
            </dl>
          </div>
          <div className="order-3">
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-background p-[18px]">
              <div className="min-w-0 leading-snug">
                <h2 className={`truncate ${sectionTitle}`}>{customerName}</h2>
                <p className="truncate text-[15px] text-muted-foreground">Cliente do pedido</p>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/painel/$slug/pedido/$numero/conversa"
                  params={{ slug, numero }}
                  aria-label={`Mensagens com ${customerName}${unseen > 0 ? ` (${newMessagesText(unseen)})` : ""}`}
                  className={`relative ${roundButton}`}
                >
                  <MessageCircle className="size-[22px]" strokeWidth={2} />
                  <CountBadge count={unseen} />
                </Link>
                {order.customer?.phone && (
                  <button
                    type="button"
                    aria-label="Ligar para o cliente"
                    onClick={() => setDialog("ligar")}
                    className={roundButton}
                  >
                    <Phone className="size-[22px]" strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>
            {/* Polimento 64: the store blocks the customer, always with the reason. */}
            {order.customer && !order.deletedAccount && (
              <BlockCustomer orderNumber={numero} name={customerName} />
            )}
          </div>
          <div className="order-7">
            {/* Polimento 68: picking up, the customer comes to the store: no address. */}
            <section
              className={`mt-5 rounded-3xl p-[18px] ${pickup ? "bg-tint-mint" : "bg-background"}`}
              data-retirada-na-loja={pickup ? "" : undefined}
            >
              <h2 className={sectionTitle}>{pickup ? "Retirada na loja" : "Entregar em"}</h2>
              {pickup ? (
                <p className="mt-0.5 text-base">
                  O cliente vem buscar. Confira o código do pedido na hora de entregar.
                </p>
              ) : (
                <AddressLines order={order} />
              )}
              {order.courier && (
                <div className="mt-2 flex items-center gap-2.5 lg:hidden">
                  {seenCourier && (
                    <CourierAvatar
                      name={order.courier.name}
                      photoUrl={seenCourier.photoUrl}
                      alt={seenCourier.photoUrl ? `Foto de ${order.courier.name}` : undefined}
                      className="size-9 text-sm"
                    />
                  )}
                  <p className="min-w-0 text-[15px] text-muted-foreground">
                    Entregador: {order.courier.name}, {order.courier.phone}
                    {courierVehicle && <span className="block">{courierVehicle}</span>}
                  </p>
                </div>
              )}
            </section>
          </div>
          <div className="order-4">
            {order.rating && (
              <section className="mt-3 rounded-3xl bg-tint-pink p-[18px]">
                <h2 className={sectionTitle}>Avaliação do cliente</h2>
                <p
                  className="mt-1 flex items-center gap-1"
                  aria-label={`Nota ${order.rating.stars} de 5`}
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star
                      key={value}
                      aria-hidden
                      className={`size-6 ${value <= (order.rating?.stars ?? 0) ? "fill-rating text-rating" : "text-muted-foreground/40"}`}
                    />
                  ))}
                </p>
                <TagList tags={order.rating.tags ?? []} />
                {order.rating.comment && (
                  <p className="mt-1.5 text-base break-words">“{order.rating.comment}”</p>
                )}
              </section>
            )}
            {order.courier && (storeRated || canRateCourier) && (
              <section className="mt-3 rounded-3xl bg-background p-[18px]">
                {storeRated ? (
                  <>
                    <h2 className={sectionTitle}>Sua nota para {order.courier.name}</h2>
                    <div className="mt-1">
                      <StarsShown stars={storeRated.stars} size="size-6" />
                    </div>
                    <TagList tags={storeRated.tags ?? []} />
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRateCourier(true)}
                    className="flex h-12 w-full items-center justify-center rounded-full border-2 border-brand text-base font-bold text-brand"
                  >
                    Avaliar o entregador
                  </button>
                )}
              </section>
            )}
          </div>
          <div className="order-5">
            {order.problem && (
              <section className="mt-3 rounded-3xl bg-tint-pink p-[18px]">
                <h2 className={sectionTitle}>Problema relatado</h2>
                <p className="mt-0.5 text-base font-semibold">{order.problem.reason}</p>
                {order.problem.text && (
                  <p className="mt-1 text-base break-words">{order.problem.text}</p>
                )}
                {order.problem.photo && <ProblemPhoto photo={order.problem.photo} area="loja" />}
                <ZuptAnswer problem={order.problem} title="Respondido pela Zupz" inside />
              </section>
            )}
          </div>
        </div>
        <div className="contents lg:block">
          <div className="order-1">
            <p className="mt-1 flex h-9 w-fit items-center rounded-full bg-tint-mint px-3.5 text-sm font-semibold text-brand">
              {order.times.aguardando
                ? `Feito às ${order.times.aguardando}`
                : `Feito em ${order.date}`}
            </p>
            {/* Etapa 24: prints the comanda again whenever the store wants, in any step. */}
            {/* Polimento 81: it asks which via to print. */}
            <button
              type="button"
              data-imprimir-pedido
              onClick={() => setDialog("imprimir")}
              className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-border bg-card text-base font-bold"
            >
              <Printer className="size-5" strokeWidth={2} />
              Imprimir pedido
            </button>
            {finalText[order.status] && (
              <p
                role="status"
                className="mt-4 rounded-3xl bg-tint-pink p-[18px] text-base font-semibold"
              >
                {finalText[order.status]}
              </p>
            )}
            {/* Polimento 72: the customer said Cheguei; the store tells it saw. */}
            {arrivedNow(order) && (
              <section
                data-cliente-chegou=""
                className={`mt-4 rounded-3xl p-[18px] ${order.arrivalSeenAt ? "bg-background" : "bg-tint-pink"}`}
              >
                <h2 role="status" className="flex items-center gap-2 text-[19px] font-bold">
                  <Hand aria-hidden className="size-5 text-brand" strokeWidth={2.25} />
                  <span>O cliente chegou</span>
                </h2>
                <p className="mt-0.5 text-base">
                  {order.arrivalSeenAt
                    ? `Às ${order.arrivedAt}, esperando na loja. Você viu às ${order.arrivalSeenAt}.`
                    : `Às ${order.arrivedAt}, esperando na loja.`}
                </p>
                {!order.arrivalSeenAt && (
                  <button
                    type="button"
                    onClick={() => seeArrival(numero)}
                    className="mt-3 flex h-12 w-full items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground"
                  >
                    Vi, já vou entregar
                  </button>
                )}
              </section>
            )}
            {order.status === "pronto" && pickup && (
              <p
                role="status"
                className="mt-4 rounded-3xl bg-tint-cream p-[18px] text-base font-semibold"
              >
                Pronto para buscar. O cliente recebeu o aviso.
              </p>
            )}
            {order.status === "pronto" && !pickup && (
              <section className="mt-4 rounded-3xl bg-tint-cream p-[18px]">
                <p role="status" className="text-base font-semibold">
                  {calledLabel(order)}
                </p>
                {/* Etapa 117: who accepted the corrida, and who said "Não posso agora". */}
                {acceptedLabel(order) && (
                  <p className="mt-2 rounded-2xl bg-tint-mint px-3.5 py-2.5 text-base font-semibold text-brand">
                    {acceptedLabel(order)}
                  </p>
                )}
                {!acceptedOf(order) &&
                  declinedLabels(order).map((line) => (
                    <p key={line} className="mt-2 text-base font-semibold text-muted-foreground">
                      {line}
                    </p>
                  ))}
                <button
                  type="button"
                  onClick={openCall}
                  className="mt-3 flex h-12 w-full items-center justify-center rounded-full border-2 border-border bg-card text-base font-bold"
                >
                  Chamar de novo
                </button>
              </section>
            )}
            {picked && (
              <p className="mt-4 rounded-3xl bg-background p-[18px] text-base font-semibold">
                {picked}
              </p>
            )}
          </div>
          <div className="order-10">
            {action && (
              <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 space-y-2 md:left-[calc(50%+8rem)] md:max-w-[min(480px,calc(100%-16rem))] border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:mt-4 lg:max-w-none lg:translate-x-0 lg:border-t-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0">
                <button
                  type="button"
                  onClick={openAction}
                  className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
                >
                  {action.name}
                </button>
                {order.status === "aguardando" && (
                  <button
                    type="button"
                    onClick={() => {
                      setReason(null);
                      setOtherReason("");
                      setDialog("recusar");
                    }}
                    className="flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold text-destructive"
                  >
                    Recusar
                  </button>
                )}
                {storeCanCancel(order.status) && (
                  <button
                    type="button"
                    onClick={() => {
                      setReason(null);
                      setOtherReason("");
                      setDialog("cancelar");
                    }}
                    className="flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold text-destructive"
                  >
                    Cancelar pedido
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="order-9">
            <section className="mt-3 rounded-3xl bg-background p-[18px]">
              <h2 className={sectionTitle}>
                {pickup ? "Cobrar na retirada" : "Cobrar na entrega"}
              </h2>
              <p className="mt-0.5 text-[21px] font-bold">{formatBRL(chargeAtDelivery(order))}</p>
              <p className="text-base">{paymentText(order.payment, order.pickup === true)}</p>
              {order.payment.method === "dinheiro" && (
                <p className="mt-1 text-[15px] text-muted-foreground">
                  {order.payment.cashCents && change !== null
                    ? `Levar troco de ${formatBRL(change)} para uma nota de ${formatBRL(order.payment.cashCents)}.`
                    : "Sem troco."}
                </p>
              )}
            </section>
            {order.courier && (
              <section className="mt-3 hidden rounded-3xl bg-background p-[18px] lg:block">
                <h2 className={sectionTitle}>Entregador</h2>
                <div className="mt-1 flex items-center gap-3">
                  {seenCourier && (
                    <CourierAvatar
                      name={order.courier.name}
                      photoUrl={seenCourier.photoUrl}
                      alt={seenCourier.photoUrl ? `Foto de ${order.courier.name}` : undefined}
                      className="size-11 text-base"
                    />
                  )}
                  <p className="min-w-0 text-base">
                    {order.courier.name}, {order.courier.phone}
                    {courierVehicle && (
                      <span className="block text-[15px] text-muted-foreground">
                        {courierVehicle}
                      </span>
                    )}
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {order.courier && (
        <RatingDialog
          open={rateCourier}
          onOpenChange={setRateCourier}
          title={`Como foi o ${order.courier.name}?`}
          name={order.courier.name}
          buttons={buttonsFor("loja-entregador")}
          onSend={(draft) => rate(numero, { "loja-entregador": draft })}
        />
      )}

      {order.customer?.phone && (
        <CallDialog
          open={dialog === "ligar"}
          onOpenChange={(open) => !open && setDialog(null)}
          title="Ligar para o cliente"
          name={order.customer.name}
          phone={order.customer.phone}
        />
      )}

      <AlertDialog open={dialog === "recusar"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Recusar o pedido?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              O cliente vai ver o motivo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div role="radiogroup" aria-label="Motivo" className="space-y-2">
            {refusalReasons.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={reason === name}
                onClick={() => setReason(name)}
                className="flex h-12 w-full items-center gap-3 text-left text-base font-semibold"
              >
                <ChoiceDot chosen={reason === name} />
                {name}
              </button>
            ))}
            {reason === "Outro motivo" && (
              <input
                type="text"
                aria-label="Escreva o motivo"
                placeholder="Escreva o motivo"
                maxLength={120}
                value={otherReason}
                onChange={(event) => setOtherReason(event.target.value)}
                className={`h-12 w-full px-4 ${boxClass}`}
              />
            )}
          </div>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              disabled={!refusal}
              onClick={() => {
                if (refusal && moveOrder(numero, "recusado", { reason: refusal })) setDialog(null);
              }}
              className={confirmButton}
            >
              Confirmar
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={dialog === "cancelar"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Cancelar o pedido?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              O cliente vai ver o motivo. O pedido não entra nas vendas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div role="radiogroup" aria-label="Motivo" className="space-y-2">
            {cancelReasons.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={reason === name}
                onClick={() => setReason(name)}
                className="flex h-12 w-full items-center gap-3 text-left text-base font-semibold"
              >
                <ChoiceDot chosen={reason === name} />
                {name}
              </button>
            ))}
            {reason === "Outro motivo" && (
              <input
                type="text"
                aria-label="Escreva o motivo"
                placeholder="Escreva o motivo"
                maxLength={120}
                value={otherReason}
                onChange={(event) => setOtherReason(event.target.value)}
                className={`h-12 w-full px-4 ${boxClass}`}
              />
            )}
          </div>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              disabled={!refusal}
              onClick={() => {
                if (refusal && moveOrder(numero, "cancelado", { reason: refusal })) setDialog(null);
              }}
              className={confirmButton}
            >
              Confirmar
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={dialog === "chamar"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Chamar quem?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {available.length === 0
                ? "Nenhum entregador disponível no app agora."
                : "Quem você chamar recebe o aviso no app."}
              {/* Etapa 117: calling again takes the corrida from who accepted it. */}
              {order.status === "pronto" && acceptedOf(order) && available.length > 0
                ? ` ${acceptedOf(order)?.name} já aceitou. Chamar de novo tira a corrida de ${acceptedOf(order)?.name}.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {available.length > 0 && (
            <div role="radiogroup" aria-label="Chamar" className="space-y-2">
              {[{ name: "Todos os disponíveis", phone: "todos" }, ...available].map((one) => (
                <button
                  key={one.phone}
                  type="button"
                  role="radio"
                  aria-checked={callChoice === one.phone}
                  onClick={() => setCallChoice(one.phone)}
                  className="flex h-12 w-full items-center gap-3 text-left text-base font-semibold"
                >
                  <ChoiceDot chosen={callChoice === one.phone} />
                  {one.name}
                  {one.phone !== "todos" && <CourierScore phone={one.phone} className="ml-auto" />}
                </button>
              ))}
            </div>
          )}
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button type="button" onClick={confirmCall} className={confirmButton}>
              Confirmar
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Polimento 81: Imprimir pedido, choosing the via. */}
      <AlertDialog open={dialog === "imprimir"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Imprimir pedido</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Qual via você quer imprimir?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            {printVias(pickup, panelStore(slug)?.category).map((choice) => (
              <button
                key={choice.via}
                type="button"
                data-via={choice.via}
                onClick={() => {
                  setDialog(null);
                  const store = panelStore(slug);
                  if (store) void printOrder(order, store, choice.via);
                }}
                className={choice.via === "duas" ? confirmButton : appQuietButtonClass}
              >
                {choice.name}
              </button>
            ))}
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={dialog === "saiu"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Quem vai entregar?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              O cliente vê o nome do entregador.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {couriers.length === 0 && (
            <p className="text-base">
              Esta loja ainda não tem entregador.{" "}
              <Link
                to="/painel/$slug/dados"
                params={{ slug }}
                className="font-bold text-secondary-foreground"
              >
                Cadastre um em Configurações da loja
              </Link>
              .
            </p>
          )}
          <div role="radiogroup" aria-label="Entregador" className="space-y-2">
            {couriers.map((courier) => (
              <button
                key={courier.name}
                type="button"
                role="radio"
                aria-checked={courierName === courier.name}
                onClick={() => setCourierName(courier.name)}
                className="flex h-12 w-full items-center gap-3 text-left text-base font-semibold"
              >
                <ChoiceDot chosen={courierName === courier.name} />
                {courier.name}
              </button>
            ))}
          </div>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              disabled={!couriers.some((courier) => courier.name === courierName)}
              onClick={() => {
                const courier = couriers.find((item) => item.name === courierName);
                if (courier && moveOrder(numero, "saiu", { courier })) setDialog(null);
              }}
              className={confirmButton}
            >
              Confirmar
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={dialog === "entregue"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              {pickup ? "Código do pedido" : "Código de entrega"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Digite os 4 números que o cliente disser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={pickup ? "Código do pedido" : "Código de entrega"}
              aria-invalid={codeError || undefined}
              maxLength={4}
              value={code}
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, "").slice(0, 4));
                setCodeError(false);
              }}
              className={`h-14 w-full px-4 text-center text-[28px] font-extrabold tracking-[0.3em] ${boxClass}`}
            />
            {codeError && (
              <p role="alert" className="mt-2 text-sm font-semibold text-destructive">
                O código não confere.
              </p>
            )}
          </div>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              disabled={code.length !== 4}
              onClick={() => {
                if (moveOrder(numero, "entregue", { code })) setDialog(null);
                else setCodeError(true);
              }}
              className={confirmButton}
            >
              Confirmar
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
            {/* Etapa 34: only the store confirms without the code, with a reason. */}
            <button
              type="button"
              onClick={() => {
                setReason(null);
                setOtherReason("");
                setDialog("semcodigo");
              }}
              className="flex h-11 w-full items-center justify-center text-base font-bold text-secondary-foreground"
            >
              Confirmar sem código
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={dialog === "semcodigo"} onOpenChange={(open) => !open && setDialog(null)}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Confirmar sem código?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Use só quando o cliente estiver sem o código. O motivo fica anotado no pedido.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div role="radiogroup" aria-label="Motivo" className="space-y-2">
            {noCodeReasons.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={reason === name}
                onClick={() => setReason(name)}
                className="flex h-12 w-full items-center gap-3 text-left text-base font-semibold"
              >
                <ChoiceDot chosen={reason === name} />
                {name}
              </button>
            ))}
            {reason === "Outro motivo" && (
              <input
                type="text"
                aria-label="Escreva o motivo"
                placeholder="Escreva o motivo"
                maxLength={120}
                value={otherReason}
                onChange={(event) => setOtherReason(event.target.value)}
                className={`h-12 w-full px-4 ${boxClass}`}
              />
            )}
          </div>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              disabled={!refusal}
              onClick={() => {
                if (refusal && moveOrder(numero, "entregue", { noCodeReason: refusal })) {
                  setDialog(null);
                }
              }}
              className={confirmButton}
            >
              Confirmar
            </button>
            <button
              type="button"
              onClick={() => {
                setCode("");
                setCodeError(false);
                setDialog("entregue");
              }}
              className={`w-full ${appQuietButtonClass}`}
            >
              Voltar
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </StoreFrame>
  );
}
