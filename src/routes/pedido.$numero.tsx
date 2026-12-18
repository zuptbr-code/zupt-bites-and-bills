import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, MessageCircle, Phone, Sandwich, Star } from "lucide-react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { OrderTrack, type OrderStep } from "@/components/OrderTrack";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { formatBRL } from "@/lib/cart";
import { exampleOrder, getStore } from "@/lib/sample-data";

export const Route = createFileRoute("/pedido/$numero")({
  validateSearch: z.object({ etapa: z.string().optional() }),
  loader: ({ params }) => {
    if (params.numero !== exampleOrder.number) throw notFound();
    return { numero: params.numero };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `Pedido ${loaderData.numero} | Zupt` : "Pedido | Zupt";
    const text = "Acompanhe o seu pedido do Zupt, da loja até a sua casa.";
    return {
      meta: [
        { title },
        { name: "description", content: text },
        { name: "robots", content: "noindex" },
        { property: "og:title", content: title },
        { property: "og:description", content: text },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: OrderPage,
  notFoundComponent: () => (
    <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
  ),
  errorComponent: ScreenError,
});

// Every situation the order can be in. The "Só para teste" frame opens each one.
const situations = ["aceito", "preparando", "saiu", "chegou", "recusado", "entregue"] as const;
type Situation = (typeof situations)[number];

const situationNames: Record<Situation, string> = {
  aceito: "Aceito",
  preparando: "Preparando",
  saiu: "Saiu",
  chegou: "Sua casa",
  recusado: "Recusado",
  entregue: "Entregue",
};

// Where the Z is painted up to in each situation.
const trackSteps: Record<Situation, OrderStep> = {
  aceito: "aceito",
  preparando: "preparando",
  saiu: "saiu",
  chegou: "entregue",
  recusado: "aceito",
  entregue: "entregue",
};

function TestFrame({ numero, current }: { numero: string; current: Situation }) {
  return (
    <section
      aria-label="Teste das situações do pedido"
      className="mt-8 rounded-3xl border border-dashed border-border p-4"
    >
      <h2 className="text-[15px] font-bold">Só para teste</h2>
      <p className="text-sm text-muted-foreground">Toque para ver cada situação do pedido.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {situations.map((name) => (
          <Link
            key={name}
            to="/pedido/$numero"
            params={{ numero }}
            search={{ etapa: name }}
            replace
            resetScroll={false}
            aria-current={current === name ? "true" : undefined}
            className={`flex h-11 items-center justify-center rounded-full text-[15px] font-bold ${current === name ? "bg-brand text-brand-foreground" : "bg-tint-mint text-brand"}`}
          >
            {situationNames[name]}
          </Link>
        ))}
      </div>
    </section>
  );
}

const roundButton = "flex size-12 items-center justify-center rounded-full bg-tint-mint text-brand";

function OrderPage() {
  const { numero } = Route.useLoaderData();
  const { etapa } = Route.useSearch();
  const { placedOrder, comingSoon, ratings } = useApp();

  const situation: Situation = situations.find((name) => name === etapa) ?? "saiu";
  const step = trackSteps[situation];
  const rating = ratings[numero];
  const order = placedOrder ?? {
    storeSlug: exampleOrder.storeSlug,
    itemCount: exampleOrder.itemCount,
    totalCents: exampleOrder.totalCents,
  };
  const store = getStore(order.storeSlug);
  const storeName = store?.name ?? "A loja";
  const { courier, arrival } = exampleOrder;

  const headlines: Partial<Record<Situation, string>> = {
    chegou: `${courier} chegou`,
    recusado: "Pedido recusado",
    entregue: "Pedido entregue",
  };
  const headline = headlines[situation] ?? `Chega às ${arrival}`;
  const messages: Record<Situation, string> = {
    aceito: `${storeName} aceitou o seu pedido.`,
    preparando: `${storeName} está preparando o seu pedido.`,
    saiu: `${courier} saiu da loja com o seu pedido.`,
    chegou: "Diga o código de entrega para receber o pedido.",
    recusado: `${storeName} não pôde aceitar o seu pedido.`,
    entregue: `Chegou às ${arrival}. Bom apetite!`,
  };

  if (situation === "recusado") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-brand">
        <header className="px-5 pt-5 pb-7 text-brand-foreground">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Voltar"
              className="flex size-11 items-center justify-center rounded-full bg-brand-mid"
            >
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </Link>
            <p className="text-[17px] font-semibold">Pedido {numero}</p>
          </div>
          <h1 className="mt-5 text-[38px] leading-tight font-bold">{headline}</h1>
          <p role="status" className="mt-1 text-[17px] text-brand-foreground/80">
            {messages[situation]}
          </p>
        </header>
        <main className="flex-1 rounded-t-[32px] bg-card px-5 pt-5 pb-8">
          <section className="rounded-3xl bg-tint-pink px-[18px] py-5">
            <h2 className="text-[17px] font-bold">Motivo</h2>
            <p className="mt-0.5 text-base leading-snug">{exampleOrder.refusalReason}</p>
          </section>
          <p className="mt-4 text-[15px] text-muted-foreground">
            Nada foi cobrado: no Zupt você só paga na entrega.
          </p>
          <Link
            to="/buscar"
            search={{ todas: "sim" }}
            className="mt-5 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
          >
            Escolher outra loja
          </Link>
          <TestFrame numero={numero} current={situation} />
        </main>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-brand">
      <header className="px-5 pt-5 text-brand-foreground">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            aria-label="Voltar"
            className="flex size-11 items-center justify-center rounded-full bg-brand-mid"
          >
            <ArrowLeft className="size-5" strokeWidth={2.25} />
          </Link>
          <p className="text-[17px] font-semibold">Pedido {numero}</p>
        </div>
        <h1 className="mt-5 text-[38px] leading-tight font-bold">{headline}</h1>
        <p role="status" className="mt-1 text-[17px] text-brand-foreground/80">
          {messages[situation]}
        </p>
      </header>

      <div className="mt-4 pb-3">
        <OrderTrack step={step} times={exampleOrder.times} />
      </div>

      <main className="flex-1 rounded-t-[32px] bg-card px-5 pt-5 pb-8">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <span
            aria-hidden
            className="flex size-[54px] items-center justify-center rounded-full bg-sun text-xl font-bold"
          >
            {courier.charAt(0)}
          </span>
          <div className="min-w-0 leading-snug">
            <h2 className="truncate text-lg font-bold">{courier}</h2>
            <p className="truncate text-[15px] text-muted-foreground">Entregador da loja</p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              aria-label={`Mandar mensagem para ${courier}`}
              onClick={comingSoon}
              className={roundButton}
            >
              <MessageCircle className="size-[22px]" strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label={`Ligar para ${courier}`}
              onClick={comingSoon}
              className={roundButton}
            >
              <Phone className="size-[22px]" strokeWidth={2} />
            </button>
          </div>
        </div>

        {situation === "entregue" ? (
          <section className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl bg-tint-pink px-[18px] py-5">
            <div>
              <h2 className="text-[17px] font-bold">
                {rating ? "Obrigado pela avaliação" : "Como foi o pedido?"}
              </h2>
              <p className="mt-0.5 text-[15px] leading-snug">
                {rating ? `Você deu nota ${rating.stars} de 5.` : `Dê uma nota para ${storeName}.`}
              </p>
            </div>
            {rating ? (
              <Star aria-hidden className="size-9 fill-rating text-rating" />
            ) : (
              <Link
                to="/pedido/$numero/avaliar"
                params={{ numero }}
                className="flex h-11 items-center rounded-full bg-card px-4 text-[15px] font-bold whitespace-nowrap text-secondary-foreground"
              >
                Avaliar pedido
              </Link>
            )}
          </section>
        ) : (
          <section className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl bg-tint-pink px-[18px] py-5">
            <div>
              <h2 className="text-[17px] font-bold">Código de entrega</h2>
              <p className="mt-0.5 text-[15px] leading-snug">
                Diga ao {courier} só quando ele chegar.
              </p>
            </div>
            <p className="text-[34px] font-extrabold tracking-[0.08em] text-secondary-foreground">
              {exampleOrder.deliveryCode}
            </p>
          </section>
        )}

        <Link
          to="/pedido/$numero/resumo"
          params={{ numero }}
          aria-label={`Ver os itens do pedido em ${storeName}`}
          className="mt-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3"
        >
          <span className="flex size-[54px] items-center justify-center rounded-[16px] bg-tint-pink text-brand">
            <Sandwich size={26} strokeWidth={1.5} />
          </span>
          <span className="min-w-0 leading-snug">
            <span className="block truncate text-[17px] font-bold">{storeName}</span>
            <span className="block truncate text-[15px] text-muted-foreground">
              {order.itemCount} {order.itemCount === 1 ? "item" : "itens"},{" "}
              {formatBRL(order.totalCents)}
            </span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
        </Link>

        <Link
          to="/pedido/$numero/problema"
          params={{ numero }}
          className="mt-5 flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold"
        >
          Tive um problema
        </Link>

        <TestFrame numero={numero} current={situation} />
      </main>
    </div>
  );
}
