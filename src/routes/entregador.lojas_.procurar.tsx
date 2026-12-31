import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { CourierAlerts, CourierFrame, CourierLoading, CourierSignIn } from "@/components/Courier";
import { ChooseCourierCity, CourierCityDialog } from "@/components/CourierCity";
import { TextField } from "@/components/Field";
import { StoreRowsSkeleton } from "@/components/HomeSkeleton";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { useCourierCity, useStoreCities } from "@/components/useCities";
import { visibleStores } from "@/lib/catalog";
import { cityLabel, courierStores } from "@/lib/cidades";
import { INVITED_LABEL, requestLabel } from "@/lib/courier";
import { pageHead } from "@/lib/head";
import { plain } from "@/lib/search";

export const Route = createFileRoute("/entregador/lojas_/procurar")({
  head: () =>
    pageHead("Procurar loja | App do entregador", "Peça para entregar para uma loja.", true),
  component: FindStorePage,
});

/**
 * Tela 63 — Procurar loja (Etapa 26): the stores the customer sees, with Pedir para entregar.
 * Etapa 113: with the rule of the cities on, only the stores of the courier's city (chosen on his
 * phone; he chooses it here the first time).
 */
function FindStorePage() {
  const { ready, courierApp, courierAccount, catalog, requestStore, notify } = useApp();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [picking, setPicking] = useState(false);
  const shown = visibleStores(catalog);
  const cities = useStoreCities("entregador", shown);
  const { city } = useCourierCity();
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back="/entregador/lojas/procurar" />;
  // Null while the cities (or, for a store written by hand before Etapa 111, the list) load.
  const inCity =
    cities.rows === null
      ? null
      : (courierStores(shown, city, cities.rows, cities.list, cities.listFailed) ?? null);
  const stores = (inCity ?? []).filter((store) => plain(store.name).includes(plain(term.trim())));
  const asking = cities.on && !city;

  return (
    <CourierFrame active="lojas">
      <ScreenHeader title="Procurar loja">
        <Link to="/entregador/lojas" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <CourierAlerts />
      <main className="px-5 pt-1">
        {asking ? (
          <ChooseCourierCity onChoose={() => setPicking(true)} />
        ) : (
          <>
            {cities.on && city && (
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="min-w-0 text-[15px] text-muted-foreground">
                  Lojas de <span className="font-bold text-foreground">{cityLabel(city)}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setPicking(true)}
                  aria-label="Trocar a cidade"
                  className="h-11 shrink-0 rounded-full border border-border bg-card px-4 text-base font-bold"
                >
                  Trocar
                </button>
              </div>
            )}
            <TextField
              label="Buscar"
              icon={Search}
              type="search"
              autoComplete="off"
              placeholder="Nome da loja"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
            {inCity === null ? (
              <div role="status">
                <span className="sr-only">Carregando as lojas…</span>
                <StoreRowsSkeleton />
              </div>
            ) : stores.length === 0 ? (
              <p className="mt-8 text-center text-[17px] text-muted-foreground">
                {cities.on && city && !term.trim()
                  ? `Ainda não há lojas em ${cityLabel(city)}.`
                  : "Nenhuma loja com esse nome."}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {stores.map((store) => {
                  const label = requestLabel(courierApp, catalog, courierAccount, store.slug);
                  return (
                    <li
                      key={store.slug}
                      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2.5 py-3.5"
                    >
                      <Picture
                        src={store.photo}
                        alt={store.alt}
                        width={56}
                        height={56}
                        loading="lazy"
                        className="size-14 shrink-0 rounded-[16px] object-cover"
                      />
                      <div className="min-w-0 leading-snug">
                        <h2 className="truncate text-[17px] font-bold">{store.name}</h2>
                        {store.address && (
                          <p className="truncate text-[15px] text-muted-foreground">
                            {store.address.district}
                          </p>
                        )}
                      </div>
                      <div className="col-span-2">
                        {label === INVITED_LABEL ? (
                          // Etapa 37: the invite is answered in Lojas, under Convites.
                          <div className="space-y-2">
                            <p className="flex h-12 items-center justify-center rounded-full bg-tint-cream text-base font-bold text-brand">
                              {label}
                            </p>
                            <Link
                              to="/entregador/lojas"
                              className="flex h-12 w-full items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground"
                            >
                              Ver convite
                            </Link>
                          </div>
                        ) : label ? (
                          <p className="flex h-12 items-center justify-center rounded-full bg-tint-mint text-base font-bold text-brand">
                            {label}
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (!requestStore(store.slug)) return;
                              notify("Pedido enviado", "Aguarde a loja aprovar.");
                              void navigate({ to: "/entregador/lojas" });
                            }}
                            className="flex h-12 w-full items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground"
                          >
                            Pedir para entregar
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </main>
      {cities.on && (
        <CourierCityDialog open={picking} onOpenChange={setPicking} rows={cities.rows ?? []} />
      )}
    </CourierFrame>
  );
}
