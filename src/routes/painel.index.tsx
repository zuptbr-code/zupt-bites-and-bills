import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Plus, Store as StoreIcon, UserRound } from "lucide-react";

import { StatusChip } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { StoreFrame, StoreSignOutButton } from "@/components/Panel";
import { ScreenHeader } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { pageHead } from "@/lib/head";
import { storesOfAccount } from "@/lib/account";
import { newOrdersCount } from "@/lib/orders";
import { Picture } from "@/components/Picture";

export const Route = createFileRoute("/painel/")({
  head: () =>
    pageHead("Suas lojas | Zupz", "Escolha a loja para atender os pedidos no Zupz.", true),
  component: StoresPanelPage,
});

function StoresPanelPage() {
  const { ready, orders, storeSignedIn, storeProfile, catalog } = useApp();

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back="/painel" />;
  // Etapa 16: only the stores of the conta de loja.
  const stores = storesOfAccount(catalog, storeProfile.email);

  return (
    <StoreFrame className="pb-10">
      <ScreenHeader title="Suas lojas" subtitle="Painel da loja" />

      <main className="px-5">
        <Link
          to="/painel/conta"
          className="mb-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-background p-4"
        >
          <span className="flex size-11 items-center justify-center rounded-2xl bg-tint-mint text-brand">
            <UserRound className="size-[22px]" strokeWidth={2} />
          </span>
          <span className="min-w-0 leading-snug">
            <span className="block truncate text-[17px] font-bold">{storeProfile.name}</span>
            <span className="block truncate text-[15px] text-muted-foreground">Minha conta</span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
        </Link>
        {stores.length === 0 ? (
          <div className="flex flex-col items-center pt-8 pb-2 text-center">
            <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
              <StoreIcon className="size-8" strokeWidth={1.75} />
            </span>
            <h2 className="mt-5 text-[22px] font-bold">Você ainda não tem loja no Zupz.</h2>
          </div>
        ) : (
          <p className="text-base text-muted-foreground">
            Toque numa loja para ver e atender os pedidos dela.
          </p>
        )}
        <ul className="mt-2 divide-y divide-border">
          {stores.map((store) => {
            const count = newOrdersCount(orders, store.slug);
            return (
              <li key={store.slug}>
                <Link
                  to="/painel/$slug"
                  params={{ slug: store.slug }}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3.5"
                >
                  <Picture
                    src={store.photo}
                    alt={store.alt}
                    width={72}
                    height={72}
                    loading="lazy"
                    className="size-[72px] rounded-[20px] object-cover"
                  />
                  <span className="min-w-0 leading-snug">
                    <span className="block truncate text-lg font-bold">{store.name}</span>
                    <span className="block truncate text-[15px] text-muted-foreground">
                      {count === 0
                        ? "Nenhum pedido novo"
                        : count === 1
                          ? "1 pedido novo"
                          : `${count} pedidos novos`}
                      {!store.open && " · Fechada"}
                    </span>
                    {store.status !== "aprovada" && (
                      <span className="mt-1 block">
                        <StatusChip status={store.status} />
                      </span>
                    )}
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
              </li>
            );
          })}
        </ul>
        <Link
          to="/painel/nova"
          className="mt-4 flex h-[58px] w-full items-center justify-center gap-2 rounded-full border-2 border-dashed border-border text-[17px] font-bold text-secondary-foreground"
        >
          <Plus className="size-5" strokeWidth={2.5} />
          Cadastrar loja
        </Link>
        {/* Pedido do dono (28/12/2026): Sair também aqui, no celular. Do tablet para cima, o menu
            do lado já tem Sair embaixo. */}
        <StoreSignOutButton className="mt-6 md:hidden" />
      </main>
    </StoreFrame>
  );
}
