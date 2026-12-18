import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { useState } from "react";

import { NOTE_LENGTH, useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { formatBRL, itemTotalCents } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { getItem, getStore } from "@/lib/sample-data";

export const Route = createFileRoute("/loja/$slug_/$itemId")({
  loader: ({ params }) => {
    const store = getStore(params.slug);
    const item = getItem(params.itemId);
    if (!store || !item || item.storeSlug !== store.slug) throw notFound();
    return { store, item };
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(
          `${loaderData.item.name} | ${loaderData.store.name} | Zupt`,
          `${loaderData.item.name}: ${loaderData.item.description}. Peça em ${loaderData.store.name} pelo Zupt.`,
        )
      : pageHead("Item | Zupt", "Este item não está no Zupt.", true),
  component: ItemPage,
  notFoundComponent: () => (
    <ScreenNotFound title="Item não encontrado" text="Este item não está no cardápio da loja." />
  ),
  errorComponent: ScreenError,
});

const stepButton = "flex size-12 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand";

function ItemPage() {
  const { store, item } = Route.useLoaderData();
  const { notes, add, setNote } = useApp();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [note, setNoteText] = useState(notes[item.id] ?? "");

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-card pb-24">
      <div className="relative">
        <img
          src={item.photo}
          alt={item.alt}
          fetchPriority="high"
          className="h-[344px] w-full object-cover"
        />
        <Link
          to="/loja/$slug"
          params={{ slug: store.slug }}
          aria-label="Voltar para a loja"
          className="absolute top-5 left-5 flex size-[46px] items-center justify-center rounded-full bg-card text-brand"
        >
          <ArrowLeft className="size-5" strokeWidth={2.25} />
        </Link>
      </div>

      <main className="relative -mt-7 flex-1 rounded-t-[28px] bg-card px-5 pt-6">
        <h1 className="text-[28px] leading-tight font-bold">{item.name}</h1>
        <p className="mt-1.5 text-xl font-bold">{formatBRL(item.priceCents)}</p>
        <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">{item.description}</p>

        <label htmlFor="observacao" className="mt-5 block text-base font-bold">
          Alguma observação?
        </label>
        <textarea
          id="observacao"
          rows={2}
          maxLength={NOTE_LENGTH}
          placeholder="Ex.: carne bem passada, sem cebola"
          aria-describedby="observacao-limite"
          value={note}
          onChange={(event) => setNoteText(event.target.value)}
          className={`mt-2.5 block h-[84px] w-full resize-none px-[18px] py-4 ${boxClass}`}
        />
        <p id="observacao-limite" className="mt-2 text-sm text-muted-foreground">
          Até {NOTE_LENGTH} letras
        </p>
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-3 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Diminuir a quantidade"
            disabled={qty <= 1}
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            className={`${stepButton} disabled:opacity-50`}
          >
            <Minus className="size-5" strokeWidth={2.5} />
          </button>
          <span aria-live="polite" aria-label={`Quantidade: ${qty}`} className="w-9 text-center text-lg font-bold">
            {qty}
          </span>
          <button
            type="button"
            aria-label="Aumentar a quantidade"
            onClick={() => setQty((value) => Math.min(99, value + 1))}
            className={stepButton}
          >
            <Plus className="size-5" strokeWidth={2.5} />
          </button>
        </div>
        <button
          type="button"
          onClick={() =>
            add([{ itemId: item.id, qty }], () => {
              setNote(item.id, note);
              void navigate({ to: "/loja/$slug", params: { slug: store.slug } });
            })
          }
          className="flex h-[58px] min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-primary px-5 text-[17px] font-bold whitespace-nowrap text-primary-foreground"
        >
          <span>Adicionar</span>
          <span>{formatBRL(itemTotalCents(item.id, qty))}</span>
        </button>
      </div>
    </div>
  );
}
