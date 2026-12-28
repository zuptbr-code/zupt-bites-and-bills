import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { TextField } from "@/components/Field";
import { panelBarClass, StoreFrame, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import {
  checkSections,
  itemsOfStore,
  moveSection,
  storeSections,
  type SectionEdit,
} from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import type { Store } from "@/lib/sample-data";

// Etapa 76 do plano do fechamento final (pedido do dono em 28/12/2026): a ordem e os nomes das
// seções do cardápio. Renomear muda o nome em todos os itens da seção; os pedidos antigos não
// mudam. A página da loja, as abas e o Painel seguem a ordem nova.

export const Route = createFileRoute("/painel/$slug_/secoes")({
  head: () =>
    pageHead("Seções do cardápio | Zupt", "A ordem e os nomes das seções do cardápio.", true),
  component: StoreSectionsPage,
});

function StoreSectionsPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/secoes`} />;
  if (!store) return <StoreNotFound />;

  return <SectionsScreen key={slug} store={store} />;
}

const roundButton =
  "flex size-11 items-center justify-center rounded-full border-2 border-border bg-card disabled:opacity-35";

function SectionsScreen({ store }: { store: Store }) {
  const { catalog, saveStoreSections } = useApp();
  const navigate = useNavigate();
  const [list, setList] = useState<SectionEdit[]>(() =>
    storeSections(store.slug, catalog).map((name) => ({ from: name, name })),
  );
  const [editing, setEditing] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const errors = tried ? checkSections(list) : [];
  const items = itemsOfStore(store.slug, catalog);
  const back = () => void navigate({ to: "/painel/$slug/itens", params: { slug: store.slug } });

  return (
    <StoreFrame store={store} active="itens" className="pb-32">
      <ScreenHeader title="Seções do cardápio" subtitle={store.name}>
        <Link
          to="/painel/$slug/itens"
          params={{ slug: store.slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>

      <form
        id="secoes-da-loja"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (saveStoreSections(store.slug, list)) back();
        }}
        className="px-5 pt-2"
      >
        <p className="text-base text-muted-foreground">
          A página da loja mostra as seções nesta ordem. Renomear muda o nome em todos os itens da
          seção.
        </p>
        {list.length === 0 ? (
          <p className="mt-6 text-base font-semibold">
            Ainda não tem seção. Ela nasce quando você cria um item.
          </p>
        ) : (
          <ol className="mt-3 divide-y divide-border">
            {list.map((section, index) => {
              const count = items.filter((item) => item.section === section.from).length;
              const error = errors[index];
              const open = editing === section.from || Boolean(error);
              const shown = section.name.trim() || section.from;
              return (
                <li key={section.from} data-secao={section.from} className="py-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2">
                    <div className="min-w-0 leading-snug">
                      <p className="text-[17px] font-bold break-words">{shown}</p>
                      <p className="text-[15px] text-muted-foreground">
                        {count === 1 ? "1 item" : `${count} itens`}
                      </p>
                      {!open && (
                        <button
                          type="button"
                          onClick={() => setEditing(section.from)}
                          aria-label={`Renomear ${shown}`}
                          className="mt-0.5 min-h-11 text-base font-bold text-brand underline underline-offset-4"
                        >
                          Renomear
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={`Subir ${shown}`}
                      disabled={index === 0}
                      onClick={() => setList((now) => moveSection(now, index, -1))}
                      className={roundButton}
                    >
                      <ChevronUp className="size-5" strokeWidth={2.25} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Descer ${shown}`}
                      disabled={index === list.length - 1}
                      onClick={() => setList((now) => moveSection(now, index, 1))}
                      className={roundButton}
                    >
                      <ChevronDown className="size-5" strokeWidth={2.25} />
                    </button>
                  </div>
                  {open && (
                    <div className="mt-2">
                      <TextField
                        label={`Novo nome de ${section.from}`}
                        type="text"
                        autoComplete="off"
                        value={section.name}
                        onChange={(event) => {
                          const name = event.target.value;
                          setList((now) =>
                            now.map((one, at) => (at === index ? { ...one, name } : one)),
                          );
                        }}
                        error={error}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </form>

      {list.length > 0 && (
        <div className={panelBarClass}>
          <button
            type="submit"
            form="secoes-da-loja"
            className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
          >
            Salvar
          </button>
        </div>
      )}
    </StoreFrame>
  );
}
