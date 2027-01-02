import { clockNow } from "@/lib/clock";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  Hand,
  MessageCircle,
  Phone,
  Sandwich,
  ShoppingBag,
  MapPin,
  Navigation,
  Star,
  Store,
  X,
} from "lucide-react";
import { type RefObject, useEffect, useRef, useState } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { CallDialog } from "@/components/Chat";
import { CountBadge } from "@/components/CountBadge";
import { CustomerPushCard } from "@/components/CustomerPush";
import { OrderSkeleton } from "@/components/OrderSkeleton";
import { OrderTopBar } from "@/components/OrderTopBar";
import { OrderTrack, type OrderStep } from "@/components/OrderTrack";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useStoreMode } from "@/components/StoreMode";
import { useNow } from "@/components/useNow";
import { useMyOrder } from "@/components/useOrder";
import { useOrderCourier } from "@/components/useOrderCourier";
import { ZuptAnswer } from "@/components/ZuptAnswer";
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
import { QUICK_STARS, quickStarLabel } from "@/lib/avaliar-com-um-toque";
import { formatBRL } from "@/lib/cart";
import { vehicleText } from "@/lib/courier-profile";
import { NEW_STEP_IN, buzzNewStep } from "@/lib/etapa-nova";
import { newMessagesText } from "@/lib/chat";
import {
  arrivedNow,
  canSayArrived,
  cancelledByStore,
  isStalled,
  lastStepTime,
  type OrderStatus,
} from "@/lib/orders";
import { getStore, storeAddressLine } from "@/lib/catalog";
import { wordsOf } from "@/lib/palavras";
import { mapLink, storeMapAddress } from "@/lib/maps";
import { RATE_TIME_OVER, rateTimeOver } from "@/lib/ratings";
import { imageMeta } from "@/lib/head";

export const Route = createFileRoute("/pedido/$numero")({
  loader: ({ params }) => ({ numero: params.numero }),
  head: ({ loaderData }) => {
    const title = loaderData ? `Pedido ${loaderData.numero} | Zupz` : "Pedido | Zupz";
    const text = "Acompanhe o seu pedido do Zupz, da loja até a sua casa.";
    return {
      meta: [
        { title },
        { name: "description", content: text },
        { name: "robots", content: "noindex" },
        { property: "og:title", content: title },
        { property: "og:description", content: text },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        // Etapa 74: the Zupt picture in the link.
        ...imageMeta(),
      ],
    };
  },
  component: OrderPage,
  errorComponent: ScreenError,
});

// Where the Z is painted up to in each step.
const trackSteps: Record<OrderStatus, OrderStep> = {
  aguardando: "aguardando",
  aceito: "aceito",
  preparando: "preparando",
  // Etapa 27: Pronto para retirar keeps the same 4 dots, still on Preparando.
  pronto: "preparando",
  saiu: "saiu",
  chegou: "entregue",
  entregue: "entregue",
  recusado: "aceito",
  cancelado: "aguardando",
};

/**
 * Polimento 45: true once the big title has left the screen (the thin bar then shows). Once a
 * frame, only while the page moves.
 */
function useTitleGone(title: RefObject<HTMLElement | null>) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    let next = 0;
    const check = () => {
      next = 0;
      const el = title.current;
      setGone(el ? el.getBoundingClientRect().bottom < 0 : false);
    };
    const onScroll = () => {
      if (next === 0) next = requestAnimationFrame(check);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (next !== 0) cancelAnimationFrame(next);
    };
  }, [title]);
  return gone;
}

const roundButton = "flex size-12 items-center justify-center rounded-full bg-tint-mint text-brand";

function OrderPage() {
  const { numero } = Route.useLoaderData();
  const { ready, cancelOrder, sayArrived, unseenMessages } = useApp();
  const order = useMyOrder(numero);
  const unseen = unseenMessages(numero, "cliente");
  const [askCancel, setAskCancel] = useState(false);
  const [askCall, setAskCall] = useState(false);
  const [askCallStore, setAskCallStore] = useState(false);
  // Etapa 115 (docs/plano-so-pelo-link.md): in the store mode the refused or cancelled order goes
  // back to the store, with no "Escolher outra loja".
  const mode = useStoreMode();
  // Etapa 82 (plano do perfil do entregador): during the delivery, the photo and the vehicle.
  const delivering =
    (order?.status === "saiu" || order?.status === "chegou") && !!order.courier && !order.pickup;
  const courierSeen = useOrderCourier(numero, delivering, order?.status);
  const [bigPhoto, setBigPhoto] = useState(false);
  const now = useNow();
  // Polimento 45: the thin bar at the top once the big title left the screen.
  const bigTitle = useRef<HTMLHeadingElement>(null);
  const titleGone = useTitleGone(bigTitle);
  // Polimento 40: the step the page opened with; a step that changes after it comes in with
  // movement and a light buzz. Opening the page stays as before.
  const status = order?.status;
  const [openedWith, setOpenedWith] = useState(status);
  if (openedWith === undefined && status !== undefined) setOpenedWith(status);
  const stepChanged = openedWith !== undefined && status !== openedWith;
  const lastStatus = useRef(status);
  useEffect(() => {
    if (lastStatus.current !== undefined && status !== undefined && status !== lastStatus.current) {
      buzzNewStep();
    }
    lastStatus.current = status;
  }, [status]);

  // Polimento 37: the drawing of the page while the banco answers.
  if (!ready) return <OrderSkeleton numero={numero} />;
  if (!order) {
    return (
      <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
    );
  }

  const situation = order.status;
  // Polimento 68: picking up at the store, Pronto para buscar is the third dot.
  const pickup = order.pickup === true;
  const step = pickup && situation === "pronto" ? "saiu" : trackSteps[situation];
  const rating = order.rating;
  // Avaliar até 7 dias depois do dia da entrega (Etapa 30).
  const timeOver = rateTimeOver(order, clockNow());
  const store = getStore(order.storeSlug);
  const storeMap = pickup ? storeMapAddress(store?.address ?? null) : null;
  const storeName = store?.name ?? "A loja";
  // Etapa C2 (plano das telas do cliente): "Bom apetite!" only for comida.
  const thanks = wordsOf(store?.category).thanks;
  const courier = order.courier?.name;
  const arrival = order.arrival ?? "";
  // Pedido parado (Etapa 35): 10 minutes or more waiting for the store.
  const stalled = isStalled(order, now);

  const headlines: Partial<Record<OrderStatus, string>> = {
    aguardando: "Aguardando a loja",
    chegou: `${courier ?? "O entregador"} chegou`,
    recusado: "Pedido recusado",
    cancelado: "Pedido cancelado",
    entregue: "Pedido entregue",
  };
  if (pickup) {
    headlines.pronto = "Pronto para buscar";
    headlines.entregue = "Pedido retirado";
  }
  const headline =
    headlines[situation] ?? (pickup ? `Fica pronto às ${arrival}` : `Chega às ${arrival}`);
  const messages: Record<OrderStatus, string> = {
    aguardando: stalled
      ? `${storeName} ainda não respondeu.`
      : `${storeName} vai confirmar o seu pedido.`,
    aceito: `${storeName} aceitou o seu pedido.`,
    preparando: `${storeName} está preparando o seu pedido.`,
    pronto: "O pedido está pronto. O entregador vai buscar.",
    saiu: `${courier ?? "O entregador"} saiu da loja com o seu pedido.`,
    chegou: "Diga o código de entrega para receber o pedido.",
    recusado: `${storeName} não pôde aceitar o seu pedido.`,
    cancelado: cancelledByStore(order)
      ? `${storeName} cancelou o seu pedido.`
      : "Você cancelou este pedido.",
    // The example orders only keep the day they arrived.
    entregue: order.times.entregue
      ? `Chegou às ${order.times.entregue}. ${thanks}`
      : `Chegou em ${order.date}. ${thanks}`,
  };
  if (pickup) {
    messages.pronto = "Seu pedido está pronto. Pode buscar na loja.";
    messages.entregue = order.times.entregue
      ? `Retirado às ${order.times.entregue}. ${thanks}`
      : `Retirado em ${order.date}. ${thanks}`;
  }
  // Polimento 40: the new step's title and line come in smoothly (the live line stays the same
  // element, so the screen reader still reads it).
  const title = stepChanged ? (
    <span key={situation} data-etapa-nova="" className={NEW_STEP_IN}>
      {headline}
    </span>
  ) : (
    headline
  );
  const line = stepChanged ? (
    <span key={situation} className={`${NEW_STEP_IN} delay-100 fill-mode-backwards`}>
      {messages[situation]}
    </span>
  ) : (
    messages[situation]
  );
  // The code stands out when it is time to say it: the courier arrived, or the order waits at
  // the store (Polimento 68).
  const codeNow = pickup ? situation === "pronto" : situation === "chegou";
  const times = [
    order.times.aceito ?? "",
    order.times.preparando ?? "",
    (pickup ? order.times.pronto : order.times.saiu) ?? "",
    lastStepTime(order),
  ];

  if (situation === "recusado" || situation === "cancelado") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-brand">
        <header className="px-5 pt-5 pb-7 text-brand-foreground">
          <div className="flex items-center gap-3">
            <Link
              to="/pedidos"
              aria-label="Voltar"
              className="flex size-11 items-center justify-center rounded-full bg-brand-mid"
            >
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </Link>
            <p className="text-[17px] font-semibold">
              Pedido <span data-pode-copiar="">{numero}</span>
            </p>
          </div>
          <h1 ref={bigTitle} className="mt-5 text-[38px] leading-tight font-bold">
            {title}
          </h1>
          <OrderTopBar shown={titleGone} numero={numero} step={headline} />
          <p role="status" className="mt-1 text-[17px] text-brand-foreground/80">
            {line}
          </p>
        </header>
        <main className="flex-1 rounded-t-[32px] bg-card px-5 pt-5 pb-8">
          {/* Polimento 46: a light drawing, the bag with a soft X, in place of the empty space. */}
          <div
            aria-hidden
            data-desenho-do-pedido-parado=""
            className="mb-5 flex justify-center pt-1 animate-in fade-in-0 zoom-in-90 duration-500 motion-reduce:animate-none"
          >
            <span className="relative flex size-20 items-center justify-center rounded-full bg-tint-pink text-brand">
              <ShoppingBag size={34} strokeWidth={1.5} />
              <span className="absolute -right-0.5 -bottom-0.5 flex size-8 items-center justify-center rounded-full border-4 border-card bg-tint-cream text-secondary-foreground">
                <X className="size-4" strokeWidth={2.5} />
              </span>
            </span>
          </div>
          {(situation === "recusado" || cancelledByStore(order)) && (
            <section className="rounded-3xl bg-tint-pink px-[18px] py-5">
              <h2 className="text-[17px] font-bold">Motivo</h2>
              <p className="mt-0.5 text-base leading-snug">
                {situation === "recusado" ? order.refusalReason : order.cancelReason}
              </p>
            </section>
          )}
          <p className="mt-4 text-[15px] text-muted-foreground">
            {/* Ajuste do teste no celular (c): an order to pick up is paid at the store. */}
            {pickup
              ? "Nada foi cobrado: no Zupz você só paga na retirada."
              : "Nada foi cobrado: no Zupz você só paga na entrega."}
          </p>
          {mode ? (
            <Link
              to="/loja/$slug"
              params={{ slug: mode }}
              className="mt-5 flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold"
            >
              Voltar para a loja
            </Link>
          ) : (
            <>
              <Link
                to="/buscar"
                search={{ todas: "sim" }}
                className="mt-5 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
              >
                Escolher outra loja
              </Link>
              <Link
                to="/"
                className="mt-3 flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold"
              >
                Voltar ao início
              </Link>
            </>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-brand">
      <header className="px-5 pt-5 text-brand-foreground">
        <div className="flex items-center gap-3">
          <Link
            to="/pedidos"
            aria-label="Voltar"
            className="flex size-11 items-center justify-center rounded-full bg-brand-mid"
          >
            <ArrowLeft className="size-5" strokeWidth={2.25} />
          </Link>
          <p className="text-[17px] font-semibold">
            Pedido <span data-pode-copiar="">{numero}</span>
          </p>
        </div>
        <h1 ref={bigTitle} className="mt-5 text-[38px] leading-tight font-bold">
          {title}
        </h1>
        <OrderTopBar shown={titleGone} numero={numero} step={headline} />
        <p role="status" className="mt-1 text-[17px] text-brand-foreground/80">
          {line}
        </p>
      </header>

      <div className="mt-4 pb-3">
        <OrderTrack
          step={step}
          times={times}
          delivered={situation === "entregue"}
          pickup={pickup}
        />
      </div>

      <main className="flex-1 rounded-t-[32px] bg-card px-5 pt-5 pb-8">
        {/* Before a courier is chosen, the store's row opens the conversation. */}
        <div className="mb-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          {courier && courierSeen?.photoUrl ? (
            <button
              type="button"
              onClick={() => setBigPhoto(true)}
              aria-label={`Ver a foto de ${courier}`}
              className="size-[54px] shrink-0 overflow-hidden rounded-full"
            >
              <img src={courierSeen.photoUrl} alt="" className="size-full bg-muted object-cover" />
            </button>
          ) : courier ? (
            <span
              aria-hidden
              className="flex size-[54px] items-center justify-center rounded-full bg-sun text-xl font-bold"
            >
              {courier.charAt(0)}
            </span>
          ) : (
            <span
              aria-hidden
              className="flex size-[54px] items-center justify-center rounded-full bg-tint-pink text-brand"
            >
              <Store className="size-6" strokeWidth={2} />
            </span>
          )}
          <div className="min-w-0 leading-snug">
            <h2 className="truncate text-lg font-bold">{courier ?? storeName}</h2>
            <p className="text-[15px] text-muted-foreground">
              {courier
                ? vehicleText(courierSeen?.details ?? null) || "Entregador da loja"
                : "Loja do seu pedido"}
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/pedido/$numero/conversa"
              params={{ numero }}
              aria-label={`Mandar mensagem para ${storeName}${unseen > 0 ? ` (${newMessagesText(unseen)})` : ""}`}
              className={`relative ${roundButton}`}
            >
              <MessageCircle className="size-[22px]" strokeWidth={2} />
              <CountBadge count={unseen} />
            </Link>
            {order.courier && (
              <button
                type="button"
                aria-label={`Ligar para ${order.courier.name}`}
                onClick={() => setAskCall(true)}
                className={roundButton}
              >
                <Phone className="size-[22px]" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>

        {/* Etapa 73 (plano do fechamento final): the aviso of the order with the app closed
            (Recusado and Cancelado have their own page above). */}
        <CustomerPushCard numero={numero} active={situation !== "entregue"} />

        {situation === "entregue" ? (
          <section className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl bg-tint-pink px-[18px] py-5">
            <div>
              <h2 className="text-[17px] font-bold">
                {rating ? "Obrigado pela avaliação" : "Como foi o pedido?"}
              </h2>
              <p className="mt-0.5 text-[15px] leading-snug">
                {rating
                  ? `Você deu nota ${rating.stars} de 5.`
                  : timeOver
                    ? RATE_TIME_OVER
                    : `Dê uma nota para ${storeName}.`}
              </p>
            </div>
            {rating ? (
              <Star aria-hidden className="size-9 fill-rating text-rating" />
            ) : timeOver ? null : (
              // Polimento 44: five stars; the tapped one opens Avaliar with that grade marked.
              <div
                role="group"
                aria-label="Avaliar pedido"
                data-estrelas-rapidas=""
                className="col-span-2 -mx-1.5 -mt-1 flex justify-between"
              >
                {QUICK_STARS.map((stars) => (
                  <Link
                    key={stars}
                    to="/pedido/$numero/avaliar"
                    params={{ numero }}
                    search={{ nota: stars }}
                    aria-label={quickStarLabel(stars, storeName)}
                    className="group flex size-12 items-center justify-center rounded-full transition-transform active:scale-90 motion-reduce:transition-none"
                  >
                    <Star
                      aria-hidden
                      strokeWidth={1.75}
                      className="size-9 text-rating transition-colors group-hover:fill-rating group-focus-visible:fill-rating"
                    />
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section
            data-codigo-em-destaque={codeNow ? "" : undefined}
            className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl bg-tint-pink px-[18px] py-5 ${codeNow ? "cartao-pulsa" : ""}`}
          >
            {/* Polimento 42: the courier has arrived: the card pulses and the numbers grow. */}
            <div>
              <h2 className="text-[17px] font-bold">
                {pickup ? "Código do pedido" : "Código de entrega"}
              </h2>
              <p className="mt-0.5 text-[15px] leading-snug">
                {pickup
                  ? "Diga na loja quando for buscar."
                  : `Diga ao ${courier ?? "entregador"} só quando ele chegar.`}
              </p>
            </div>
            <p
              data-numeros-do-codigo=""
              className={`${codeNow ? "text-[44px] leading-none" : "text-[34px]"} font-extrabold tracking-[0.08em] text-secondary-foreground transition-[font-size] duration-300 motion-reduce:transition-none`}
            >
              {order.deliveryCode}
            </p>
          </section>
        )}

        {/* Polimento 68: picking up, where to fetch the order. */}
        {pickup && situation !== "entregue" && (
          <section
            data-buscar-na-loja=""
            className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-3xl bg-tint-mint p-[18px]"
          >
            <span className="flex size-11 items-center justify-center rounded-[12px] bg-card text-brand">
              <MapPin className="size-5" strokeWidth={2} />
            </span>
            <div className="min-w-0 leading-snug">
              <h2 className="text-[17px] font-bold">Buscar na loja</h2>
              <p data-pode-copiar="" className="text-[15px]">
                {storeAddressLine(store?.address ?? null) ?? storeName}
              </p>
            </div>
            {/* Polimento 71: Como chegar opens the phone's map with the way to the store. */}
            {storeMap && (
              <a
                data-como-chegar=""
                href={mapLink("google", storeMap)}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-full bg-primary text-base font-bold text-primary-foreground"
              >
                <Navigation aria-hidden className="size-5" strokeWidth={2.25} />
                Como chegar
              </a>
            )}
            {/* Polimento 72: at the store, the customer tells it with Cheguei. */}
            {canSayArrived(order) && (
              <button
                type="button"
                data-cheguei=""
                onClick={() => sayArrived(numero)}
                className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-full bg-card text-base font-bold text-brand"
              >
                <Hand aria-hidden className="size-5" strokeWidth={2.25} />
                Cheguei
              </button>
            )}
            {arrivedNow(order) && (
              <p
                data-avisou-que-chegou=""
                role="status"
                className="col-span-2 rounded-2xl bg-card px-4 py-3 text-[15px] leading-snug"
              >
                {order.arrivalSeenAt ? (
                  <>
                    <strong>A loja viu que você chegou.</strong> Aguarde na loja. Na hora de pegar,
                    diga o código do pedido.
                  </>
                ) : (
                  <>
                    <strong>Você avisou a loja às {order.arrivedAt}.</strong> Aguarde, já vão te
                    atender.
                  </>
                )}
              </p>
            )}
          </section>
        )}

        <Link
          to="/pedido/$numero/resumo"
          params={{ numero }}
          className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3"
        >
          <span className="flex size-[54px] items-center justify-center rounded-[16px] bg-tint-pink text-brand">
            <Sandwich size={26} strokeWidth={1.5} />
          </span>
          <span className="min-w-0 leading-snug">
            <span className="sr-only">Ver os itens do pedido em </span>
            <span className="block truncate text-[17px] font-bold">{storeName}</span>
            <span className="block truncate text-[15px] text-muted-foreground">
              {order.itemCount} {order.itemCount === 1 ? "item" : "itens"},{" "}
              {formatBRL(order.totalCents)}
            </span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
        </Link>

        <ZuptAnswer problem={order.problem} />

        {stalled && (
          <section className="mt-5 rounded-3xl bg-tint-cream p-[18px]">
            <h2 className="text-[17px] font-bold">A loja ainda não respondeu</h2>
            <p className="mt-0.5 text-[15px] leading-snug">
              Faz mais de 10 minutos. Ligue para a loja ou cancele o pedido.
            </p>
            {store?.phone && (
              <button
                type="button"
                onClick={() => setAskCallStore(true)}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-card text-base font-bold"
              >
                <Phone className="size-5" strokeWidth={2} />
                Ligar para a loja
              </button>
            )}
          </section>
        )}

        {situation === "aguardando" && (
          <button
            type="button"
            onClick={() => setAskCancel(true)}
            className="mt-5 flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold text-destructive"
          >
            Cancelar pedido
          </button>
        )}

        <Link
          to="/pedido/$numero/problema"
          params={{ numero }}
          className="mt-5 flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold"
        >
          Tive um problema
        </Link>
      </main>

      {order.courier && (
        <CallDialog
          open={askCall}
          onOpenChange={setAskCall}
          title="Ligar para o entregador"
          name={order.courier.name}
          phone={order.courier.phone}
        />
      )}

      {/* Etapa 82: the photo bigger, with the name and the vehicle, to know who is at the door. */}
      {order.courier && courierSeen?.photoUrl && (
        <AlertDialog open={bigPhoto} onOpenChange={setBigPhoto}>
          <AlertDialogContent className={appDialogClass}>
            <AlertDialogHeader className="space-y-2 text-center">
              <img
                src={courierSeen.photoUrl}
                alt={`Foto de ${order.courier.name}`}
                className="mx-auto aspect-square w-full max-w-[260px] rounded-full bg-muted object-cover"
              />
              <AlertDialogTitle className="pt-2 text-center text-[22px] font-bold">
                {order.courier.name}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-center text-base text-muted-foreground">
                {vehicleText(courierSeen.details) || "Entregador da loja"}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
              <AlertDialogCancel className={appMainButtonClass}>Fechar</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {store?.phone && (
        <CallDialog
          open={askCallStore}
          onOpenChange={setAskCallStore}
          title="Ligar para a loja"
          name={storeName}
          phone={store.phone}
        />
      )}

      <AlertDialog open={askCancel} onOpenChange={setAskCancel}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Cancelar pedido?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {storeName} ainda não aceitou o pedido {numero}. Nada será cobrado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction className={appMainButtonClass} onClick={() => cancelOrder(numero)}>
              Cancelar pedido
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Manter o pedido</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
