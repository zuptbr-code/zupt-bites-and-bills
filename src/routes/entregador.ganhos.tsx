import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Banknote, ChevronRight, Wallet } from "lucide-react";
import { z } from "zod";

import { FilterChips, StatCard } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import {
  CourierAlerts,
  CourierEmpty,
  CourierFrame,
  CourierLoading,
  CourierSignIn,
} from "@/components/Courier";
import { ScreenHeader } from "@/components/ScreenHeader";
import { formatBRL } from "@/lib/cart";
import { cashFromCustomers, earningPeriods, earningsOf, type EarningPeriodId } from "@/lib/courier";
import { pageHead } from "@/lib/head";

const periodIds = earningPeriods.map((period) => period.id) as [
  EarningPeriodId,
  ...EarningPeriodId[],
];

export const Route = createFileRoute("/entregador/ganhos")({
  // Starts at Hoje (tela 60); the period stays in the address.
  validateSearch: z.object({ periodo: z.enum(periodIds).optional().catch(undefined) }),
  head: () =>
    pageHead(
      "Ganhos | App do entregador",
      "Quanto você ganhou, quanto recebeu e quanto as lojas ainda vão pagar.",
      true,
    ),
  component: EarningsPage,
});

const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

/** Tela 60 — Ganhos (Etapa 29): the period, the numbers, each store and the cash of today. */
function EarningsPage() {
  const { periodo } = Route.useSearch();
  const { ready, courierAccount, courierApp, orders, catalog } = useApp();
  const navigate = useNavigate();
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back="/entregador/ganhos" />;

  const period = periodo ?? "hoje";
  const now = clockNow();
  const numbers = earningsOf(
    orders,
    courierApp.payments,
    catalog,
    courierAccount.phone,
    period,
    now,
  );
  const cash = period === "hoje" ? cashFromCustomers(orders, courierAccount.phone, now) : 0;

  return (
    <CourierFrame active="ganhos">
      <ScreenHeader title="Ganhos" />
      <CourierAlerts />
      <main className="space-y-6 pt-1">
        <section aria-label="Período">
          <FilterChips
            label="Período"
            options={earningPeriods.map((one) => ({ id: one.id, name: one.name }))}
            value={period}
            onPick={(next) =>
              void navigate({
                to: "/entregador/ganhos",
                search: next === "hoje" ? {} : { periodo: next },
                replace: true,
              })
            }
          />
        </section>

        <section aria-label="Números" className="grid gap-3 px-5">
          <StatCard label="Ganhou" value={formatBRL(numbers.earnedCents)} strong />
          <StatCard label="Entregas" value={String(numbers.deliveries)} />
          <StatCard label="Recebido" value={formatBRL(numbers.receivedCents)} />
          <StatCard label="A receber" value={formatBRL(numbers.toReceiveCents)} />
        </section>

        {cash > 0 && (
          <p className="mx-5 flex items-start gap-3 rounded-3xl bg-tint-cream p-4 text-base font-semibold">
            <Banknote className="mt-0.5 size-6 shrink-0 text-brand" strokeWidth={2} />
            Dinheiro recebido de clientes hoje: {formatBRL(cash)}. Esse dinheiro é da loja.
          </p>
        )}

        {numbers.deliveries === 0 && (
          <CourierEmpty icon={Wallet} text="Nenhuma entrega neste período." />
        )}

        {numbers.stores.length > 0 && (
          <section aria-labelledby="por-loja" className="px-5">
            <h2 id="por-loja" className="text-xl font-bold">
              Por loja
            </h2>
            <ul className="mt-3 space-y-3">
              {numbers.stores.map((one) => (
                <li key={one.slug}>
                  <Link
                    to="/entregador/ganhos/$loja"
                    params={{ loja: one.slug }}
                    className="flex items-center gap-3 rounded-3xl bg-background p-4"
                  >
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block truncate text-[17px] font-bold">{one.name}</span>
                      <span className="block text-[15px] text-muted-foreground">
                        {count(one.deliveries, "entrega", "entregas")} · ganhou{" "}
                        {formatBRL(one.earnedCents)}
                      </span>
                      <span className="block text-[15px] text-muted-foreground">
                        A receber {formatBRL(one.toReceiveCents)} · Recebido{" "}
                        {formatBRL(one.receivedCents)}
                      </span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </CourierFrame>
  );
}
