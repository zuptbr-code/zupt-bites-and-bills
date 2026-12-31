import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";

import { NOTE_LENGTH, useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { ItemSkeleton } from "@/components/ItemSkeleton";
import { ItemBadge } from "@/components/ItemBadge";
import { ItemTop } from "@/components/ItemTop";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useStoreCityOpen } from "@/components/useCityStores";
import { formatBRL, menuPrice, stepPrice } from "@/lib/cart";
import { linkImage, pageHead } from "@/lib/head";
import { canOrderItem, getItem, getStore, storeShows } from "@/lib/catalog";
import { readLinkOnServer } from "@/lib/link-da-loja";
import {
  countsOf,
  groupHint,
  lineKey,
  missingPick,
  optionsOf,
  pickedCount,
  repeats,
  type OptionGroup,
  type Picks,
} from "@/lib/options";
import type { MenuItem, Store } from "@/lib/sample-data";
import { noteExample } from "@/lib/observacao";
import { wordsOf } from "@/lib/palavras";
import { BUZZ_MS, jumpBagOnReturn } from "@/lib/por-na-sacola";
import { returnFrom } from "@/lib/vitrine";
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
          `${loaderData.item.name} | ${loaderData.store.name} | Zupz`,
          `${loaderData.item.name}: ${loaderData.item.description}. Peça em ${loaderData.store.name} pelo Zupz.`,
          false,
          // Etapa 74: the link of an item shows its photo (without one, the store's).
          linkImage(
            [loaderData.item.photo, loaderData.store.cover, loaderData.store.photo],
            loaderData.item.name,
          ),
        )
      : pageHead("Item | Zupz", "Este item não está no Zupz.", true),
  component: ItemPage,
  notFoundComponent: () => (
    <ScreenNotFound title="Item não encontrado" text={wordsOf(null).itemGone} />
  ),
  errorComponent: ScreenError,
});

const stepButton =
  "flex size-12 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand";

/** Plano de polimento, Etapa T1: the + and - of the bar a little smaller on a small phone. */
function smallStep(longPrice: boolean) {
  return `max-[359px]:size-10 ${longPrice ? "max-[389px]:size-10" : ""}`;
}

function ItemPage() {
  const { slug, itemId } = Route.useParams();
  const { ready, catalog } = useApp();
  const link = Route.useLoaderData();
  const store = getStore(slug, catalog);
  const item = getItem(itemId, catalog);
  // Etapa 112 (D5): the store's city must be liberated; the drawing of the page while reading.
  const cityOpen = useStoreCityOpen(store);
  // An item of a store the customers cannot see is not found either (seção 8).
  const hidden =
    !store || !storeShows(store, catalog) || !item || item.removed || item.storeSlug !== store.slug;
  if (hidden || cityOpen !== true) {
    return ready && (hidden || cityOpen === false) ? (
      // Etapa C2: the words of the store's category (comida when the store is not there).
      <ScreenNotFound title="Item não encontrado" text={wordsOf(store?.category).itemGone} />
    ) : (
      // Polimento 24: the drawing of the page, already with the photo and the name of the item.
      <ItemSkeleton item={link?.item} />
    );
  }
  return <ItemScreen key={item.id} store={store} item={item} />;
}

function ItemScreen({ store, item }: { store: Store; item: MenuItem }) {
  const { notes, add, setNote, catalog, totals } = useApp();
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
  const priceText = formatBRL(stepPrice(item, picks) * qty);
  // Plano de polimento, Etapa T1 (27/12/2026): on a small phone the bar gets a little tighter so
  // the price of "Adicionar" shows whole: always below 360 px, and up to 389 px when the price is
  // R$ 100 or more (it would touch the round edge). From 390 px, as before.
  const longPrice = priceText.length >= 9;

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

  // Ideia 1 do cardápio (28/12/2026): one more, or one less, of the same choice (2 bacons).
  const addOne = (group: OptionGroup, choiceId: string) =>
    setPicks((current) => {
      const now = current[group.id] ?? [];
      if (now.length >= group.max) return current;
      return { ...current, [group.id]: [...now, choiceId] };
    });
  const takeOne = (group: OptionGroup, choiceId: string) =>
    setPicks((current) => {
      const now = [...(current[group.id] ?? [])];
      const at = now.lastIndexOf(choiceId);
      if (at >= 0) now.splice(at, 1);
      return { ...current, [group.id]: now };
    });

  const addToBag = () => {
    if (missing) {
      setTried(true);
      groupRefs.current[missing.groupId]?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const key = lineKey(item.id, picks);
    const first = totals.count === 0;
    add([{ itemId: key, qty }], () => {
      setNote(key, note);
      // Polimento 26: the phone vibrates lightly (not on the iPhone, which does not let a site
      // vibrate) and the bag of the store gives a little jump, as with the "+" of the store.
      if ("vibrate" in navigator) navigator.vibrate(BUZZ_MS);
      jumpBagOnReturn(first);
      // Polimento 22: the photo makes the way back into its place in the store.
      returnFrom(item.id);
      void navigate({
        to: "/loja/$slug",
        params: { slug: store.slug },
        viewTransition: true,
        resetScroll: false,
      });
    });
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-card pb-24">
      {/* Polimento 19: the photo whole, in a square, with the round Voltar of glass. The photo of
          the tapped item, in the store, grows into this one (Polimento 4). */}
      <ItemTop slug={store.slug} item={item} />

      <main className="relative -mt-7 flex-1 rounded-t-[28px] bg-card px-5 pt-6">
        {/* Ideia 4 do cardápio (28/12/2026): the selo the store chose, above the name. */}
        {item.badge && <ItemBadge badge={item.badge} className="mb-2" />}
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
          // Polimento 25: a required group already chosen shows a green ✓ in place of
          // "Obrigatório"; where more than one can be chosen, how many ("1 de 3").
          const done = required && chosen.length > 0;
          const count = pickedCount(group, chosen.length);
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
                {done ? (
                  <span
                    data-escolhido=""
                    className="flex shrink-0 animate-in items-center gap-1 rounded-full bg-success px-3 py-1 text-sm font-semibold text-brand-foreground duration-200 zoom-in-75 fade-in-0 motion-reduce:animate-none"
                  >
                    <Check aria-hidden className="size-4" strokeWidth={3} />
                    {count ?? <span className="sr-only">Escolhido</span>}
                  </span>
                ) : required ? (
                  <span className="shrink-0 rounded-full bg-tint-cream px-3 py-1 text-sm font-semibold">
                    Obrigatório
                  </span>
                ) : (
                  count && (
                    <span
                      data-contagem=""
                      className="shrink-0 rounded-full bg-tint-mint px-3 py-1 text-sm font-semibold text-brand"
                    >
                      {count}
                    </span>
                  )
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
                  if (repeats(group)) {
                    const many = countsOf(chosen)[choice.id] ?? 0;
                    return (
                      <RepeatRow
                        key={choice.id}
                        name={choice.name}
                        note={choice.note}
                        priceCents={choice.priceCents}
                        count={many}
                        full={full}
                        onAdd={() => addOne(group, choice.id)}
                        onTake={() => takeOne(group, choice.id)}
                      />
                    );
                  }
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      role={group.kind === "um" ? "radio" : "checkbox"}
                      aria-checked={on}
                      disabled={!on && full}
                      onClick={() => toggle(group, choice.id)}
                      className={`relative isolate flex min-h-14 w-full items-center gap-3 py-3 text-left before:absolute before:inset-x-[-12px] before:inset-y-1 before:-z-10 before:rounded-2xl before:bg-tint-mint before:transition-opacity before:duration-200 motion-reduce:before:transition-none disabled:opacity-50 ${on ? "before:opacity-100" : "before:opacity-0"}`}
                    >
                      {/* Polimento 25: the chosen option stands out, with a light green and bold. */}
                      <span className="min-w-0 flex-1">
                        <span className={`block text-base ${on ? "font-semibold" : ""}`}>
                          {choice.name}
                        </span>
                        {/* Ideia 3 do cardápio: the short phrase the store wrote. */}
                        {choice.note && (
                          <span className="block text-sm text-muted-foreground">{choice.note}</span>
                        )}
                      </span>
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
          // Polimento 27: the example fits what the store sells.
          placeholder={noteExample(store.category)}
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

      <div
        data-barra-do-item=""
        className={`fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-3 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-[359px]:gap-2 max-[359px]:px-4 ${longPrice ? "max-[389px]:gap-2 max-[389px]:px-4" : ""}`}
      >
        <div className={`flex items-center ${step ? "hidden" : ""}`}>
          <button
            type="button"
            aria-label="Diminuir a quantidade"
            disabled={qty <= 1}
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            className={`${stepButton} ${smallStep(longPrice)} disabled:opacity-50`}
          >
            <Minus className="size-5" strokeWidth={2.5} />
          </button>
          <span
            aria-live="polite"
            aria-label={`Quantidade: ${qty}`}
            className={`w-9 text-center text-lg font-bold max-[359px]:w-7 ${longPrice ? "max-[389px]:w-7" : ""}`}
          >
            {qty}
          </span>
          <button
            type="button"
            aria-label="Aumentar a quantidade"
            onClick={() => setQty((value) => Math.min(99, value + 1))}
            className={`${stepButton} ${smallStep(longPrice)}`}
          >
            <Plus className="size-5" strokeWidth={2.5} />
          </button>
        </div>
        <button
          type="button"
          disabled={!orderable}
          onClick={addToBag}
          data-adicionar=""
          className={`flex h-[58px] min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-primary px-5 text-[17px] font-bold whitespace-nowrap text-primary-foreground disabled:bg-muted disabled:text-muted-foreground ${longPrice ? "max-[389px]:px-3.5 max-[389px]:text-[15px] max-[359px]:gap-1.5 max-[359px]:text-[14px]" : "max-[359px]:px-3.5 max-[359px]:text-[15px]"}`}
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
          <ChangingPrice text={priceText} />
        </button>
      </div>
    </div>
  );
}

/**
 * Polimento 26 (pedido do dono, 24/12/2026): the price of "Adicionar" changes smoothly: the new
 * value comes up from a little below, when the quantity or an option changes it. Not when the
 * page opens, and still for people who turned off the animations in the phone.
 */
function ChangingPrice({ text }: { text: string }) {
  const [opening] = useState(text);
  const [moved, setMoved] = useState(false);
  // Once the price changed, every change after it comes up too (also back to the first price).
  if (!moved && text !== opening) setMoved(true);
  return (
    <span
      key={text}
      data-preco-do-botao=""
      className={`tabular-nums ${moved || text !== opening ? "animate-in duration-200 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none" : ""}`}
    >
      {text}
    </span>
  );
}

const rowStep =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand disabled:opacity-50";

/**
 * Ideia 1 do cardápio (pedido do dono, 28/12/2026): a choice the customer can take more than
 * once, with − and + (2 bacons). Before the first, only the +.
 */
function RepeatRow({
  name,
  note,
  priceCents,
  count,
  full,
  onAdd,
  onTake,
}: {
  name: string;
  note: string | undefined;
  priceCents: number;
  count: number;
  full: boolean;
  onAdd: () => void;
  onTake: () => void;
}) {
  const on = count > 0;
  return (
    <div
      data-repetir=""
      className={`relative isolate flex min-h-14 w-full items-center gap-3 py-2 before:absolute before:inset-x-[-12px] before:inset-y-1 before:-z-10 before:rounded-2xl before:bg-tint-mint before:transition-opacity before:duration-200 motion-reduce:before:transition-none ${on ? "before:opacity-100" : "before:opacity-0"}`}
    >
      <span className="min-w-0 flex-1">
        <span className={`block text-base ${on ? "font-semibold" : ""}`}>{name}</span>
        {note && <span className="block text-sm text-muted-foreground">{note}</span>}
        {priceCents > 0 && (
          <span className="block text-[15px] text-muted-foreground">+ {formatBRL(priceCents)}</span>
        )}
      </span>
      {on && (
        <>
          <button
            type="button"
            aria-label={`Tirar um ${name}`}
            onClick={onTake}
            className={rowStep}
          >
            <Minus className="size-5" strokeWidth={2.5} />
          </button>
          <span
            aria-live="polite"
            aria-label={`${count} ${name}`}
            className="w-6 text-center text-lg font-bold"
          >
            {count}
          </span>
        </>
      )}
      <button
        type="button"
        aria-label={on ? `Mais um ${name}` : `Adicionar ${name}`}
        disabled={full}
        onClick={onAdd}
        className={rowStep}
      >
        <Plus className="size-5" strokeWidth={2.5} />
      </button>
    </div>
  );
}
