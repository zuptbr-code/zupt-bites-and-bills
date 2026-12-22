import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, MessageCircleWarning } from "lucide-react";
import { z } from "zod";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  EmptyList,
  FilterChips,
  PanelCard,
  ShowMore,
} from "@/components/Admin";
import { useListPage } from "@/components/useListPage";
import { useApp } from "@/components/AppProvider";
import { isAnswered, problemDate, problemDay, problemFilters, problemsIn } from "@/lib/admin";
import { getStore } from "@/lib/catalog";
import { fullDate } from "@/lib/finance";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/problemas")({
  // Starts at "Sem resposta" (tela 45).
  validateSearch: z.object({
    filtro: z.enum(["sem-resposta", "respondidos"]).optional().catch(undefined),
  }),
  head: () =>
    pageHead("Problemas | Painel da Zupt", "Os problemas relatados pelos clientes.", true),
  component: AdminProblemsPage,
});

/** Tela 45 — Problemas: what the customers reported, answered or not. */
function AdminProblemsPage() {
  return (
    <AdminGate back="/admin/problemas">
      <AdminProblems />
    </AdminGate>
  );
}

function AdminProblems() {
  const { filtro } = Route.useSearch();
  const filter = filtro ?? "sem-resposta";
  const { orders, catalog } = useApp();
  const navigate = useNavigate();
  const list = problemsIn(orders, filter);
  // Etapa 54: a long list shows a part at a time.
  const page = useListPage(list, filter);
  const now = clockNow();
  const storeName = (slug: string) => getStore(slug, catalog)?.name ?? "Loja";

  return (
    <AdminLayout active="problemas" title="Problemas">
      <PanelCard>
        <div className="-mx-5 lg:mx-0">
          <FilterChips
            options={problemFilters.map((one) => ({
              id: one.id,
              name: one.name,
              count: problemsIn(orders, one.id).length,
            }))}
            value={filter}
            onPick={(id) =>
              void navigate({
                to: "/admin/problemas",
                search: id === "sem-resposta" ? {} : { filtro: id },
                replace: true,
              })
            }
          />
        </div>

        {list.length === 0 ? (
          <EmptyList
            icon={<MessageCircleWarning className="size-8" strokeWidth={1.75} />}
            text="Nenhum problema aqui."
          />
        ) : (
          <div className="mt-2 lg:mt-4">
            <AdminTable
              label="Problemas"
              rows={page.rows}
              rowKey={(order) => order.number}
              open={(order) =>
                void navigate({
                  to: "/admin/pedidos/$numero",
                  params: { numero: order.number },
                  search: { de: "problemas" },
                })
              }
              columns={[
                {
                  name: "Pedido",
                  cell: (order) => (
                    <Link
                      to="/admin/pedidos/$numero"
                      params={{ numero: order.number }}
                      search={{ de: "problemas" }}
                      className="font-bold"
                    >
                      {order.number}
                    </Link>
                  ),
                },
                {
                  name: "Dia",
                  cell: (order) => (
                    <span className="whitespace-nowrap">{fullDate(problemDay(order, now))}</span>
                  ),
                },
                { name: "Loja", cell: (order) => storeName(order.storeSlug) },
                { name: "Cliente", cell: (order) => order.customer?.name ?? "Cliente" },
                {
                  name: "Motivo",
                  cell: (order) => (
                    <span className="inline-flex h-7 items-center rounded-full bg-tint-pink px-3 text-sm font-semibold whitespace-nowrap text-secondary-foreground">
                      {order.problem?.reason}
                    </span>
                  ),
                },
                {
                  name: "Situação",
                  cell: (order) =>
                    order.problem && isAnswered(order.problem) ? (
                      <span className="inline-flex h-7 items-center rounded-full bg-tint-mint px-3 text-sm font-semibold whitespace-nowrap text-brand">
                        Respondido
                      </span>
                    ) : (
                      <span className="inline-flex h-7 items-center rounded-full bg-tint-pink px-3 text-sm font-semibold whitespace-nowrap text-secondary-foreground">
                        Sem resposta
                      </span>
                    ),
                },
              ]}
            />

            <ul className="divide-y divide-border lg:hidden">
              {page.rows.map((order) => (
                <li key={order.number}>
                  <Link
                    to="/admin/pedidos/$numero"
                    params={{ numero: order.number }}
                    search={{ de: "problemas" }}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4"
                  >
                    <span className="min-w-0 leading-snug">
                      <span className="block truncate text-[17px] font-bold">
                        Pedido {order.number}
                        <span className="font-medium text-muted-foreground">
                          {" "}
                          · {problemDate(order)}
                        </span>
                      </span>
                      <span className="block truncate text-[15px] text-muted-foreground">
                        {storeName(order.storeSlug)}
                      </span>
                      <span className="mt-1.5 inline-flex h-7 items-center rounded-full bg-tint-pink px-3 text-sm font-semibold text-secondary-foreground">
                        {order.problem?.reason}
                      </span>
                    </span>
                    <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
                  </Link>
                </li>
              ))}
            </ul>
            <ShowMore page={page} />
          </div>
        )}
      </PanelCard>
    </AdminLayout>
  );
}
