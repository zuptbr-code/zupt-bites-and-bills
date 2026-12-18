import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { Star } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useOrder } from "@/components/useOrder";
import { formatBRL, formatFee, itemTotalCents, orderTotals } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { findOrder, getItem, getStore } from "@/lib/sample-data";

export const Route = createFileRoute("/pedido/$numero_/resumo")({
  loader: ({ params }) => {
    if (!findOrder(params.numero)) throw notFound();
    return { numero: params.numero };
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `Resumo do pedido ${loaderData.numero} | Zupt` : "Resumo do pedido | Zupt",
      "Os itens e o total do seu pedido no Zupt.",
      true,
    ),
  component: OrderSummaryPage,
  notFoundComponent: () => (
    <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
  ),
  errorComponent: ScreenError,
});

const softButton =
  "flex h-[52px] w-full items-center justify-center rounded-full bg-secondary text-[17px] font-bold text-secondary-foreground";
const quietButton =
  "flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold";

function OrderSummaryPage() {
  const { numero } = Route.useLoaderData();
  const { add, ratings } = useApp();
  const navigate = useNavigate();
  const order = useOrder(numero);
  if (!order) return null;

  const store = getStore(order.storeSlug);
  const totals = orderTotals(order.lines);
  const rating = ratings[numero];
  const params = { numero };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <ScreenHeader title={`Pedido ${numero}`} subtitle={store?.name}>
        <Link to="/pedidos" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5">
        <p className="mt-1 flex h-9 w-fit items-center rounded-full bg-tint-mint px-3.5 text-sm font-semibold text-brand">
          {order.delivered ? `${order.date}, entregue` : `${order.date}, em andamento`}
        </p>

        <ul className="mt-3 divide-y divide-border border-b border-border">
          {order.lines.map((line) => {
            const item = getItem(line.itemId);
            if (!item) return null;
            return (
              <li key={line.itemId} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                <img
                  src={item.photo}
                  alt={item.alt}
                  width={62}
                  height={62}
                  loading="lazy"
                  className="size-[62px] rounded-[14px] object-cover"
                />
                <div className="min-w-0 leading-snug">
                  <h2 className="truncate text-[17px] font-bold">
                    {line.qty} {item.name}
                  </h2>
                  {line.note && (
                    <p className="line-clamp-2 text-sm break-words text-muted-foreground">
                      Obs.: {line.note}
                    </p>
                  )}
                </div>
                <p className="text-base font-bold">{formatBRL(itemTotalCents(item.id, line.qty))}</p>
              </li>
            );
          })}
        </ul>

        <dl className="mt-4 space-y-1.5">
          <div className="flex justify-between text-base text-muted-foreground">
            <dt>Itens</dt>
            <dd>{formatBRL(totals.itemsCents)}</dd>
          </div>
          <div className="flex justify-between text-base text-muted-foreground">
            <dt>Entrega</dt>
            <dd>{formatFee(totals.deliveryCents)}</dd>
          </div>
          <div className="flex justify-between pt-1 text-[21px] font-bold">
            <dt>Total</dt>
            <dd>{formatBRL(totals.totalCents)}</dd>
          </div>
        </dl>

        {rating && (
          <p className="mt-5 flex items-center gap-1.5 rounded-3xl bg-background p-[18px] text-base font-semibold">
            <span className="mr-1.5">Sua nota</span>
            {[1, 2, 3, 4, 5].map((value) => (
              <Star
                key={value}
                aria-hidden
                className={`size-5 ${value <= rating.stars ? "fill-rating text-rating" : "text-muted-foreground/50"}`}
              />
            ))}
            <span className="sr-only">{rating.stars} de 5</span>
          </p>
        )}

        <div className="mt-6 space-y-3">
          {order.delivered ? (
            <button
              type="button"
              onClick={() => add(order.lines, () => void navigate({ to: "/sacola" }))}
              className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
            >
              Repetir pedido
            </button>
          ) : (
            <Link
              to="/pedido/$numero"
              params={params}
              className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
            >
              Acompanhar pedido
            </Link>
          )}
          {order.delivered && !rating && (
            <Link to="/pedido/$numero/avaliar" params={params} className={softButton}>
              Avaliar pedido
            </Link>
          )}
          <Link to="/pedido/$numero/problema" params={params} className={quietButton}>
            Tive um problema
          </Link>
        </div>
      </main>
    </div>
  );
}
