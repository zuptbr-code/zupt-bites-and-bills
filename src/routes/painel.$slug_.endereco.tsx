import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { StoreNotFound } from "@/components/Panel";
import { PlaceFields } from "@/components/PlaceFields";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { checkPlace, getStore, storePlaceOf, type PlaceForm } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/endereco")({
  head: () => pageHead("Endereço e contato | Zupt", "O endereço e o celular da loja.", true),
  component: StorePlacePage,
});

function StorePlacePage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, catalog, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/endereco`} />;
  if (!store) return <StoreNotFound />;

  return <PlaceFormScreen key={slug} store={store} />;
}

function PlaceFormScreen({ store }: { store: Store }) {
  const { saveStorePlace } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<PlaceForm>(storePlaceOf(store));
  const [tried, setTried] = useState(false);
  const errors = tried ? checkPlace(form) : {};

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title="Endereço e contato" subtitle={store.name}>
        <Link
          to="/painel/$slug/dados"
          params={{ slug: store.slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>

      <form
        id="endereco-da-loja"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (saveStorePlace(store.slug, form)) {
            void navigate({ to: "/painel/$slug/dados", params: { slug: store.slug } });
          }
        }}
        className="space-y-4 px-5 pt-2"
      >
        <PlaceFields
          form={form}
          errors={errors}
          onChange={(field, value) => setForm((current) => ({ ...current, [field]: value }))}
        />
      </form>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form="endereco-da-loja"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </div>
  );
}
