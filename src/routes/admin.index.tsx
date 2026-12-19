import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Clock, LogOut, MessageCircleWarning } from "lucide-react";
import type { ReactNode } from "react";

import { AdminGate, AdminNav } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { ScreenHeader } from "@/components/ScreenHeader";
import { ownerSummary, unansweredCount } from "@/lib/admin";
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
  const { catalog, orders, ownerSignOut } = useApp();
  const navigate = useNavigate();
  const summary = ownerSummary(catalog, orders);
  const unanswered = unansweredCount(orders);
  const rows: [string, string][] = [
    ["Vendido em itens", formatBRL(summary.itemsCents)],
    ["Pedidos entregues", String(summary.delivered)],
    ["Pedidos em andamento", String(summary.inProgress)],
    ["Lojas aprovadas", String(summary.approved)],
  ];

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title="Painel da Zupt" subtitle="Lojas, pedidos e problemas" />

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

        <HomeCard
          to="/admin/lojas"
          search={{ filtro: "aguardando" }}
          icon={<Clock className="size-6" strokeWidth={2} />}
          title="Aguardando aprovação"
          count={summary.waiting}
          text={
            summary.waiting === 0
              ? "Nenhuma loja esperando"
              : summary.waiting === 1
                ? "1 loja esperando"
                : `${summary.waiting} lojas esperando`
          }
        />
        <HomeCard
          to="/admin/problemas"
          icon={<MessageCircleWarning className="size-6" strokeWidth={2} />}
          title="Problemas sem resposta"
          count={unanswered}
          text={
            unanswered === 0
              ? "Nenhum problema esperando"
              : unanswered === 1
                ? "1 problema esperando"
                : `${unanswered} problemas esperando`
          }
        />

        {/* Etapa 16: sai só do Painel da Zupt; na Etapa 18 vai para o pé do menu. */}
        <button
          type="button"
          onClick={() => {
            // Leave first, so the screen does not ask to sign in again on the way out.
            void navigate({ to: "/admin/entrar" }).then(ownerSignOut);
          }}
          className="mt-1 flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground"
        >
          <LogOut className="size-5" strokeWidth={2} />
          Sair do Painel da Zupt
        </button>
      </main>

      <AdminNav active="inicio" />
    </div>
  );
}

/** A card of the Início do dono that opens the list of what is waiting. */
function HomeCard({
  to,
  search,
  icon,
  title,
  count,
  text,
}: {
  to: "/admin/lojas" | "/admin/problemas";
  search?: { filtro: "aguardando" };
  icon: ReactNode;
  title: string;
  count: number;
  text: string;
}) {
  return (
    <Link
      to={to}
      {...(search ? { search } : {})}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-3xl border border-border p-[18px]"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-tint-pink text-secondary-foreground">
        {icon}
      </span>
      <span className="min-w-0 leading-snug">
        <span className="block text-lg font-bold">{title}</span>
        <span className="block text-[15px] text-muted-foreground">{text}</span>
      </span>
      <span className="flex items-center gap-2">
        {count > 0 && (
          <span
            aria-hidden
            className="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
          >
            {count}
          </span>
        )}
        <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
      </span>
    </Link>
  );
}
