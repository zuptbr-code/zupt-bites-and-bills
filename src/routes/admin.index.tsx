import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  CalendarClock,
  ChevronRight,
  ClipboardList,
  Clock,
  DatabaseBackup,
  HandCoins,
  MessageCircleWarning,
} from "lucide-react";
import type { ReactNode } from "react";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  OrderCards,
  OrderStatusChip,
  PanelCard,
  SalesChart,
  StatCard,
} from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { OwnerCodes } from "@/components/OwnerCodes";
import { Picture } from "@/components/Picture";
import { useLastBackup } from "@/components/useLastBackup";
import { ownerSummary, unansweredCount } from "@/lib/admin";
import { formatBRL } from "@/lib/cart";
import { backupLate, backupLateText } from "@/lib/copia";
import { getStore } from "@/lib/catalog";
import {
  dailySales,
  filterOf,
  informedClosings,
  orderDateTime,
  ordersInPeriod,
  salesTotals,
  topStores,
  type ClosingFilterId,
} from "@/lib/finance";
import { pageHead } from "@/lib/head";
import { byNewest } from "@/lib/orders";

export const Route = createFileRoute("/admin/")({
  head: () =>
    pageHead("Visão geral | Painel da Zupz", "Vendas, lojas, pedidos e problemas da Zupz.", true),
  component: AdminHomePage,
});

/** Tela 40 — Visão geral (antes Início do dono; Etapa 18, seção 14.7). */
function AdminHomePage() {
  return (
    <AdminGate back="/admin">
      <AdminHome />
    </AdminGate>
  );
}

const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

function AdminHome() {
  const { catalog, orders, closings } = useApp();
  const navigate = useNavigate();
  const now = clockNow();
  const summary = ownerSummary(catalog, orders);
  const unanswered = unansweredCount(orders);
  const todayOrders = ordersInPeriod(orders, "hoje", now);
  const today = salesTotals(todayOrders);
  const month = salesTotals(ordersInPeriod(orders, "este-mes", now));
  const latest = byNewest(orders).slice(0, 8);
  const top = topStores(orders, catalog, now);
  const storeName = (slug: string) => getStore(slug, catalog)?.name ?? "Loja";
  // Etapa 20: overdue commissions and the payments the stores told about.
  const overdue = closings.filter((closing) => closing.status === "vencida").length;
  const informed = informedClosings(closings);
  // The payments told about open in their situation's filter (all of them in one), or Todas.
  const informedFilters = new Set(informed.map((closing) => filterOf(closing.status)));
  const informedFilter: ClosingFilterId =
    informedFilters.size === 1 ? [...informedFilters][0]! : "todas";

  // Etapa 78 (plano do fechamento final): the day of the last cópia, on this computer.
  const backup = useLastBackup();
  const attention = [
    summary.waiting > 0 && (
      <AttentionCard
        key="lojas"
        to="/admin/lojas"
        search={{ filtro: "aguardando" }}
        icon={<Clock className="size-6" strokeWidth={2} />}
        title="Lojas aguardando aprovação"
        count={summary.waiting}
        text={count(summary.waiting, "loja esperando", "lojas esperando")}
      />
    ),
    unanswered > 0 && (
      <AttentionCard
        key="problemas"
        to="/admin/problemas"
        icon={<MessageCircleWarning className="size-6" strokeWidth={2} />}
        title="Problemas sem resposta"
        count={unanswered}
        text={count(unanswered, "problema esperando", "problemas esperando")}
      />
    ),
    summary.inProgress > 0 && (
      <AttentionCard
        key="pedidos"
        to="/admin/pedidos"
        icon={<ClipboardList className="size-6" strokeWidth={2} />}
        title="Pedidos em andamento"
        count={summary.inProgress}
        text={count(summary.inProgress, "pedido em andamento", "pedidos em andamento")}
      />
    ),
    overdue > 0 && (
      <AttentionCard
        key="vencidas"
        to="/admin/financeiro/comissoes"
        search={{ filtro: "vencidas" }}
        icon={<CalendarClock className="size-6" strokeWidth={2} />}
        title="Comissões vencidas"
        count={overdue}
        text={count(overdue, "comissão esperando", "comissões esperando")}
      />
    ),
    informed.length > 0 && (
      <AttentionCard
        key="informados"
        to="/admin/financeiro/comissoes"
        {...(informedFilter !== "todas" ? { search: { filtro: informedFilter } } : {})}
        icon={<HandCoins className="size-6" strokeWidth={2} />}
        title="Pagamentos informados"
        count={informed.length}
        text={count(informed.length, "pagamento esperando", "pagamentos esperando")}
      />
    ),
    backup.read && backupLate(backup.last, now) && (
      <AttentionCard
        key="copia"
        to="/admin/configuracoes"
        icon={<DatabaseBackup className="size-6" strokeWidth={2} />}
        title="Cópia de segurança"
        text={backupLateText(backup.last)}
      />
    ),
  ].filter(Boolean);

  return (
    <AdminLayout active="visao-geral" title="Visão geral">
      <main className="space-y-6">
        <OwnerCodes />
        <PanelCard title="Hoje">
          <div className="grid gap-3 lg:grid-cols-3">
            <StatCard label="Pedidos feitos hoje" value={String(todayOrders.length)} />
            <StatCard label="Vendido hoje em itens" value={formatBRL(today.itemsCents)} />
            <StatCard label="Comissão de hoje" value={formatBRL(today.zuptCents)} />
          </div>
        </PanelCard>

        <PanelCard title="Este mês">
          <div className="grid gap-3 lg:grid-cols-4">
            <StatCard label="Comissão do mês" value={formatBRL(month.zuptCents)} strong />
            <StatCard label="Vendido em itens" value={formatBRL(month.itemsCents)} />
            <StatCard label="Pedidos entregues" value={String(month.delivered)} />
            <StatCard
              label="Ticket médio"
              value={month.ticketCents === null ? "—" : formatBRL(month.ticketCents)}
            />
          </div>
        </PanelCard>

        <PanelCard title="Precisa da sua atenção">
          {attention.length === 0 ? (
            <p className="text-base text-muted-foreground">Nada esperando por você agora.</p>
          ) : (
            <div className="grid gap-3 lg:grid-cols-3">{attention}</div>
          )}
        </PanelCard>

        <PanelCard title="Vendas dos últimos 30 dias">
          <SalesChart points={dailySales(orders, now)} />
        </PanelCard>

        <PanelCard
          title="Últimos pedidos"
          action={
            <Link to="/admin/pedidos" className="text-base font-semibold text-brand">
              Ver todos
            </Link>
          }
        >
          <AdminTable
            label="Últimos pedidos"
            rows={latest}
            rowKey={(order) => order.number}
            open={(order) =>
              void navigate({ to: "/admin/pedidos/$numero", params: { numero: order.number } })
            }
            columns={[
              {
                name: "Pedido",
                cell: (order) => (
                  <Link
                    to="/admin/pedidos/$numero"
                    params={{ numero: order.number }}
                    className="font-bold"
                  >
                    {order.number}
                  </Link>
                ),
              },
              { name: "Loja", cell: (order) => storeName(order.storeSlug) },
              { name: "Cliente", cell: (order) => order.customer?.name ?? "Cliente" },
              {
                name: "Dia e hora",
                cell: (order) => <span className="whitespace-nowrap">{orderDateTime(order)}</span>,
              },
              { name: "Total", end: true, cell: (order) => formatBRL(order.totalCents) },
              { name: "Etapa", cell: (order) => <OrderStatusChip status={order.status} /> },
            ]}
          />
          <OrderCards orders={latest} />
        </PanelCard>

        <PanelCard title="Lojas que mais venderam no mês">
          {top.length === 0 ? (
            <p className="text-base text-muted-foreground">Nenhum pedido entregue neste mês.</p>
          ) : (
            <>
              <AdminTable
                label="Lojas que mais venderam no mês"
                rows={top}
                rowKey={(one) => one.store.slug}
                open={(one) =>
                  void navigate({ to: "/admin/lojas/$loja", params: { loja: one.store.slug } })
                }
                columns={[
                  {
                    name: "Loja",
                    cell: (one) => (
                      <Link
                        to="/admin/lojas/$loja"
                        params={{ loja: one.store.slug }}
                        className="font-bold"
                      >
                        {one.store.name}
                      </Link>
                    ),
                  },
                  { name: "Pedidos entregues", end: true, cell: (one) => String(one.delivered) },
                  { name: "Vendido em itens", end: true, cell: (one) => formatBRL(one.itemsCents) },
                ]}
              />
              <ul className="divide-y divide-border lg:hidden">
                {top.map((one) => (
                  <li key={one.store.slug}>
                    <Link
                      to="/admin/lojas/$loja"
                      params={{ loja: one.store.slug }}
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3"
                    >
                      <Picture
                        src={one.store.photo}
                        alt={one.store.alt}
                        width={56}
                        height={56}
                        loading="lazy"
                        className="size-14 rounded-2xl object-cover"
                      />
                      <span className="min-w-0 leading-snug">
                        <span className="block truncate text-[17px] font-bold">
                          {one.store.name}
                        </span>
                        <span className="block truncate text-[15px] text-muted-foreground">
                          {count(one.delivered, "pedido entregue", "pedidos entregues")} ·{" "}
                          {formatBRL(one.itemsCents)}
                        </span>
                      </span>
                      <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </PanelCard>
      </main>
    </AdminLayout>
  );
}

/** A card of "Precisa da sua atenção" that opens the right screen, with the number. */
function AttentionCard({
  to,
  search,
  icon,
  title,
  count,
  text,
}: {
  to:
    | "/admin/lojas"
    | "/admin/problemas"
    | "/admin/pedidos"
    | "/admin/financeiro/comissoes"
    | "/admin/configuracoes";
  search?: { filtro: "aguardando" } | { filtro: ClosingFilterId };
  icon: ReactNode;
  title: string;
  /** Etapa 78: the card of the cópia has no number. */
  count?: number;
  text: string;
}) {
  return (
    <Link
      to={to}
      {...(search ? { search } : {})}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-3xl border border-border bg-card p-[18px]"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-tint-pink text-secondary-foreground">
        {icon}
      </span>
      <span className="min-w-0 leading-snug">
        <span className="block text-lg font-bold">{title}</span>
        <span className="block text-[15px] text-muted-foreground">{text}</span>
      </span>
      <span className="flex items-center gap-2">
        {count !== undefined && (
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
