import { Link, createFileRoute } from "@tanstack/react-router";
import { Store as StoreIcon } from "lucide-react";

import { AdminGate, AdminLayout, PanelCard } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { BackIcon, backButtonClass } from "@/components/ScreenHeader";
import { StorePosterScreen } from "@/components/StorePoster";
import { getStore, storeLink } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

// Etapa 75 do plano do fechamento final: o mesmo cartaz da loja, no Painel da Zupt, para o dono
// imprimir para a loja.

export const Route = createFileRoute("/admin/lojas_/$loja_/cartaz")({
  head: () =>
    pageHead("Cartaz com QR code | Painel da Zupz", "O cartaz da loja com o QR code.", true),
  component: AdminPosterPage,
});

function AdminPosterPage() {
  const { loja } = Route.useParams();
  return (
    <AdminGate back={`/admin/lojas/${loja}/cartaz`}>
      <StorePoster slug={loja} />
    </AdminGate>
  );
}

function StorePoster({ slug }: { slug: string }) {
  const { catalog } = useApp();
  const store = getStore(slug, catalog);
  const back = (
    <Link
      to={store ? "/admin/lojas/$loja" : "/admin/lojas"}
      params={{ loja: slug }}
      aria-label="Voltar"
      className={backButtonClass}
    >
      <BackIcon />
    </Link>
  );
  if (!store) {
    return (
      <AdminLayout active="lojas" title="Loja não encontrada" back={back}>
        <div className="flex flex-col items-center px-8 pt-14 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
            <StoreIcon className="size-8" strokeWidth={1.75} />
          </span>
          <h2 className="mt-5 text-[22px] font-bold">Esta loja não está no Zupz.</h2>
        </div>
      </AdminLayout>
    );
  }
  return (
    <AdminLayout active="lojas" title="Cartaz com QR code" back={back}>
      <main>
        <PanelCard title={store.name}>
          <StorePosterScreen store={store} link={storeLink(window.location.origin, store.slug)} />
        </PanelCard>
      </main>
    </AdminLayout>
  );
}
