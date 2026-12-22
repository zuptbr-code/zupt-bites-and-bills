import { clockNow } from "@/lib/clock";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Phone, Store as StoreIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { CallDialog } from "@/components/Chat";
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
import { dayName, deliveryValue, payWayName, paymentsOf, unpaidOf } from "@/lib/courier";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/entregador/ganhos_/$loja")({
  head: () =>
    pageHead(
      "Ganhos da loja | App do entregador",
      "O que a loja ainda vai pagar e os pagamentos recebidos.",
      true,
    ),
  component: StoreEarningsPage,
});

const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

/** Tela 61 — Ganhos da loja (Etapa 29): A receber, Pagamentos and Ligar para a loja. */
function StoreEarningsPage() {
  const { loja } = Route.useParams();
  const { ready, courierAccount, courierApp, orders, catalog } = useApp();
  const [calling, setCalling] = useState(false);
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back={`/entregador/ganhos/${loja}`} />;

  const store = getStore(loja, catalog);
  const back = (
    <Link to="/entregador/ganhos" aria-label="Voltar" className={backButtonClass}>
      <BackIcon />
    </Link>
  );
  if (!store) {
    return (
      <CourierFrame active="ganhos">
        <ScreenHeader title="Ganhos da loja">{back}</ScreenHeader>
        <CourierEmpty icon={StoreIcon} text="Loja não encontrada.">
          <Link to="/entregador/ganhos" className={`mt-6 ${courierMainButton}`}>
            Voltar para Ganhos
          </Link>
        </CourierEmpty>
      </CourierFrame>
    );
  }

  const now = clockNow();
  const unpaid = unpaidOf(orders, courierApp.payments, loja, courierAccount.phone);
  const unpaidTotal = unpaid.reduce((sum, order) => sum + deliveryValue(order, catalog), 0);
  const payments = paymentsOf(courierApp.payments, loja, courierAccount.phone);

  return (
    <CourierFrame active="ganhos">
      <ScreenHeader title={store.name} subtitle="Ganhos da loja">
        {back}
      </ScreenHeader>
      <CourierAlerts />
      <main className="space-y-7 px-5 pt-1">
        <Section title="A receber">
          <p className="text-[28px] leading-tight font-extrabold">{formatBRL(unpaidTotal)}</p>
          {unpaid.length > 0 && (
            <ul className="mt-2 divide-y divide-border">
              {unpaid.map((order) => (
                <li
                  key={order.number}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                >
                  <span className="min-w-0 leading-snug">
                    <span className="block text-[17px] font-bold">Pedido {order.number}</span>
                    <span className="block text-[15px] text-muted-foreground">
                      {dayName(order.day, now)}
                    </span>
                  </span>
                  <span className="text-base font-bold">
                    {formatBRL(deliveryValue(order, catalog))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {payments.length > 0 && (
          <Section title="Pagamentos">
            <ul className="divide-y divide-border">
              {payments.map((payment) => (
                <li
                  key={payment.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                >
                  <span className="min-w-0 leading-snug">
                    <span className="block text-[17px] font-bold">{dayName(payment.day, now)}</span>
                    <span className="block text-[15px] text-muted-foreground">
                      {payWayName[payment.way]} ·{" "}
                      {count(payment.orders.length, "entrega", "entregas")}
                    </span>
                  </span>
                  <span className="text-base font-bold">{formatBRL(payment.cents)}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {store.phone && (
          <>
            <button
              type="button"
              onClick={() => setCalling(true)}
              className="flex h-[58px] w-full items-center justify-center gap-2 rounded-full bg-secondary text-[17px] font-bold text-secondary-foreground"
            >
              <Phone className="size-5" strokeWidth={2.25} />
              Ligar para a loja
            </button>
            <CallDialog
              open={calling}
              onOpenChange={setCalling}
              title="Ligar para a loja"
              name={store.name}
              phone={store.phone}
            />
          </>
        )}
      </main>
    </CourierFrame>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="rounded-3xl bg-background p-4">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
