import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, MessageCircle, Phone, Sandwich } from "lucide-react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { OrderTrack, orderSteps, type OrderStep } from "@/components/OrderTrack";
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

const stepNames: Record<OrderStep, string> = {
  aceito: "Aceito",
  preparando: "Preparando",
  saiu: "Saiu",
  entregue: "Sua casa",
};

const roundButton = "flex size-12 items-center justify-center rounded-full bg-tint-mint text-brand";

function OrderPage() {
  const { numero } = Route.useLoaderData();
  const { etapa } = Route.useSearch();
  const { placedOrder, comingSoon } = useApp();

  const step: OrderStep = orderSteps.find((name) => name === etapa) ?? "saiu";
  const order = placedOrder ?? {
    storeSlug: exampleOrder.storeSlug,
    itemCount: exampleOrder.itemCount,
    totalCents: exampleOrder.totalCents,
  };
  const store = getStore(order.storeSlug);
  const storeName = store?.name ?? "A loja";
  const { courier, arrival } = exampleOrder;

  const headline = step === "entregue" ? "Pedido entregue" : `Chega às ${arrival}`;
  const messages: Record<OrderStep, string> = {
    aceito: `${storeName} aceitou o seu pedido.`,
    preparando: `${storeName} está preparando o seu pedido.`,
    saiu: `${courier} saiu da loja com o seu pedido.`,
    entregue: `Chegou às ${arrival}. Bom apetite!`,
  };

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
          {messages[step]}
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

        <Link
          to="/loja/$slug"
          params={{ slug: order.storeSlug }}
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

        <button
          type="button"
          onClick={comingSoon}
          className="mt-5 h-[52px] w-full rounded-full border-2 border-border bg-card text-[17px] font-semibold"
        >
          Tive um problema
        </button>

        <section
          aria-label="Teste das situações do pedido"
          className="mt-8 rounded-3xl border border-dashed border-border p-4"
        >
          <h2 className="text-[15px] font-bold">Só para teste</h2>
          <p className="text-sm text-muted-foreground">Toque para ver cada situação do pedido.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {orderSteps.map((name) => (
              <Link
                key={name}
                to="/pedido/$numero"
                params={{ numero }}
                search={{ etapa: name }}
                replace
                resetScroll={false}
                aria-current={step === name ? "true" : undefined}
                className={`flex h-11 items-center justify-center rounded-full text-[15px] font-bold ${step === name ? "bg-brand text-brand-foreground" : "bg-tint-mint text-brand"}`}
              >
                {stepNames[name]}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
