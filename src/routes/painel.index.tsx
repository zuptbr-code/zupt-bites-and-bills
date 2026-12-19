import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { pageHead } from "@/lib/head";
import { newOrdersCount } from "@/lib/orders";
import { stores } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/")({
  head: () =>
    pageHead("Suas lojas | Zupt", "Escolha a loja para atender os pedidos no Zupt.", true),
  component: StoresPanelPage,
});

function StoresPanelPage() {
  const { ready, orders, signedIn } = useApp();

  if (ready && !signedIn) return <PanelSignIn back="/painel" />;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <ScreenHeader title="Suas lojas" subtitle="Painel da loja">
        <Link to="/" aria-label="Voltar às compras" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5">
        <p className="text-base text-muted-foreground">
          Toque numa loja para ver e atender os pedidos dela.
        </p>
        <ul className="mt-2 divide-y divide-border">
          {stores.map((store) => {
            const count = ready ? newOrdersCount(orders, store.slug) : 0;
            return (
              <li key={store.slug}>
                <Link
                  to="/painel/$slug"
                  params={{ slug: store.slug }}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-3.5"
                >
                  <img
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
                    </span>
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
      </main>
    </div>
  );
}
