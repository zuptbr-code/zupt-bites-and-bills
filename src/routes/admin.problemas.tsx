import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, MessageCircleWarning } from "lucide-react";
import { z } from "zod";

import { AdminGate, AdminNav, EmptyList, FilterChips } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { problemDate, problemFilters, problemsIn } from "@/lib/admin";
import { getStore } from "@/lib/catalog";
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

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title="Problemas" subtitle="Painel da Zupt">
        <Link to="/" aria-label="Voltar às compras" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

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

      <main className="px-5">
        {list.length === 0 ? (
          <EmptyList
            icon={<MessageCircleWarning className="size-8" strokeWidth={1.75} />}
            text="Nenhum problema aqui."
          />
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {list.map((order) => (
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
                      {getStore(order.storeSlug, catalog)?.name ?? "Loja"}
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
        )}
      </main>

      <AdminNav active="problemas" />
    </div>
  );
}
