import { PhoneCode } from "@/components/PhoneCode";
import { type RefObject, useEffect, useRef, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Banknote,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Loader2,
  ShoppingBag,
  Store as StoreIcon,
  Trash2,
} from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { AddressCityDialog } from "@/components/ClientCity";
import { useStoreRefuses } from "@/components/useStoreRefuses";
import { useStoreMode } from "@/components/StoreMode";
import { bagCityProblem, feeDistrict } from "@/lib/cidades";
import { bagCityText } from "@/lib/order-check";
import { STORE_REFUSES_TEXT, ZUPT_REFUSES_TEXT } from "@/lib/bloqueio";
import { addressLine } from "@/lib/addresses";
import {
  UNDO_MS,
  changeCents,
  formatBRL,
  formatFee,
  paymentText,
  cardNotAccepted,
  paymentNotAccepted,
  type RemovedLine,
} from "@/lib/cart";
import {
  acceptedMethods,
  cardKindsOf,
  canOrderItem,
  districtFeeFor,
  getStore,
  storeAddressLine,
} from "@/lib/catalog";
import { Picture } from "@/components/Picture";
import { ChangingValue } from "@/components/ChangingValue";
import { MinimumLine } from "@/components/MinimumLine";
import { BagSkeleton } from "@/components/BagSkeleton";
import { minimumFill } from "@/lib/por-na-sacola";
import { buzzOrderSent } from "@/lib/pedido-enviado";
import { MAX_STEPS, weightText } from "@/lib/weight";
import { imageMeta } from "@/lib/head";

export const Route = createFileRoute("/sacola")({
  head: () => ({
    meta: [
      { title: "Sua sacola | Zupz" },
      {
        name: "description",
        content: "Confira os itens, a entrega e o total do seu pedido no Zupz.",
      },
      { property: "og:title", content: "Sua sacola | Zupz" },
      {
        property: "og:description",
        content: "Confira os itens, a entrega e o total do seu pedido no Zupz.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      // Etapa 74: the Zupt picture in the link.
      ...imageMeta(),
    ],
  }),
  component: BagPage,
});

/** Polimento 35: the wait between the parts of the money bar, in milliseconds. */
const PART_DELAY_MS = 140;

/**
 * Polimento 35: whether the box came into view at least once (the bar fills up then, not while
 * it is still under the bottom of the screen). Without the way to know it, at once.
 */
function useSeen(box: RefObject<HTMLElement | null>, ready: boolean) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ready) return;
    const element = box.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
      },
      { threshold: 0.4 },
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, [box, ready, seen]);
  return seen;
}

/** Polimento 33: whether the page moved from the top, for the line under the top of the bag. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const look = () => setScrolled(window.scrollY > 4);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  return scrolled;
}

/** Polimento 29: how long a line takes to slide out of the bag. */
const LEAVE_MS = 200;

/** Whether the person turned off the animations in the phone. */
const stillScreen = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/**
 * Polimento 29 (pedido do dono, 24/12/2026): the line just taken out of the bag, with "Desfazer"
 * for a few seconds. The focus goes to "Desfazer", so it is not lost with the line.
 */
function UndoBar({ name, onUndo }: { name: string; onUndo: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, [name]);
  return (
    <div
      role="status"
      data-desfazer=""
      className="flex animate-in items-center gap-3 rounded-2xl bg-brand py-2 pr-2 pl-4 text-brand-foreground shadow-lg duration-200 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none"
    >
      <p className="min-w-0 flex-1 truncate text-[15px]">{name} saiu da sacola</p>
      <button
        type="button"
        onClick={onUndo}
        ref={button}
        className="flex h-11 shrink-0 items-center rounded-xl px-3 text-[15px] font-bold text-sun"
      >
        Desfazer
      </button>
    </div>
  );
}

const stepButton = "flex size-11 items-center justify-center rounded-full bg-tint-mint text-brand";
const backButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand";

function BagPage() {
  const {
    ready,
    cart,
    lines,
    totals,
    notes,
    address,
    payment,
    setQty,
    putBack,
    placeOrder,
    notify,
    signedIn,
    split,
    shares: bill,
    profile,
    phoneConfirmed,
    recheckPhone,
    pickup,
    pickupOffered,
    setPickup,
    cities,
  } = useApp();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  // Etapa 112 (D6): "Escolha a cidade do endereço", for an address written by hand before.
  const [pickingCity, setPickingCity] = useState(false);
  // Etapa 57: before the first order, the customer confirms the phone by code.
  const [confirming, setConfirming] = useState(false);
  const store = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  // Polimento 29: the line sliding out, and the one just taken out, for "Desfazer".
  const [leaving, setLeaving] = useState<string | null>(null);
  const [removed, setRemoved] = useState<(RemovedLine & { name: string; note: string }) | null>(
    null,
  );
  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => setRemoved(null), UNDO_MS);
    return () => window.clearTimeout(timer);
  }, [removed]);
  const takeOut = (key: string, name: string, qty: number) => {
    const index = lines.findIndex((line) => line.key === key);
    const line = { key, qty, index, storeSlug: cart.storeSlug ?? "", name, note: notes[key] ?? "" };
    const out = () => {
      setQty(key, 0);
      setLeaving(null);
      setRemoved(line);
    };
    if (stillScreen()) out();
    else {
      setLeaving(key);
      window.setTimeout(out, LEAVE_MS);
    }
  };
  const undo = () => {
    if (!removed) return;
    putBack(removed, removed.note);
    setRemoved(null);
  };
  const undoBar = removed && <UndoBar name={removed.name} onUndo={undo} />;
  const scrolled = useScrolled();
  // Polimento 36: the store of the bag while it had items, for "Voltar para a loja" when the
  // customer takes everything out here (not when the bag was already empty on opening).
  const [leftStore, setLeftStore] = useState<string | null>(null);
  useEffect(() => {
    if (cart.storeSlug) setLeftStore(cart.storeSlug);
  }, [cart.storeSlug]);
  // Etapa 115 (docs/plano-so-pelo-link.md): in the store mode the empty bag goes back to the store.
  const mode = useStoreMode();
  // Polimento 64: the store blocked this account: a neutral notice, and no order there.
  const storeRefuses = useStoreRefuses(cart.storeSlug, signedIn);
  const moneyBox = useRef<HTMLElement>(null);
  const moneySeen = useSeen(moneyBox, ready);

  // Polimento 32: while the banco answers, the drawing of the bag, not a blank screen.
  if (!ready) return <BagSkeleton />;

  if (confirming) {
    return (
      <PhoneCode
        area="cliente"
        phone={profile.phone}
        title="Confirme o seu celular"
        subtitle="Só no primeiro pedido. A loja liga para este número se precisar."
        onDone={() => setConfirming(false)}
        footer={
          <>
            <Link to="/perfil/editar" className="font-bold text-secondary-foreground">
              Trocar o celular
            </Link>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="block w-full font-bold text-secondary-foreground"
            >
              Voltar para a sacola
            </button>
          </>
        }
      />
    );
  }

  if (!store || totals.count === 0) {
    const emptiedStore = leftStore ? getStore(leftStore) : undefined;
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-card px-5 pt-5">
        <header className="flex items-center gap-3">
          {mode ? (
            <Link
              to="/loja/$slug"
              params={{ slug: mode }}
              aria-label="Voltar"
              className={backButton}
            >
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </Link>
          ) : (
            <Link to="/" aria-label="Voltar" className={backButton}>
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </Link>
          )}
          <h1 className="text-2xl font-bold">Sua sacola</h1>
        </header>
        {undoBar && (
          <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {undoBar}
          </div>
        )}
        <div className="flex flex-1 flex-col items-center justify-center pb-24 text-center">
          {/* Polimento 36: the bag comes in with a light swing. */}
          <span
            data-sacola-vazia=""
            className="balanca flex size-20 items-center justify-center rounded-full bg-tint-mint text-brand"
          >
            <ShoppingBag size={34} strokeWidth={1.5} />
          </span>
          <h2 className="mt-5 text-[22px] font-bold">Sua sacola está vazia</h2>
          <p className="mt-1.5 text-base text-muted-foreground">
            {/* Ajuste do teste no celular (b): in the store mode there is only its store. */}
            {mode
              ? "Escolha os itens da loja e monte o seu pedido."
              : "Escolha uma loja e monte o seu pedido."}
          </p>
          {/* Polimento 36: just took everything out: back to the same store, or to the Início. */}
          {mode ? (
            <Link
              to="/loja/$slug"
              params={{ slug: mode }}
              data-voltar-para-a-loja=""
              className="mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
            >
              Voltar para a loja
            </Link>
          ) : emptiedStore ? (
            <>
              <Link
                to="/loja/$slug"
                params={{ slug: emptiedStore.slug }}
                data-voltar-para-a-loja=""
                className="mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
              >
                Voltar para a loja
              </Link>
              <Link
                to="/"
                className="mt-2 flex h-11 items-center px-4 text-base font-bold text-secondary-foreground"
              >
                Voltar para o início
              </Link>
            </>
          ) : (
            <Link
              to="/"
              className="mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
            >
              Voltar para o início
            </Link>
          )}
        </div>
      </div>
    );
  }

  const belowMinimum = totals.missingForMinimumCents > 0;
  // Etapa 112 (docs/plano-cidades.md, D5 and D6): the store's city not liberated stops the order;
  // delivery to another city stops the delivery (picking up at the store continues); an address
  // written by hand before picks its city first. With no city liberated, nothing changes.
  const cityProblem = bagCityProblem({
    store,
    address: address ?? null,
    pickup,
    rows: cities.rows,
    list: cities.list,
  });
  const cityStop = cityProblem?.kind === "loja";
  // A closed store or a paused item stops the order, with the reason on screen (seção 8).
  const closed = !cityStop && !store.open;
  const refused = !cityStop && !closed && storeRefuses !== null;
  const blocked = lines.filter((line) => !canOrderItem(line.item));
  const blockedNames = blocked.map((line) => line.item.name);
  // A way the store does not accept stops the order (Etapa 22, seção 14.8).
  // Ideia 6: with Cartão, the kind chosen must be one the store's maquininha takes.
  const notAccepted =
    paymentNotAccepted(payment.method, acceptedMethods(store)) ??
    cardNotAccepted(payment, cardKindsOf(store));
  const splitting = split.friends.length > 0;
  // With the bill split, the whole order is still paid when it arrives (versão 6, seção 16.3).
  const atDelivery = bill.atDeliveryCents;
  const PaymentIcon =
    payment.method === "cartao" && payment.card === "pix-maquininha"
      ? QrCode
      : { pix: QrCode, cartao: CreditCard, dinheiro: Banknote }[payment.method];
  const paymentHints = {
    // Polimento 67: picking up, the customer pays at the store.
    pix: pickup ? "Você paga ao buscar" : "Você paga quando chegar",
    cartao: payment.card ? "Na maquininha" : "Débito ou crédito, na maquininha",
    dinheiro:
      payment.cashCents !== null && (changeCents(atDelivery, payment.cashCents) ?? 0) > 0
        ? `Troco para ${formatBRL(payment.cashCents)}`
        : "Sem troco",
  };
  const shares = [
    { name: "Loja", cents: totals.storeCents, color: "bg-brand" },
    // Polimento 67: picking up, no courier.
    ...(pickup ? [] : [{ name: "Entregador", cents: totals.courierCents, color: "bg-sun-deep" }]),
    { name: "Zupz", cents: totals.zuptCents, color: "bg-primary" },
  ];

  // Polimento 57: with no address, the notice makes the bottom bar taller; the page leaves room.
  const needsAddress =
    !cityStop &&
    !closed &&
    !refused &&
    blocked.length === 0 &&
    !notAccepted &&
    !belowMinimum &&
    !address &&
    !pickup;
  // Etapa 112: the city of the delivery address, after the other reasons.
  const cityAddress =
    cityProblem && !cityStop && !closed && !refused && blocked.length === 0 && !notAccepted
      ? cityProblem
      : null;
  // The bairro counts for the fee only in the store's city (the totals already use it).
  const district = feeDistrict(store, address, cities.rows, cities.list);

  return (
    <div
      className={`mx-auto min-h-screen w-full max-w-[480px] bg-card ${needsAddress || cityAddress?.kind === "sem-cidade" ? "pb-52" : "pb-32"}`}
    >
      {/* Polimento 33: the top stays while the bag scrolls, on glass, with a line once it moved. */}
      <header
        data-topo-da-sacola=""
        data-rolou={scrolled ? "" : undefined}
        className={`sticky top-0 z-20 flex items-center gap-3 border-b bg-card/90 px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-[7px] backdrop-blur-md transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none ${scrolled ? "border-border shadow-sm" : "border-transparent"}`}
      >
        <Link
          to="/loja/$slug"
          params={{ slug: store.slug }}
          aria-label="Voltar"
          className={backButton}
        >
          <ArrowLeft className="size-5" strokeWidth={2.25} />
        </Link>
        <div className="min-w-0 leading-tight">
          <h1 className="text-2xl font-bold">Sua sacola</h1>
          <p className="truncate text-[15px] text-muted-foreground">{store.name}</p>
        </div>
      </header>

      <main className="px-5">
        <ul className="divide-y divide-border border-b border-border">
          {lines.map(({ key, item, qty, unitCents, totalCents, optionsText, grams, kgCents }) => (
            <li
              key={key}
              data-saindo={leaving === key ? "" : undefined}
              className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3 ${leaving === key ? "pointer-events-none animate-out duration-200 fill-mode-forwards fade-out-0 slide-out-to-left-8" : ""}`}
            >
              {/* Polimento 28: as in the store, a shine while the photo arrives, a smooth entrance,
                  and the Z when it does not open (before, the broken photo showed its text). */}
              <Picture
                src={item.photo}
                alt={item.alt}
                width={62}
                height={62}
                frame="size-[62px] shrink-0 rounded-[14px]"
                className="object-cover"
                data-foto-da-sacola=""
              />
              <div className="min-w-0">
                <h2 className="line-clamp-2 text-[17px] leading-snug font-bold break-words">
                  {item.name}
                </h2>
                {optionsText && (
                  <p className="line-clamp-2 text-sm break-words text-muted-foreground">
                    {optionsText}
                  </p>
                )}
                <p className="text-[15px] text-muted-foreground">
                  {formatBRL(totalCents)}
                  {/* Polimento 30: with 2 or more, the count of the line. */}
                  {!grams && qty >= 2 && (
                    <span data-conta-da-linha="">
                      {" "}
                      · {qty} × {formatBRL(unitCents)}
                    </span>
                  )}
                  {!closed && !canOrderItem(item) && (
                    <span className="font-semibold text-secondary-foreground"> · Indisponível</span>
                  )}
                </p>
                {grams && kgCents !== undefined && (
                  <p className="text-sm text-muted-foreground">{formatBRL(kgCents)} o kg</p>
                )}
                {notes[key] && (
                  <p className="line-clamp-2 text-sm break-words text-muted-foreground">
                    Obs.: {notes[key]}
                  </p>
                )}
              </div>
              <div className="flex items-center">
                {/* Polimento 29: with 1 left, the "−" is a trash can, and "Desfazer" shows. */}
                {qty <= 1 ? (
                  <button
                    type="button"
                    aria-label={`Tirar ${item.name} da sacola`}
                    data-lixeira=""
                    onClick={() => takeOut(key, item.name, qty)}
                    className={stepButton}
                  >
                    <Trash2 className="size-[18px]" strokeWidth={2.25} />
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={
                      item.weightStep
                        ? `Tirar ${item.weightStep} g de ${item.name}`
                        : `Tirar um ${item.name}`
                    }
                    onClick={() => setQty(key, qty - 1)}
                    className={stepButton}
                  >
                    <Minus className="size-5" strokeWidth={2.25} />
                  </button>
                )}
                <span
                  aria-label={
                    grams ? `${weightText(grams)} de ${item.name}` : `${qty} ${item.name}`
                  }
                  className={`text-center text-[17px] font-bold ${grams ? "min-w-14 px-1 whitespace-nowrap" : "w-9"}`}
                >
                  {grams ? weightText(grams) : qty}
                </span>
                <button
                  type="button"
                  aria-label={
                    item.weightStep
                      ? `Adicionar ${item.weightStep} g de ${item.name}`
                      : `Adicionar um ${item.name}`
                  }
                  disabled={grams !== undefined && qty >= MAX_STEPS}
                  onClick={() => setQty(key, qty + 1)}
                  className={`${stepButton} disabled:opacity-50`}
                >
                  <Plus className="size-5" strokeWidth={2.25} />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <Link
          to="/loja/$slug"
          params={{ slug: store.slug }}
          className="flex h-12 items-center gap-2.5 text-[15px] font-bold text-secondary-foreground"
        >
          <Plus className="size-[18px]" strokeWidth={2.5} />
          Adicionar mais itens
        </Link>

        <section className="mt-3 rounded-3xl bg-tint-pink p-[18px]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[19px] font-bold">Conta rachada</h2>
            <Link
              to="/rachar"
              search={{ de: "sacola" }}
              className="flex h-11 items-center rounded-full bg-card px-4 text-[15px] font-bold text-secondary-foreground"
            >
              {splitting ? "Editar" : "Convidar"}
            </Link>
          </div>
          {splitting ? (
            <dl className="mt-2 space-y-1">
              {bill.people.map((person) => (
                <div key={person.id} className="flex justify-between gap-3 text-[15px]">
                  <dt className="min-w-0 truncate">{person.name}</dt>
                  <dd className="shrink-0 font-bold">
                    {formatBRL(person.totalCents)}
                    {person.paid && <span className="ml-1.5 font-semibold text-success">Pago</span>}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 max-w-[280px] text-[15px] leading-snug">
              {pickup
                ? "Cada um paga o que pediu."
                : "Cada um paga o que pediu. A entrega é dividida por igual."}
            </p>
          )}
        </section>

        {/* Polimento 67: where the store accepts it, Entrega or Retirar na loja. */}
        {pickupOffered && (
          <div
            role="radiogroup"
            aria-label="Como receber o pedido"
            data-entrega-ou-retirada=""
            className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-muted p-1"
          >
            {[
              { on: false, label: "Entrega" },
              { on: true, label: "Retirar na loja" },
            ].map((choice) => (
              <button
                key={choice.label}
                type="button"
                role="radio"
                aria-checked={pickup === choice.on}
                onClick={() => setPickup(choice.on)}
                className={`h-11 rounded-full text-[15px] font-bold transition-colors motion-reduce:transition-none ${pickup === choice.on ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
              >
                {choice.label}
              </button>
            ))}
          </div>
        )}
        {pickup ? (
          // Polimento 67: picking up, the address of the store, and no delivery to pay.
          <div
            data-retirada-na-loja=""
            className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3"
          >
            <span className="flex size-11 items-center justify-center rounded-[12px] bg-tint-mint text-brand">
              <StoreIcon className="size-5" strokeWidth={2} />
            </span>
            <div className="min-w-0 leading-snug">
              <p data-pode-copiar="" className="text-base font-semibold">
                {storeAddressLine(store.address) ?? "Retirar na loja"}
              </p>
              <p className="text-[15px] text-muted-foreground">
                Fica pronto em {store.minutes} min. Avisamos quando puder buscar.
              </p>
            </div>
          </div>
        ) : (
          /* Polimento 56: with no address yet, the line stands out in pink and the button says
            "Adicionar endereço", so the customer sees what is missing to place the order. */
          <div
            data-sem-endereco={address ? undefined : ""}
            className={`mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 ${address ? "" : "-mx-3 rounded-[18px] bg-tint-pink p-3"}`}
          >
            <span
              className={`flex size-11 items-center justify-center rounded-[12px] ${address ? "bg-tint-mint text-brand" : "bg-card text-secondary-foreground"}`}
            >
              <MapPin className="size-5" strokeWidth={2} />
            </span>
            <div className="min-w-0 leading-snug">
              <p className="truncate text-base font-semibold">
                {address ? addressLine(address) : "Escolha o endereço"}
              </p>
              <p className="truncate text-[15px] text-muted-foreground">
                Chega em {store.minutes} a {store.minutes + 10} min
              </p>
            </div>
            <Link
              to="/enderecos"
              search={{ de: "sacola" }}
              aria-label={address ? "Trocar o endereço" : undefined}
              className={
                address
                  ? "flex h-11 items-center px-1 text-[15px] font-semibold text-secondary-foreground"
                  : "col-span-full flex h-11 items-center justify-center rounded-full bg-primary text-[15px] font-bold text-primary-foreground"
              }
            >
              {address ? "Trocar" : "Adicionar endereço"}
            </Link>
          </div>
        )}
        <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-[12px] bg-tint-mint text-brand">
            <PaymentIcon className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0 leading-snug">
            {/* Ideia 6: "Pix na maquininha, na entrega" goes to a second line, never cut. */}
            <p className="text-base font-semibold break-words">{paymentText(payment, pickup)}</p>
            <p className="truncate text-[15px] text-muted-foreground">
              {paymentHints[payment.method]}
            </p>
          </div>
          <Link
            to="/pagamento"
            search={{ de: "sacola" }}
            aria-label="Trocar a forma de pagamento"
            className="flex h-11 items-center px-1 text-[15px] font-semibold text-secondary-foreground"
          >
            Trocar
          </Link>
        </div>

        <dl className="mt-4 space-y-1.5 border-t border-border pt-4">
          <div className="flex justify-between text-base text-muted-foreground">
            <dt>Itens</dt>
            <dd>{formatBRL(totals.itemsCents)}</dd>
          </div>
          <div className="flex justify-between text-base text-muted-foreground">
            <dt>
              {pickup ? "Retirada na loja" : "Entrega"}
              {/* Etapa 41: the bairro with its own fee. */}
              {!pickup && store && districtFeeFor(store, district) && (
                <span> · {districtFeeFor(store, district)?.district}</span>
              )}
            </dt>
            <dd>{formatFee(totals.deliveryCents)}</dd>
          </div>
          <div className="flex justify-between pt-1 text-[21px] font-bold">
            <dt>Total</dt>
            <dd>
              <ChangingValue text={formatBRL(totals.totalCents)} />
            </dd>
          </div>
          {splitting && (
            <>
              <div className="flex justify-between text-base text-muted-foreground">
                <dt>Os amigos já te pagaram</dt>
                <dd>{formatBRL(bill.paidCents)}</dd>
              </div>
              <div className="flex justify-between text-[19px] font-bold">
                <dt>{pickup ? "Você paga na retirada" : "Você paga na entrega"}</dt>
                <dd>
                  <ChangingValue text={formatBRL(atDelivery)} />
                </dd>
              </div>
            </>
          )}
        </dl>

        <section ref={moneyBox} className="mt-5 rounded-3xl bg-background p-[18px]">
          <h2 className="text-[17px] font-bold">Para onde vai o seu dinheiro</h2>
          {/* Polimento 35: when it comes into view, the bar fills up part by part; then each part
              grows or shrinks smoothly when the values change. */}
          <div aria-hidden data-barra-do-dinheiro="" className="mt-3.5 flex h-[18px] gap-0.5">
            {shares
              .filter((share) => share.cents > 0)
              .map((share, index) => (
                <span
                  key={share.name}
                  data-parte={share.name}
                  className={`min-w-[18px] rounded-full transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none ${share.color} ${moneySeen ? "parte-enche" : "parte-espera"}`}
                  style={{
                    flexGrow: share.cents,
                    flexBasis: 0,
                    animationDelay: `${index * PART_DELAY_MS}ms`,
                  }}
                />
              ))}
          </div>
          <dl className="mt-3.5 space-y-1.5">
            {shares.map((share) => (
              <div key={share.name} className="flex items-center gap-2.5 text-base">
                <span aria-hidden className={`size-3.5 rounded-[5px] ${share.color}`} />
                <dt className="flex-1">{share.name}</dt>
                <dd className="font-bold">{formatBRL(share.cents)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {undoBar && <div className="absolute inset-x-5 bottom-full mb-3">{undoBar}</div>}
        {cityStop && (
          <p
            role="status"
            data-cidade-da-loja=""
            className="mb-2 text-center text-sm font-semibold text-secondary-foreground"
          >
            {bagCityText(cityProblem)}
          </p>
        )}
        {closed && (
          <p
            role="status"
            className="mb-2 text-center text-sm font-semibold text-secondary-foreground"
          >
            {store.name} está fechada agora. Volte mais tarde para pedir.
          </p>
        )}
        {refused && (
          <p
            role="status"
            data-loja-nao-recebe=""
            className="mb-2 text-center text-sm font-semibold text-secondary-foreground"
          >
            {storeRefuses === "zupt" ? ZUPT_REFUSES_TEXT : STORE_REFUSES_TEXT}
          </p>
        )}
        {!cityStop && !closed && !refused && blocked.length > 0 && (
          <p
            role="status"
            className="mb-2 text-center text-sm font-semibold text-secondary-foreground"
          >
            {blockedNames.join(", ")}{" "}
            {blocked.length === 1 ? "está indisponível" : "estão indisponíveis"}. Tire da sacola
            para pedir.
          </p>
        )}
        {!cityStop && !closed && !refused && blocked.length === 0 && notAccepted && (
          <p
            role="status"
            className="mb-2 text-center text-sm font-semibold text-secondary-foreground"
          >
            {notAccepted}
          </p>
        )}
        {cityAddress?.kind === "outra-cidade" && (
          <p
            role="status"
            data-outra-cidade=""
            className="mb-2 text-center text-sm font-semibold text-secondary-foreground"
          >
            {bagCityText(cityAddress)}
          </p>
        )}
        {cityAddress?.kind === "sem-cidade" && (
          // D6: the same notice as the missing address, with the button to pick the city there.
          <div
            data-cidade-do-endereco=""
            className="mb-3 flex items-center gap-3 rounded-[18px] bg-tint-pink py-2.5 pr-2.5 pl-4"
          >
            <p role="status" className="min-w-0 flex-1 text-sm leading-snug font-semibold">
              {bagCityText(cityAddress)}
            </p>
            <button
              type="button"
              onClick={() => setPickingCity(true)}
              className="flex h-11 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground"
            >
              Escolher a cidade
            </button>
          </div>
        )}
        <AddressCityDialog open={pickingCity} onOpenChange={setPickingCity} />
        {/* Polimento 31: the line of the store page, that fills up as the customer adds things. */}
        {!cityAddress &&
          !cityStop &&
          !closed &&
          !refused &&
          blocked.length === 0 &&
          !notAccepted &&
          belowMinimum && (
            <MinimumLine
              missingCents={totals.missingForMinimumCents}
              fill={minimumFill(totals.itemsCents, totals.minOrderCents)}
              minCents={totals.minOrderCents}
            />
          )}
        {needsAddress && (
          // Polimento 57: a clear notice, with the button to choose the address right there.
          <div
            data-falta-endereco=""
            className="mb-3 flex items-center gap-3 rounded-[18px] bg-tint-pink py-2.5 pr-2.5 pl-4"
          >
            <p role="status" className="min-w-0 flex-1 text-sm leading-snug font-semibold">
              Escolha o endereço de entrega para fazer o pedido.
            </p>
            <Link
              to="/enderecos"
              search={{ de: "sacola" }}
              className="flex h-11 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground"
            >
              Escolher o endereço
            </Link>
          </div>
        )}
        <button
          type="button"
          disabled={
            placing ||
            closed ||
            refused ||
            blocked.length > 0 ||
            !!notAccepted ||
            belowMinimum ||
            cityProblem !== null
          }
          // Polimento 58: with no address, the button still looks off, but a tap says what is
          // missing and opens "Onde entregar?" (before, it did nothing).
          aria-disabled={needsAddress || undefined}
          data-pede-endereco={needsAddress ? "" : undefined}
          onClick={async () => {
            if (!address && !pickup) {
              notify(
                "Falta o endereço de entrega",
                "Escolha onde a loja vai entregar. Depois é só tocar em Fazer pedido.",
              );
              void navigate({ to: "/enderecos", search: { de: "sacola" } });
              return;
            }
            // Out of the account: sign in first, then come back to the bag (seção 7, Tela 5).
            if (!signedIn) {
              void navigate({ to: "/entrar", search: { volta: "/sacola" } });
              return;
            }
            if (placing) return;
            // Entrar com Google brings no phone: the customer types it in the profile first.
            if (!profile.phone.trim()) {
              notify(
                "Falta o seu celular",
                "Coloque o seu celular no perfil. A loja liga para este número se precisar.",
              );
              void navigate({ to: "/perfil/editar" });
              return;
            }
            // The banco is asked again before the code: the phone may have been confirmed in the
            // app do entregador, with the same account.
            if (!phoneConfirmed("cliente")) {
              setPlacing(true);
              const confirmed = await recheckPhone("cliente");
              setPlacing(false);
              if (!confirmed) {
                setConfirming(true);
                return;
              }
            }
            setPlacing(true);
            // Etapa 51: the order goes to the banco, which gives it its number.
            const numero = await placeOrder();
            setPlacing(false);
            if (!numero) return;
            // Polimento 34: the store received it: the phone vibrates lightly.
            buzzOrderSent();
            notify(
              "Pedido enviado",
              pickup
                ? `${store.name} recebeu o seu pedido. Avisamos quando puder buscar na loja.`
                : `${store.name} recebeu o seu pedido. Acompanhe cada etapa até a sua casa.`,
            );
            void navigate({
              to: "/pedido/$numero",
              params: { numero },
            });
          }}
          aria-busy={placing || undefined}
          // Polimento 34: while it goes, the button stays pink (not grey, as if it could not).
          className={`flex h-[58px] w-full items-center justify-between rounded-full px-6 text-[17px] font-bold ${needsAddress ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"} ${placing ? "cursor-progress" : "disabled:bg-muted disabled:text-muted-foreground"}`}
        >
          {/* Polimento 34: while it goes, a little wheel turning in the button. */}
          <span className="flex items-center gap-2">
            {placing && (
              <Loader2
                aria-hidden
                data-rodinha=""
                className="size-5 animate-spin motion-reduce:animate-none"
                strokeWidth={2.5}
              />
            )}
            {placing ? "Enviando…" : "Fazer pedido"}
          </span>
          <ChangingValue text={formatBRL(atDelivery)} />
        </button>
      </div>
    </div>
  );
}
