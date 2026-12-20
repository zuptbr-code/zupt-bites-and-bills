import { Link, createFileRoute } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import {
  CourierAlerts,
  CourierEmpty,
  CourierFrame,
  CourierLoading,
  CourierSignIn,
  courierMainButton,
} from "@/components/Courier";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { formatBRL } from "@/lib/cart";
import { getStore } from "@/lib/catalog";
import {
  TAKEN_BY_OTHER,
  canPickUp,
  earnCents,
  samePhone,
  seesDelivery,
  wasCalled,
} from "@/lib/courier";
import { pageHead } from "@/lib/head";
import { statusName } from "@/lib/orders";

export const Route = createFileRoute("/entregador/entrega/$numero")({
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

/**
 * Tela 59 — Entrega (Etapa 27): the top, Você ganha and Peguei o pedido. The store, the
 * customer, Cobrar na entrega, Cheguei and Confirmar entrega come in Etapa 28.
 */
function DeliveryPage() {
  const { numero } = Route.useLoaderData();
  const { ready, orders, courierApp, courierAccount, catalog, pickUpOrder } = useApp();
  const [taken, setTaken] = useState<string | null>(null);
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back={`/entregador/entrega/${numero}`} />;
  const order = orders.find((one) => one.number === numero);

  const back = (
    <ScreenHeader title={`Pedido ${numero}`}>
      <Link to="/entregador" aria-label="Voltar" className={backButtonClass}>
        <BackIcon />
      </Link>
    </ScreenHeader>
  );

  if (!order || !seesDelivery(courierApp, catalog, order, courierAccount)) {
    // He was called, but another courier took it first.
    const takenByOther =
      order !== undefined &&
      order.courier !== null &&
      !samePhone(order.courier.phone, courierAccount.phone) &&
      wasCalled(order, courierAccount);
    return (
      <CourierFrame active="entregas">
        {back}
        <CourierEmpty
          icon={Package}
          text={takenByOther ? TAKEN_BY_OTHER : "Entrega não encontrada"}
        >
          <Link to="/entregador" className={`mt-7 ${courierMainButton}`}>
            Voltar para Entregas
          </Link>
        </CourierEmpty>
      </CourierFrame>
    );
  }

  const store = getStore(order.storeSlug);
  const earn = earnCents(order);
  const canPick = canPickUp(courierApp, catalog, order, courierAccount);

  return (
    <CourierFrame active="entregas">
      <ScreenHeader title={`Pedido ${numero}`} subtitle={store?.name ?? "Loja"}>
        <Link to="/entregador" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <CourierAlerts />
      <main className="px-5">
        <p className="flex h-9 w-fit items-center rounded-full bg-tint-mint px-3.5 text-sm font-semibold text-brand">
          {statusName[order.status]}
        </p>
        {earn !== null && (
          <section className="mt-4 rounded-3xl bg-background p-[18px]">
            <h2 className="text-[17px] font-bold">Você ganha</h2>
            <p className="mt-0.5 text-[21px] font-bold">{formatBRL(earn)}</p>
          </section>
        )}
        {taken && (
          <p role="alert" className="mt-4 rounded-3xl bg-tint-pink p-4 text-base font-semibold">
            {taken}
          </p>
        )}
        {canPick && (
          <button
            type="button"
            onClick={() => {
              const result = pickUpOrder(order.number);
              setTaken(typeof result === "string" ? result : null);
            }}
            className={`mt-5 ${courierMainButton}`}
          >
            Peguei o pedido
          </button>
        )}
      </main>
    </CourierFrame>
  );
}
