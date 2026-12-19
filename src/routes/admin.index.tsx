import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Clock } from "lucide-react";

import { AdminGate, AdminNav } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ownerSummary } from "@/lib/admin";
import { formatBRL } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { ZUPT_PERCENT } from "@/lib/sales";

export const Route = createFileRoute("/admin/")({
  head: () => pageHead("Painel da Zupt | Zupt", "Lojas, pedidos e problemas da Zupt.", true),
  component: AdminHomePage,
});

/** Tela 40 — Início do dono (fonte da verdade, seção 8: "Dono da Zupt"). */
function AdminHomePage() {
  return (
    <AdminGate back="/admin">
      <AdminHome />
    </AdminGate>
  );
}

function AdminHome() {
  const { catalog, orders } = useApp();
  const summary = ownerSummary(catalog, orders);
  const rows: [string, string][] = [
    ["Vendido em itens", formatBRL(summary.itemsCents)],
    ["Pedidos entregues", String(summary.delivered)],
    ["Pedidos em andamento", String(summary.inProgress)],
    ["Lojas aprovadas", String(summary.approved)],
  ];

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title="Painel da Zupt" subtitle="Lojas, pedidos e problemas">
        <Link to="/" aria-label="Voltar às compras" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="space-y-4 px-5">
        <section aria-label="Resumo" className="rounded-3xl bg-tint-mint p-[18px]">
          <p className="text-[15px] text-muted-foreground">Comissão da Zupt ({ZUPT_PERCENT}%)</p>
          <p className="text-[34px] leading-tight font-extrabold">{formatBRL(summary.zuptCents)}</p>
          <dl className="mt-3 space-y-1.5 border-t border-border pt-3">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between text-base">
                <dt>{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Link
          to="/admin/lojas"
          search={{ filtro: "aguardando" }}
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-3xl border border-border p-[18px]"
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-tint-pink text-secondary-foreground">
            <Clock className="size-6" strokeWidth={2} />
          </span>
          <span className="min-w-0 leading-snug">
            <span className="block text-lg font-bold">Aguardando aprovação</span>
            <span className="block text-[15px] text-muted-foreground">
              {summary.waiting === 0
                ? "Nenhuma loja esperando"
                : summary.waiting === 1
                  ? "1 loja esperando"
                  : `${summary.waiting} lojas esperando`}
            </span>
          </span>
          <span className="flex items-center gap-2">
            {summary.waiting > 0 && (
              <span
                aria-hidden
                className="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
              >
                {summary.waiting}
              </span>
            )}
            <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
          </span>
        </Link>
      </main>

      <AdminNav active="inicio" />
    </div>
  );
}
