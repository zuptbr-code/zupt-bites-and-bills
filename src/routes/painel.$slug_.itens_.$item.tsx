import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { MoneyField, TextField, boxClass } from "@/components/Field";
import { OptionsEditor } from "@/components/OptionsEditor";
import { OnOff, panelBarClass, StoreFrame, StoreNotFound } from "@/components/Panel";
import { PhotoError, SendPhotoButton } from "@/components/PhotoUpload";
import { Picture } from "@/components/Picture";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ScreenNotFound } from "@/components/ScreenMessage";
import { PanelSignIn } from "@/components/SignInPrompt";
import { WEIGHT_STEPS, stepText, type WeightStep } from "@/lib/weight";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  BADGE_LENGTH,
  BADGE_SUGGESTIONS,
  DESCRIPTION_LENGTH,
  KITCHEN_LENGTH,
  checkItemForm,
  getItem,
  getStore,
  itemFormOf,
  type ItemForm,
} from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { panelWordsOf } from "@/lib/palavras";
import { photoChoices } from "@/lib/photos";

// Etapa 46: the chips of "Vendido por" and "De quanto em quanto", like the Seção ones.
const chipClass = "h-11 rounded-full border-2 px-4 text-base font-semibold";
const chipOn = "border-primary bg-tint-pink text-foreground";
const chipOff = "border-border bg-card text-muted-foreground";

export const Route = createFileRoute("/painel/$slug_/itens_/$item")({
  head: ({ params }) =>
    pageHead(
      params.item === "novo" ? "Novo item | Zupz" : "Editar item | Zupz",
      "Os dados de um item da loja.",
      true,
    ),
  component: StoreItemPage,
});

const NEW = "novo";

function StoreItemPage() {
  const { slug, item: itemId } = Route.useParams();
  const { ready, storeSignedIn, catalog, panelStore } = useApp();
  const store = panelStore(slug);
  const item = itemId === NEW ? undefined : getItem(itemId, catalog);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/itens/${itemId}`} />;
  if (!store) return <StoreNotFound />;
  if (itemId !== NEW && (!item || item.removed || item.storeSlug !== slug)) {
    return <ScreenNotFound title="Item não encontrado" text="Este item não está na loja." />;
  }

  const start: ItemForm = item
    ? itemFormOf(item)
    : {
        name: "",
        description: "",
        price: "",
        section: store.sections[0] ?? "",
        photo: "",
        available: true,
        options: [],
        badge: "",
      };

  return (
    <ItemFormScreen
      key={itemId}
      slug={slug}
      itemId={item ? item.id : null}
      start={start}
      sections={store.sections}
    />
  );
}

function ItemFormScreen({
  slug,
  itemId,
  start,
  sections,
}: {
  slug: string;
  itemId: string | null;
  start: ItemForm;
  sections: string[];
}) {
  const { saveItem, removeItem, panelStore } = useApp();
  const store = panelStore(slug);
  // Etapa C5 (plano das telas do cliente): the words of the store's category.
  const words = panelWordsOf(store?.category);
  const navigate = useNavigate();
  const [form, setForm] = useState<ItemForm>(start);
  const [newSection, setNewSection] = useState(sections.length === 0);
  const [tried, setTried] = useState(false);
  const [askRemove, setAskRemove] = useState(false);
  const [photoError, setPhotoError] = useState("");
  // A photo sent from the phone (not one of the examples) shows as its own choice.
  const sent =
    form.photo && !photoChoices.some((choice) => choice.url === form.photo) ? form.photo : "";
  const errors = tried ? checkItemForm(form) : {};
  const set = <K extends keyof ItemForm>(field: K, value: ItemForm[K]) =>
    setForm((current) => ({ ...current, [field]: value }));
  const back = () => void navigate({ to: "/painel/$slug/itens", params: { slug } });

  return (
    <StoreFrame store={store} className="pb-32">
      <ScreenHeader title={itemId ? "Editar item" : "Novo item"}>
        <Link
          to="/painel/$slug/itens"
          params={{ slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>

      <form
        id="item-da-loja"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (Object.keys(checkItemForm(form)).length > 0) return;
          const saved = saveItem(slug, itemId, form);
          if (saved.ok) back();
          else if (saved.error) setPhotoError(saved.error);
        }}
        className="space-y-5 px-5 pt-2"
      >
        <TextField
          label="Nome"
          type="text"
          autoComplete="off"
          placeholder="Ex.: X-Salada"
          value={form.name}
          onChange={(event) => set("name", event.target.value)}
          error={errors.name}
        />

        <div>
          <label htmlFor="descricao" className="block text-[15px] font-bold">
            Descrição
          </label>
          <textarea
            id="descricao"
            rows={5}
            maxLength={DESCRIPTION_LENGTH}
            placeholder="O que vem no item"
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
            className={`mt-2 block h-[156px] w-full resize-none px-5 py-4 ${boxClass}`}
          />
          <p className="mt-1.5 text-sm text-muted-foreground">
            {form.description.length} de {DESCRIPTION_LENGTH} letras
          </p>
        </div>

        {/* Ideia 4 do cardápio (pedido do dono, 28/12/2026): the selo above the name. */}
        <div>
          <TextField
            label="Selo (opcional)"
            type="text"
            autoComplete="off"
            maxLength={BADGE_LENGTH}
            placeholder="Ex.: Mais pedido"
            hint="Aparece em cima do nome, para o cliente. Deixe vazio para não ter selo."
            value={form.badge ?? ""}
            onChange={(event) => set("badge", event.target.value)}
          />
          <div role="group" aria-label="Selos prontos" className="mt-2 flex flex-wrap gap-2">
            {BADGE_SUGGESTIONS.map((badge) => {
              const on = (form.badge ?? "").trim() === badge;
              return (
                <button
                  key={badge}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set("badge", on ? "" : badge)}
                  className={`${chipClass} ${on ? chipOn : chipOff}`}
                >
                  {badge}
                </button>
              );
            })}
          </div>
        </div>

        <div role="radiogroup" aria-label="Vendido por">
          <p className="text-[15px] font-bold">Vendido por</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              { label: "Unidade", step: undefined },
              { label: "Peso (kg)", step: form.weightStep ?? 100 },
            ].map((way) => {
              const on = (way.step === undefined) === (form.weightStep === undefined);
              return (
                <button
                  key={way.label}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set("weightStep", way.step as WeightStep | undefined)}
                  className={`${chipClass} ${on ? chipOn : chipOff}`}
                >
                  {way.label}
                </button>
              );
            })}
          </div>
        </div>

        <MoneyField
          label={form.weightStep ? "Preço do kg" : "Preço"}
          digits={form.price}
          onDigits={(digits) => set("price", digits)}
          {...(form.weightStep
            ? { hint: "O cliente escolhe o peso e paga pelo peso que escolheu" }
            : {})}
          error={errors.price}
        />

        {form.weightStep && (
          <div role="radiogroup" aria-label="De quanto em quanto">
            <p className="text-[15px] font-bold">De quanto em quanto</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {WEIGHT_STEPS.map((step) => {
                const on = form.weightStep === step;
                return (
                  <button
                    key={step}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set("weightStep", step)}
                    className={`${chipClass} ${on ? chipOn : chipOff}`}
                  >
                    {step} g
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {stepText(form.weightStep)}. Opções com preço somam no preço do kg.
            </p>
          </div>
        )}

        <OptionsEditor
          groups={form.options ?? []}
          onChange={(groups) => set("options", groups)}
          example={words.optionsExample}
        />

        {/* Polimento 75: only for the kitchen; the customer never sees it. Etapa C5: only in a store
            of comida (Mercado, Farmácia and Pet have no kitchen). */}
        {words.kitchen && (
          <div>
            <label htmlFor="ingredientes-cozinha" className="block text-[15px] font-bold">
              Ingredientes para a cozinha
            </label>
            <p id="ingredientes-cozinha-ajuda" className="mt-1 text-sm text-muted-foreground">
              O cliente não vê. Sai na via da cozinha quando "Ingredientes na via da cozinha" está
              ligado em Impressora.
            </p>
            <textarea
              id="ingredientes-cozinha"
              data-ingredientes-cozinha
              aria-describedby="ingredientes-cozinha-ajuda"
              rows={3}
              maxLength={KITCHEN_LENGTH}
              placeholder="Ex.: pão, 2 carnes de 90 g, queijo, alface, tomate, molho da casa"
              value={form.kitchen ?? ""}
              onChange={(event) => set("kitchen", event.target.value)}
              className={`mt-2 block h-[108px] w-full resize-none px-5 py-4 ${boxClass}`}
            />
            <p className="mt-1.5 text-sm text-muted-foreground">
              {(form.kitchen ?? "").length} de {KITCHEN_LENGTH} letras
            </p>
          </div>
        )}

        <div role="radiogroup" aria-label="Seção">
          <p className="text-[15px] font-bold">Seção</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {sections.map((section) => {
              const on = !newSection && form.section === section;
              return (
                <button
                  key={section}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setNewSection(false);
                    set("section", section);
                  }}
                  className={`h-11 rounded-full border-2 px-4 text-base font-semibold ${on ? "border-primary bg-tint-pink text-foreground" : "border-border bg-card text-muted-foreground"}`}
                >
                  {section}
                </button>
              );
            })}
            <button
              type="button"
              role="radio"
              aria-checked={newSection}
              onClick={() => {
                setNewSection(true);
                set("section", "");
              }}
              className={`h-11 rounded-full border-2 px-4 text-base font-semibold ${newSection ? "border-primary bg-tint-pink text-foreground" : "border-dashed border-border bg-card text-muted-foreground"}`}
            >
              Nova seção
            </button>
          </div>
          {newSection && (
            <div className="mt-3">
              <TextField
                label="Nome da seção"
                type="text"
                autoComplete="off"
                placeholder="Ex.: Lanches"
                value={form.section}
                onChange={(event) => set("section", event.target.value)}
                error={errors.section}
              />
            </div>
          )}
          {!newSection && errors.section && (
            <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
              {errors.section}
            </p>
          )}
        </div>

        <div role="radiogroup" aria-label="Foto">
          <p className="text-[15px] font-bold">Foto</p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            <button
              type="button"
              role="radio"
              aria-checked={form.photo === ""}
              aria-label="Sem foto"
              onClick={() => {
                setPhotoError("");
                set("photo", "");
              }}
              className={`relative overflow-hidden rounded-[16px] ring-offset-2 ${form.photo === "" ? "ring-[3px] ring-primary" : ""}`}
            >
              <Picture src="" alt="Sem foto" className="aspect-square w-full" />
              <span className="absolute inset-x-0 bottom-1 text-center text-xs font-bold text-brand">
                Sem foto
              </span>
            </button>
            {sent && (
              <button
                type="button"
                role="radio"
                aria-checked
                aria-label="Foto enviada do celular"
                className="relative overflow-hidden rounded-[16px] ring-[3px] ring-primary ring-offset-2"
              >
                <img src={sent} alt="" className="aspect-square w-full object-cover" />
                <span className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-4" strokeWidth={3} />
                </span>
              </button>
            )}
            {photoChoices.map((choice) => {
              const on = form.photo === choice.url;
              return (
                <button
                  key={choice.url}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={choice.label}
                  onClick={() => {
                    setPhotoError("");
                    set("photo", choice.url);
                  }}
                  className={`relative overflow-hidden rounded-[16px] ring-offset-2 ${on ? "ring-[3px] ring-primary" : ""}`}
                >
                  <img
                    src={choice.url}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                  {on && (
                    <span className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <SendPhotoButton
            kind="item"
            label="Enviar foto do item do celular"
            onPhoto={(url) => {
              setPhotoError("");
              set("photo", url);
            }}
            onError={setPhotoError}
          />
          <PhotoError message={photoError} />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-3xl bg-background p-4">
          <span className="min-w-0 leading-snug">
            <span className="block text-[17px] font-bold">Disponível</span>
            <span className="block text-[15px] text-muted-foreground">
              {form.available ? "Os clientes podem pedir" : "Aparece como Indisponível"}
            </span>
          </span>
          <OnOff on={form.available} label="Disponível" onChange={(on) => set("available", on)} />
        </div>

        {itemId && (
          <button
            type="button"
            onClick={() => setAskRemove(true)}
            className="flex h-12 w-fit items-center gap-2.5 text-base font-semibold text-destructive"
          >
            <Trash2 className="size-5" strokeWidth={2} />
            Apagar item
          </button>
        )}
      </form>

      <div className={panelBarClass}>
        <button
          type="submit"
          form="item-da-loja"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar item
        </button>
      </div>

      <AlertDialog open={askRemove} onOpenChange={setAskRemove}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Apagar item?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              O item sai da loja. Os pedidos já feitos não mudam.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={appMainButtonClass}
              onClick={() => {
                if (!itemId) return;
                removeItem(itemId);
                back();
              }}
            >
              Apagar
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </StoreFrame>
  );
}
