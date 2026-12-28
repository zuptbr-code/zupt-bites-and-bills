// Opções do item no Painel da loja (Etapa 40, seção 16.14): the list on the item form and the
// window to add or change one group (tamanho, sabores or adicionais).
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { appDialogClass, appMainButtonClass, appQuietButtonClass } from "@/components/AppProvider";
import { MoneyField, TextField } from "@/components/Field";
import { OnOff } from "@/components/Panel";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { centsFromDigits, formatBRL } from "@/lib/cart";
import { PANEL_WORDS } from "@/lib/palavras";
import {
  CHOICE_NAME_LENGTH,
  CHOICE_NOTE_LENGTH,
  GROUP_NAME_LENGTH,
  MAX_CHOICES,
  MAX_GROUPS,
  checkGroupForm,
  formHighest,
  freshId,
  groupFormOf,
  groupHint,
  groupOf,
  type GroupForm,
  type OptionGroup,
  type OptionKind,
} from "@/lib/options";

/** Etapa C5: the example of "Escolhe 1" comes from the store's category (comida's by default). */
const kindsWith = (example: string): { kind: OptionKind; title: string; text: string }[] => [
  { kind: "um", title: "Escolhe 1", text: `Obrigatório. ${example}` },
  { kind: "varios", title: "Escolhe vários", text: "Pode não escolher. Ex.: adicionais" },
  { kind: "sabores", title: "Meio a meio", text: "Escolhe os sabores e paga o mais caro" },
];

const stepButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand disabled:opacity-50";

/** "Pequena, Média + R$ 10,00, Grande + R$ 20,00" (the phrase of each choice is not here). */
function choicesText(group: OptionGroup) {
  return group.choices
    .map((choice) =>
      choice.priceCents > 0 ? `${choice.name} + ${formatBRL(choice.priceCents)}` : choice.name,
    )
    .join(", ");
}

export function OptionsEditor({
  groups,
  onChange,
  example = PANEL_WORDS.comida.optionsExample,
}: {
  groups: OptionGroup[];
  onChange: (groups: OptionGroup[]) => void;
  /** Etapa C5: "Ex.: tamanho, marca" in a store of Mercado, and so on. */
  example?: string;
}) {
  const [editing, setEditing] = useState<GroupForm | null>(null);
  const [isNew, setIsNew] = useState(false);

  const startNew = () => {
    setIsNew(true);
    setEditing({
      id: freshId(
        "g",
        groups.map((group) => group.id),
      ),
      name: "",
      kind: "um",
      max: 2,
      repeat: false,
      choices: [
        { id: "c1", name: "", price: "", note: "" },
        { id: "c2", name: "", price: "", note: "" },
      ],
    });
  };

  return (
    <div>
      <p className="text-[15px] font-bold">Opções</p>
      <p className="mt-0.5 text-sm text-muted-foreground">
        Tamanho, sabores (meio a meio) ou adicionais. O cliente escolhe antes de adicionar.
      </p>
      {groups.length > 0 && (
        <ul className="mt-3 space-y-2">
          {groups.map((group) => (
            <li key={group.id} className="rounded-3xl bg-background p-4">
              <p className="text-[17px] font-bold break-words">{group.name}</p>
              <p className="text-sm text-muted-foreground">{groupHint(group)}</p>
              <p className="mt-1 text-[15px] break-words">{choicesText(group)}</p>
              <div className="mt-2 flex gap-5">
                <button
                  type="button"
                  aria-label={`Editar ${group.name}`}
                  onClick={() => {
                    setIsNew(false);
                    setEditing(groupFormOf(group));
                  }}
                  className="h-11 text-base font-semibold text-secondary-foreground"
                >
                  Editar
                </button>
                <button
                  type="button"
                  aria-label={`Apagar ${group.name}`}
                  onClick={() => onChange(groups.filter((one) => one.id !== group.id))}
                  className="h-11 rounded-full border-2 border-border bg-card px-4 text-base font-semibold text-destructive"
                >
                  Apagar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {groups.length < MAX_GROUPS && (
        <button
          type="button"
          onClick={startNew}
          className="mt-3 flex h-11 items-center gap-2 rounded-full border-2 border-dashed border-border bg-card px-4 text-base font-semibold text-muted-foreground"
        >
          <Plus className="size-5" strokeWidth={2.25} />
          Adicionar opções
        </button>
      )}

      <AlertDialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <AlertDialogContent className={`${appDialogClass} max-h-[90dvh] overflow-y-auto`}>
          {editing && (
            <GroupWindow
              kinds={kindsWith(example)}
              start={editing}
              isNew={isNew}
              onCancel={() => setEditing(null)}
              onSave={(group) => {
                onChange(
                  isNew
                    ? [...groups, group]
                    : groups.map((one) => (one.id === group.id ? group : one)),
                );
                setEditing(null);
              }}
            />
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function GroupWindow({
  kinds,
  start,
  isNew,
  onCancel,
  onSave,
}: {
  kinds: ReturnType<typeof kindsWith>;
  start: GroupForm;
  isNew: boolean;
  onCancel: () => void;
  onSave: (group: OptionGroup) => void;
}) {
  const [form, setForm] = useState<GroupForm>(start);
  const [error, setError] = useState("");
  const lowest = form.kind === "sabores" ? 2 : 1;
  const highest = formHighest(form.kind, form.repeat, form.choices.length);
  const setChoice = (id: string, field: "name" | "price" | "note", value: string) =>
    setForm((current) => ({
      ...current,
      choices: current.choices.map((choice) =>
        choice.id === id ? { ...choice, [field]: value } : choice,
      ),
    }));

  return (
    <>
      <AlertDialogHeader className="space-y-2 text-left">
        <AlertDialogTitle className="text-[22px] font-bold">
          {isNew ? "Adicionar opções" : "Editar opções"}
        </AlertDialogTitle>
        <AlertDialogDescription className="text-base text-muted-foreground">
          Salve o item depois, para valer na loja.
        </AlertDialogDescription>
      </AlertDialogHeader>

      <TextField
        label="Nome"
        type="text"
        autoComplete="off"
        maxLength={GROUP_NAME_LENGTH}
        placeholder="Ex.: Tamanho"
        value={form.name}
        onChange={(event) => setForm({ ...form, name: event.target.value })}
      />

      <div role="radiogroup" aria-label="Como o cliente escolhe">
        <p className="text-[15px] font-bold">Como o cliente escolhe</p>
        <div className="mt-2 space-y-2">
          {kinds.map(({ kind, title, text }) => {
            const on = form.kind === kind;
            return (
              <button
                key={kind}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  // Ideia 2 do cardápio: "Até quantos" stays inside what the new way allows.
                  const top = formHighest(kind, form.repeat, form.choices.length);
                  setForm({
                    ...form,
                    kind,
                    max: Math.min(top, kind === "sabores" ? Math.max(2, form.max) : form.max),
                  });
                }}
                className={`block w-full rounded-2xl border-2 px-4 py-3 text-left ${on ? "border-primary bg-tint-pink" : "border-border bg-card"}`}
              >
                <span className="block text-base font-bold">{title}</span>
                <span className="block text-sm text-muted-foreground">{text}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ideia 1 do cardápio (pedido do dono, 28/12/2026): the same adicional more than once. */}
      {form.kind === "varios" && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-background p-4">
          <span className="min-w-0 leading-snug">
            <span className="block text-base font-bold">Pode repetir o mesmo</span>
            <span className="block text-sm text-muted-foreground">
              O cliente usa − e + em cada opção. Ex.: 2 bacons
            </span>
          </span>
          <OnOff
            on={form.repeat}
            label="Pode repetir o mesmo"
            onChange={(repeat) =>
              setForm((current) => ({
                ...current,
                repeat,
                max: Math.min(
                  current.max,
                  formHighest(current.kind, repeat, current.choices.length),
                ),
              }))
            }
          />
        </div>
      )}

      {form.kind !== "um" && (
        <div>
          <p className="text-[15px] font-bold">
            {form.kind === "sabores" ? "Até quantos sabores" : "Até quantos"}
          </p>
          <div className="mt-2 flex items-center">
            <button
              type="button"
              aria-label="Diminuir"
              disabled={form.max <= lowest}
              onClick={() => setForm({ ...form, max: Math.max(lowest, form.max - 1) })}
              className={stepButton}
            >
              <Minus className="size-5" strokeWidth={2.5} />
            </button>
            <span aria-live="polite" className="w-12 text-center text-lg font-bold">
              {form.max}
            </span>
            <button
              type="button"
              aria-label="Aumentar"
              disabled={form.max >= highest}
              onClick={() => setForm({ ...form, max: Math.min(highest, form.max + 1) })}
              className={stepButton}
            >
              <Plus className="size-5" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      )}

      <div>
        <p className="text-[15px] font-bold">Opções</p>
        <ul className="mt-2 space-y-4">
          {form.choices.map((choice, index) => (
            <li key={choice.id} className="space-y-2 rounded-2xl bg-background p-3">
              <TextField
                label={`Opção ${index + 1}`}
                type="text"
                autoComplete="off"
                maxLength={CHOICE_NAME_LENGTH}
                placeholder={form.kind === "sabores" ? "Ex.: Calabresa" : "Ex.: Grande"}
                value={choice.name}
                onChange={(event) => setChoice(choice.id, "name", event.target.value)}
              />
              <MoneyField
                label={
                  form.kind === "sabores" ? "Preço a mais (o mais caro conta)" : "Preço a mais"
                }
                digits={choice.price}
                onDigits={(digits) => setChoice(choice.id, "price", digits)}
                hint="Deixe vazio se não muda o preço"
                maxDigits={6}
              />
              {/* Ideia 3 do cardápio: a short phrase under the name, for the customer. */}
              <TextField
                label="Frase embaixo (opcional)"
                type="text"
                autoComplete="off"
                maxLength={CHOICE_NOTE_LENGTH}
                placeholder="Ex.: Hambúrguer artesanal 120 g"
                value={choice.note}
                onChange={(event) => setChoice(choice.id, "note", event.target.value)}
              />
              {form.choices.length > 1 && (
                <button
                  type="button"
                  aria-label={`Tirar a opção ${index + 1}`}
                  onClick={() =>
                    setForm((current) => {
                      const choices = current.choices.filter((one) => one.id !== choice.id);
                      const top = formHighest(current.kind, current.repeat, choices.length);
                      return { ...current, choices, max: Math.min(current.max, top) };
                    })
                  }
                  className="flex h-11 items-center gap-2 rounded-full border-2 border-border bg-card px-4 text-base font-semibold text-destructive"
                >
                  <Trash2 className="size-5" strokeWidth={2} />
                  Tirar
                </button>
              )}
            </li>
          ))}
        </ul>
        {form.choices.length < MAX_CHOICES && (
          <button
            type="button"
            onClick={() =>
              setForm((current) => ({
                ...current,
                choices: [
                  ...current.choices,
                  {
                    id: freshId(
                      "c",
                      current.choices.map((one) => one.id),
                    ),
                    name: "",
                    price: "",
                    note: "",
                  },
                ],
              }))
            }
            className="mt-3 flex h-11 items-center gap-2 text-base font-semibold text-secondary-foreground"
          >
            <Plus className="size-5" strokeWidth={2.25} />
            Adicionar opção
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm font-semibold text-secondary-foreground">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            const problem = checkGroupForm(form);
            if (problem) {
              setError(problem);
              return;
            }
            onSave(groupOf(form, centsFromDigits));
          }}
          className={appMainButtonClass}
        >
          Salvar opções
        </button>
        <button type="button" onClick={onCancel} className={appQuietButtonClass}>
          Voltar
        </button>
      </div>
    </>
  );
}
