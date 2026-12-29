// Polimento 65: Bloqueados (seção 12, item 65): the customers the Zupt blocked at every store.
import { createFileRoute } from "@tanstack/react-router";

import { AdminGate, AdminLayout, PanelCard } from "@/components/Admin";
import { BlocksList } from "@/components/BlocksList";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/bloqueados")({
  head: () =>
    pageHead(
      "Bloqueados | Painel da Zupz",
      "Os clientes que a Zupz bloqueou em todas as lojas, com o motivo e o Desbloquear.",
      true,
    ),
  component: AdminBlockedPage,
});

/** Tela 70 — Bloqueados (Polimento 65): blocked at every store, with Desbloquear. */
function AdminBlockedPage() {
  return (
    <AdminGate back="/admin/bloqueados">
      <AdminLayout active="bloqueados" title="Bloqueados">
        <PanelCard>
          <p className="text-[15px] text-muted-foreground">
            Quem está aqui não consegue pedir em nenhuma loja do Zupz. Para bloquear, abra um pedido
            do cliente em Pedidos e toque em Bloquear em todas as lojas.
          </p>
          <BlocksList scope="zupt" />
        </PanelCard>
      </AdminLayout>
    </AdminGate>
  );
}
