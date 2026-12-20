import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { CourierAlerts, CourierFrame, CourierLoading, CourierSignIn } from "@/components/Courier";
import { TextField } from "@/components/Field";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { visibleStores } from "@/lib/catalog";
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
 */
function FindStorePage() {
  const { ready, courierApp, courierAccount, catalog, requestStore, notify } = useApp();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back="/entregador/lojas/procurar" />;
  const stores = visibleStores(catalog).filter((store) =>
    plain(store.name).includes(plain(term.trim())),
  );

  return (
    <CourierFrame active="lojas">
      <ScreenHeader title="Procurar loja">
        <Link to="/entregador/lojas" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <CourierAlerts />
      <main className="px-5 pt-1">
        <TextField
          label="Buscar"
          icon={Search}
          type="search"
          autoComplete="off"
          placeholder="Nome da loja"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
        />
        {stores.length === 0 ? (
          <p className="mt-8 text-center text-[17px] text-muted-foreground">
            Nenhuma loja com esse nome.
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
      </main>
    </CourierFrame>
  );
}
