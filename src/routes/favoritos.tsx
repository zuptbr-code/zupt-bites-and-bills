import { Link, createFileRoute } from "@tanstack/react-router";
import { Heart } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { CityBlock } from "@/components/ClientCity";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { StoreRow } from "@/components/StoreRow";
import { useCityBlocks, useCityStores } from "@/components/useCityStores";
import { pageHead } from "@/lib/head";
import { type Store } from "@/lib/sample-data";
import { getStore, storeShows } from "@/lib/catalog";

export const Route = createFileRoute("/favoritos")({
  head: () => pageHead("Lojas favoritas | Zupz", "As lojas que você guardou com o coração.", true),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { ready, favorites, toggleFavorite, catalog } = useApp();
  // Etapa 112 (docs/plano-cidades.md): only the stores of the customer's city; the others stay
  // saved and come back with the city.
  const cityStores = useCityStores();
  const cityBlocks = useCityBlocks();
  const list = favorites
    .map((slug) => getStore(slug, catalog))
    // Only the stores the customer can see; the heart comes back with the store (seção 8).
    .filter(
      (store): store is Store =>
        store !== undefined && storeShows(store, catalog) && cityStores.shows(store),
    );

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <ScreenHeader title="Lojas favoritas">
        <Link to="/perfil" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      {cityBlocks && (
        <div className="px-5">
          <CityBlock />
        </div>
      )}

      {ready && !cityBlocks && list.length === 0 && (
        <div className="flex flex-col items-center px-8 pt-16 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-pink text-secondary-foreground">
            <Heart className="size-8" strokeWidth={1.75} />
          </span>
          <p className="mt-5 text-[17px] leading-snug text-muted-foreground">
            Toque no coração de uma loja para guardar aqui.
          </p>
          <Link
            to="/buscar"
            search={{ todas: "sim" }}
            className="mt-7 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
          >
            Ver lojas
          </Link>
        </div>
      )}

      {!cityBlocks && list.length > 0 && (
        <ul className="divide-y divide-border px-5">
          {list.map((store) => (
            <li key={store.slug} className="relative">
              <StoreRow store={store} />
              {/* On the photo corner, so the row keeps the same width as everywhere else. */}
              <button
                type="button"
                aria-label={`Tirar ${store.name} dos favoritos`}
                onClick={() => toggleFavorite(store.slug)}
                className="absolute top-[20px] left-[48px] flex size-9 items-center justify-center rounded-full bg-card text-primary"
              >
                <Heart className="size-[18px] fill-primary" strokeWidth={2.25} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
