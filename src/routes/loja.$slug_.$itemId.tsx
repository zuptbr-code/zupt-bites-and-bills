import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";

import { NOTE_LENGTH, useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { formatBRL, menuPrice, stepPrice } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { canOrderItem, getItem, getStore, storeShows } from "@/lib/catalog";
import { readLinkOnServer } from "@/lib/link-da-loja";
import {
  groupHint,
  lineKey,
  missingPick,
  optionsOf,
  type OptionGroup,
  type Picks,
} from "@/lib/options";
import type { MenuItem, Store } from "@/lib/sample-data";
import { Picture } from "@/components/Picture";
import { ITEM_PHOTO } from "@/lib/vitrine";
import { MAX_STEPS, gramsOf, stepText, weightText } from "@/lib/weight";

export const Route = createFileRoute("/loja/$slug_/$itemId")({
  // Looked up on the screen too: items made in this tab only exist there. The page made on the
  // server reads the names in the banco of the address (fechamento, Etapa 3).
  loader: async ({ params }) => {
    const read = await readLinkOnServer(params.slug, params.itemId);
    if (read.done) return read.store && read.item ? { store: read.store, item: read.item } : null;
    const store = getStore(params.slug);
    const item = getItem(params.itemId);
    return store && item && item.storeSlug === store.slug ? { store, item } : null;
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

const stepButton =
  "flex size-12 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand";

function ItemPage() {
  const { slug, itemId } = Route.useParams();
  const { ready, catalog } = useApp();
  const store = getStore(slug, catalog);
  const item = getItem(itemId, catalog);
  // An item of a store the customers cannot see is not found either (seção 8).
  if (
    !store ||
    !storeShows(store, catalog) ||
    !item ||
    item.removed ||
    item.storeSlug !== store.slug
  ) {
    return ready ? (
      <ScreenNotFound title="Item não encontrado" text="Este item não está no cardápio da loja." />
    ) : (
      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />
    );
  }
  return <ItemScreen key={item.id} store={store} item={item} />;
}

function ItemScreen({ store, item }: { store: Store; item: MenuItem }) {
  const { notes, add, setNote, catalog } = useApp();
  const orderable = canOrderItem(item, catalog);
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const groups = optionsOf(item);
  const [picks, setPicks] = useState<Picks>({});
  const [tried, setTried] = useState(false);
  const groupRefs = useRef<Record<string, HTMLFieldSetElement | null>>({});
  const [note, setNoteText] = useState(groups.length === 0 ? (notes[item.id] ?? "") : "");
  const missing = missingPick(item, picks);
  // Etapa 46: sold by weight, `qty` counts the steps of weight the store chose.
  const step = item.weightStep;
  const weight = step ? weightText(gramsOf(step, qty)) : null;

  // Etapa 40: tapping a choice; "um" swaps, the others turn on and off up to the max.
  const toggle = (group: OptionGroup, choiceId: string) =>
    setPicks((current) => {
      const now = current[group.id] ?? [];
      if (group.kind === "um") return { ...current, [group.id]: [choiceId] };
      if (now.includes(choiceId)) {
        return { ...current, [group.id]: now.filter((id) => id !== choiceId) };
      }
      if (now.length >= group.max) return current;
      return { ...current, [group.id]: [...now, choiceId] };
    });

  const addToBag = () => {
    if (missing) {
      setTried(true);
      groupRefs.current[missing.groupId]?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const key = lineKey(item.id, picks);
    add([{ itemId: key, qty }], () => {
      setNote(key, note);
      void navigate({ to: "/loja/$slug", params: { slug: store.slug } });
    });
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-card pb-24">
      <div className="relative">
        {/* Polimento 4: the photo of the tapped item, in the store, grows into this one. */}
        <Picture
          src={item.photo}
          alt={item.alt}
          fetchPriority="high"
          className="h-[344px] w-full object-cover"
          style={{ viewTransitionName: ITEM_PHOTO }}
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
        <p className="mt-1.5 text-xl font-bold">{menuPrice(item)}</p>
        <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">{item.description}</p>

        {step && (
          <section aria-labelledby="peso" className="mt-6">
            <h2 id="peso" className="text-[17px] font-bold">
              Quanto você quer?
            </h2>
            <p className="text-sm text-muted-foreground">Vendido por peso. {stepText(step)}.</p>
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                aria-label="Diminuir o peso"
                disabled={qty <= 1}
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                className={`${stepButton} disabled:opacity-50`}
              >
                <Minus className="size-5" strokeWidth={2.5} />
              </button>
              <span
                aria-live="polite"
                aria-label={`Peso: ${weight}`}
                className="min-w-24 text-center text-xl font-bold"
              >
                {weight}
              </span>
              <button
                type="button"
                aria-label="Aumentar o peso"
                disabled={qty >= MAX_STEPS}
                onClick={() => setQty((value) => Math.min(MAX_STEPS, value + 1))}
                className={`${stepButton} disabled:opacity-50`}
              >
                <Plus className="size-5" strokeWidth={2.5} />
              </button>
            </div>
          </section>
        )}

        {groups.map((group) => {
          const chosen = picks[group.id] ?? [];
          const required = group.kind !== "varios";
          const full = group.kind !== "um" && chosen.length >= group.max;
          const showMissing = tried && missing?.groupId === group.id;
          return (
            <fieldset
              key={group.id}
              ref={(element) => {
                groupRefs.current[group.id] = element;
              }}
              className="mt-6"
            >
              <legend className="flex w-full items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-[17px] font-bold">{group.name}</span>
                  <span className="block text-sm text-muted-foreground">{groupHint(group)}</span>
                </span>
                {required && (
                  <span className="shrink-0 rounded-full bg-tint-cream px-3 py-1 text-sm font-semibold">
                    Obrigatório
                  </span>
                )}
              </legend>
              {showMissing && (
                <p role="alert" className="mt-2 text-sm font-semibold text-secondary-foreground">
                  Escolha uma opção para continuar.
                </p>
              )}
              <div
                role={group.kind === "um" ? "radiogroup" : "group"}
                aria-label={group.name}
                className="mt-2 divide-y divide-border"
              >
                {group.choices.map((choice) => {
                  const on = chosen.includes(choice.id);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role={group.kind === "um" ? "radio" : "checkbox"}
                      aria-checked={on}
                      disabled={!on && full}
                      onClick={() => toggle(group, choice.id)}
                      className="flex min-h-14 w-full items-center gap-3 py-3 text-left disabled:opacity-50"
                    >
                      <span className="min-w-0 flex-1 text-base">{choice.name}</span>
                      {choice.priceCents > 0 && (
                        <span className="shrink-0 text-[15px] text-muted-foreground">
                          + {formatBRL(choice.priceCents)}
                        </span>
                      )}
                      <span
                        aria-hidden
                        className={`flex size-6 shrink-0 items-center justify-center border-2 ${group.kind === "um" ? "rounded-full" : "rounded-md"} ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                      >
                        {on &&
                          (group.kind === "um" ? (
                            <span className="size-2.5 rounded-full bg-primary-foreground" />
                          ) : (
                            <Check className="size-4" strokeWidth={3} />
                          ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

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
        {!orderable && (
          <p role="status" className="mt-4 rounded-3xl bg-background p-4 text-[15px] font-semibold">
            {item.available
              ? "A loja está fechada agora. Volte mais tarde para pedir."
              : "Este item está indisponível agora."}
          </p>
        )}
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-3 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className={`flex items-center ${step ? "hidden" : ""}`}>
          <button
            type="button"
            aria-label="Diminuir a quantidade"
            disabled={qty <= 1}
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            className={`${stepButton} disabled:opacity-50`}
          >
            <Minus className="size-5" strokeWidth={2.5} />
          </button>
          <span
            aria-live="polite"
            aria-label={`Quantidade: ${qty}`}
            className="w-9 text-center text-lg font-bold"
          >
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
          disabled={!orderable}
          onClick={addToBag}
          className="flex h-[58px] min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-primary px-5 text-[17px] font-bold whitespace-nowrap text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
        >
          <span>
            {orderable
              ? weight
                ? `Adicionar ${weight}`
                : "Adicionar"
              : item.available
                ? "Loja fechada"
                : "Indisponível"}
          </span>
          <span>{formatBRL(stepPrice(item, picks) * qty)}</span>
        </button>
      </div>
    </div>
  );
}
