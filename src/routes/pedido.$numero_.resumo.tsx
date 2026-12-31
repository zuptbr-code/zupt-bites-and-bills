import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";

import { useApp } from "@/components/AppProvider";
import { StarsShown } from "@/components/Rating";
import { ZuptAnswer } from "@/components/ZuptAnswer";
import { SplitSummary } from "@/components/SplitSummary";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useCityStores } from "@/components/useCityStores";
import { useMyOrder } from "@/components/useOrder";
import { formatBRL, formatFee } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import {
  isActive,
  repeatEntries,
  statusName,
  statusNameOf,
  lineAmount,
  lineKgText,
} from "@/lib/orders";
import { ratingOf } from "@/lib/ratings";
import { getItem, getStore } from "@/lib/catalog";
import { Picture } from "@/components/Picture";

export const Route = createFileRoute("/pedido/$numero_/resumo")({
  loader: ({ params }) => ({ numero: params.numero }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `Resumo do pedido ${loaderData.numero} | Zupz` : "Resumo do pedido | Zupz",
      "Os itens e o total do seu pedido no Zupz.",
      true,
    ),
  component: OrderSummaryPage,
  errorComponent: ScreenError,
});

const softButton =
  "flex h-[52px] w-full items-center justify-center rounded-full bg-secondary text-[17px] font-bold text-secondary-foreground";
const quietButton =
  "flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold";

function OrderSummaryPage() {
  const { numero } = Route.useLoaderData();
  const { ready, add } = useApp();
  const navigate = useNavigate();
  const order = useMyOrder(numero);
  // Etapa 112 (docs/plano-cidades.md): "Repetir pedido" only for a store of the customer's city.
  const cityStores = useCityStores();
  if (!ready) return null;
  if (!order) {
    return (
      <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
    );
  }

  const store = getStore(order.storeSlug);
  const rating = order.rating;
  const courierRating = ratingOf(order, "cliente-entregador");
  const active = isActive(order);
  const delivered = order.status === "entregue";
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
          {active
            ? `${order.date}, em andamento`
            : `${order.date}, ${statusNameOf(order).toLowerCase()}`}
        </p>

        <ul className="mt-3 divide-y divide-border border-b border-border">
          {order.lines.map((line, index) => {
            const item = getItem(line.itemId);
            if (!item) return null;
            return (
              <li
                key={`${line.itemId}-${index}`}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
              >
                <Picture
                  src={item.photo}
                  alt={item.alt}
                  width={62}
                  height={62}
                  loading="lazy"
                  className="size-[62px] rounded-[14px] object-cover"
                />
                <div className="min-w-0 leading-snug">
                  <h2 className="truncate text-[17px] font-bold">
                    {lineAmount(line)} {item.name}
                  </h2>
                  {line.options && (
                    <p className="line-clamp-2 text-sm break-words text-muted-foreground">
                      {line.options}
                    </p>
                  )}
                  {lineKgText(line) && (
                    <p className="text-sm text-muted-foreground">{lineKgText(line)}</p>
                  )}
                  {line.note && (
                    <p className="line-clamp-2 text-sm break-words text-muted-foreground">
                      Obs.: {line.note}
                    </p>
                  )}
                </div>
                <p className="text-base font-bold">
                  {formatBRL((line.unitCents ?? item.priceCents) * line.qty)}
                </p>
              </li>
            );
          })}
        </ul>

        <dl className="mt-4 space-y-1.5">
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

        {order.split && (
          <SplitSummary
            split={order.split}
            footer={{ label: "Pago na entrega", cents: order.totalCents }}
          />
        )}

        {rating && (
          <section className="mt-5 space-y-2 rounded-3xl bg-background p-[18px] text-base font-semibold">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>Sua nota para {store?.name ?? "a loja"}</span>
              <StarsShown stars={rating.stars} />
            </p>
            {courierRating && order.courier && (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>Sua nota para {order.courier.name}</span>
                <StarsShown stars={courierRating.stars} />
              </p>
            )}
          </section>
        )}

        <ZuptAnswer problem={order.problem} />

        <div className="mt-6 space-y-3">
          {!active ? (
            cityStores.repeats(order.storeSlug) && (
              <button
                type="button"
                onClick={() => add(repeatEntries(order), () => void navigate({ to: "/sacola" }))}
                className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
              >
                Repetir pedido
              </button>
            )
          ) : (
            <Link
              to="/pedido/$numero"
              params={params}
              className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
            >
              Acompanhar pedido
            </Link>
          )}
          {delivered && !rating && (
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
