import { Link, createFileRoute } from "@tanstack/react-router";
import { Plus, UtensilsCrossed } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { OnOff, PanelNav, StatusBanner, StoreNotFound } from "@/components/Panel";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { formatBRL } from "@/lib/cart";
import { getStore, itemsOfStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/painel/$slug_/itens")({
  head: () =>
    pageHead("Itens da loja | Zupt", "Crie, edite, pause e apague os itens da loja.", true),
  component: StoreItemsPage,
});

const newItemClass =
  "flex h-[58px] w-full items-center justify-center gap-2 rounded-full bg-primary text-[17px] font-bold text-primary-foreground";

function StoreItemsPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, catalog, setItemAvailable, panelStore } = useApp();
  const store = panelStore(slug);
  const items = itemsOfStore(slug, catalog);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/itens`} />;
  if (!store) return <StoreNotFound />;

  const sections = [
    ...store.sections,
    ...items.map((item) => item.section).filter((name) => !store.sections.includes(name)),
  ].filter((name, index, all) => all.indexOf(name) === index);

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title={store.name} subtitle="Itens da loja">
        <Link to="/painel" aria-label="Trocar de loja" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5">
        <StatusBanner store={store} />
        {items.length === 0 ? (
          <div className="flex flex-col items-center pt-12 text-center">
            <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
              <UtensilsCrossed className="size-8" strokeWidth={1.75} />
            </span>
            <h2 className="mt-5 text-[22px] font-bold">Adicione o primeiro item</h2>
            <p className="mt-1.5 text-base text-muted-foreground">
              A loja aparece para os clientes assim que tiver um item.
            </p>
            <Link
              to="/painel/$slug/itens/$item"
              params={{ slug, item: "novo" }}
              className={`mt-7 ${newItemClass}`}
            >
              <Plus className="size-5" strokeWidth={2.5} />
              Novo item
            </Link>
          </div>
        ) : (
          <>
            <Link
              to="/painel/$slug/itens/$item"
              params={{ slug, item: "novo" }}
              className={newItemClass}
            >
              <Plus className="size-5" strokeWidth={2.5} />
              Novo item
            </Link>
            {sections.map((section) => {
              const list = items.filter((item) => item.section === section);
              if (list.length === 0) return null;
              return (
                <section key={section} aria-label={section} className="mt-6">
                  <h2 className="text-xl font-bold">{section}</h2>
                  <ul className="divide-y divide-border">
                    {list.map((item) => (
                      <li
                        key={item.id}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                      >
                        <Link
                          to="/painel/$slug/itens/$item"
                          params={{ slug, item: item.id }}
                          className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3"
                        >
                          <Picture
                            src={item.photo}
                            alt={item.alt}
                            width={56}
                            height={56}
                            loading="lazy"
                            className={`size-14 rounded-[16px] object-cover ${item.available ? "" : "opacity-50"}`}
                          />
                          <span className="min-w-0 leading-snug">
                            <span className="block truncate text-[17px] font-bold">
                              {item.name}
                            </span>
                            <span className="block text-[15px] text-muted-foreground">
                              {formatBRL(item.priceCents)}
                              {!item.available && (
                                <span className="font-semibold text-secondary-foreground">
                                  {" "}
                                  · Indisponível
                                </span>
                              )}
                            </span>
                          </span>
                        </Link>
                        <OnOff
                          on={item.available}
                          label={`${item.name} disponível`}
                          onChange={(on) => setItemAvailable(item.id, on)}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </main>

      <PanelNav slug={slug} active="itens" />
    </div>
  );
}
