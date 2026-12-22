import { clockNow } from "@/lib/clock";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Minus, NotebookPen, Plus } from "lucide-react";
import { useId, useState } from "react";
import { z } from "zod";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  DownloadButton,
  EmptyList,
  FilterChips,
  LedgerChart,
  PanelCard,
  StatCard,
} from "@/components/Admin";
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
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { MoneyField, TextField, boxClass } from "@/components/Field";
import { dayKey } from "@/lib/dates";
import { downloadCsv } from "@/lib/download";
import {
  DESCRIPTION_LENGTH,
  addMonths,
  checkEntry,
  closingMonth,
  entriesCsv,
  entriesCsvName,
  entriesOfMonth,
  entryCategories,
  entryKindName,
  filterEntries,
  fullDate,
  ledgerFilters,
  ledgerNumbers,
  ledgerSeries,
  signedBRL,
  type EntryForm,
  type EntryKind,
  type LedgerEntry,
  type LedgerFilterId,
} from "@/lib/finance";
import { pageHead } from "@/lib/head";

const filterIds = ledgerFilters.map((one) => one.id) as [LedgerFilterId, ...LedgerFilterId[]];

export const Route = createFileRoute("/admin/financeiro_/lancamentos")({
  // Starts at this month and "Todos" (tela 53).
  validateSearch: z.object({
    mes: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
      .optional()
      .catch(undefined),
    filtro: z.enum(filterIds).optional().catch(undefined),
  }),
  head: () =>
    pageHead("Lançamentos | Painel da Zupt", "Entradas, saídas e saldo de cada mês.", true),
  component: AdminLedgerPage,
});

/** Tela 53 — Lançamentos, Etapa 21. */
function AdminLedgerPage() {
  return (
    <AdminGate back="/admin/financeiro/lancamentos">
      <AdminLedger />
    </AdminGate>
  );
}

type Choice = { mes: string; filtro: LedgerFilterId };

/** The money of a line: a saída shows with "−" (tela 53). */
const lineValue = (entry: LedgerEntry) =>
  signedBRL(entry.kind === "saida" ? -entry.cents : entry.cents);

function AdminLedger() {
  const search = Route.useSearch();
  const { entries, addEntry, removeEntry } = useApp();
  const navigate = useNavigate();
  const now = clockNow();
  const thisMonth = dayKey(now).slice(0, 7);
  const choice: Choice = {
    // A month after this one counts as this month.
    mes: search.mes && search.mes <= thisMonth ? search.mes : thisMonth,
    filtro: search.filtro ?? "todos",
  };
  const month = entriesOfMonth(entries, choice.mes);
  const list = filterEntries(month, choice.filtro);
  const numbers = ledgerNumbers(month);
  const [making, setMaking] = useState<EntryKind | null>(null);
  const [removing, setRemoving] = useState<LedgerEntry | null>(null);

  const go = (next: Choice) =>
    void navigate({
      to: "/admin/financeiro/lancamentos",
      search: {
        ...(next.mes !== thisMonth ? { mes: next.mes } : {}),
        ...(next.filtro !== "todos" ? { filtro: next.filtro } : {}),
      },
      replace: true,
    });

  const removeButton = (entry: LedgerEntry, wide = false) =>
    entry.auto ? null : (
      <button
        type="button"
        onClick={() => setRemoving(entry)}
        aria-label={`Apagar ${entry.description}`}
        className={`h-11 items-center justify-center rounded-full border-2 border-border px-4 text-[15px] font-bold ${wide ? "flex w-full" : "inline-flex"}`}
      >
        Apagar
      </button>
    );

  return (
    <AdminLayout active="lancamentos" title="Lançamentos">
      <main className="space-y-6">
        <PanelCard>
          <p className="mb-2 text-[15px] font-bold">Mês</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Mês anterior"
              onClick={() => go({ ...choice, mes: addMonths(choice.mes, -1) })}
              className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-border"
            >
              <ChevronLeft className="size-5" strokeWidth={2.25} />
            </button>
            <p
              aria-live="polite"
              className="min-w-0 flex-1 text-center text-lg font-bold lg:w-56 lg:flex-none"
            >
              {closingMonth(choice.mes)}
            </p>
            <button
              type="button"
              aria-label="Próximo mês"
              disabled={choice.mes >= thisMonth}
              onClick={() => go({ ...choice, mes: addMonths(choice.mes, 1) })}
              className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-border disabled:opacity-40"
            >
              <ChevronRight className="size-5" strokeWidth={2.25} />
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap">
            <button
              type="button"
              onClick={() => setMaking("entrada")}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-base font-bold text-primary-foreground"
            >
              <Plus className="size-5" strokeWidth={2.25} />
              Nova entrada
            </button>
            <button
              type="button"
              onClick={() => setMaking("saida")}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-5 text-base font-bold text-primary-foreground"
            >
              <Minus className="size-5" strokeWidth={2.25} />
              Nova saída
            </button>
            {list.length > 0 && (
              <div className="sm:col-span-2">
                <DownloadButton
                  onClick={() => downloadCsv(entriesCsvName(choice.mes), entriesCsv(list))}
                />
              </div>
            )}
          </div>
        </PanelCard>

        <PanelCard title="Números">
          <div className="grid gap-3 lg:grid-cols-3">
            <StatCard label="Entradas" value={signedBRL(numbers.inCents)} />
            <StatCard label="Saídas" value={signedBRL(numbers.outCents)} />
            <StatCard label="Saldo" value={signedBRL(numbers.balanceCents)} strong />
          </div>
        </PanelCard>

        <PanelCard title="Entradas e saídas dos últimos 6 meses">
          <LedgerChart points={ledgerSeries(entries, thisMonth)} />
        </PanelCard>

        <PanelCard title="Lançamentos do mês">
          <div className="-mx-5 lg:mx-0">
            <FilterChips
              options={ledgerFilters.map((one) => ({
                id: one.id,
                name: one.name,
                count: filterEntries(month, one.id).length,
              }))}
              value={choice.filtro}
              onPick={(filtro) => go({ ...choice, filtro })}
            />
          </div>
          {list.length === 0 ? (
            <EmptyList
              icon={<NotebookPen className="size-8" strokeWidth={1.75} />}
              text="Nenhum lançamento neste mês."
            />
          ) : (
            <div className="mt-4">
              <AdminTable
                label="Lançamentos do mês"
                rows={list}
                rowKey={(entry) => entry.id}
                columns={[
                  { name: "Dia", cell: (entry) => fullDate(entry.day) },
                  {
                    name: "Descrição",
                    cell: (entry) => <span className="font-bold">{entry.description}</span>,
                  },
                  { name: "Categoria", cell: (entry) => entry.category },
                  { name: "Tipo", cell: (entry) => entryKindName[entry.kind] },
                  {
                    name: "Valor",
                    end: true,
                    cell: (entry) => <span className="font-bold">{lineValue(entry)}</span>,
                  },
                  { name: "Apagar", end: true, cell: (entry) => removeButton(entry) },
                ]}
              />
              <ul className="divide-y divide-border lg:hidden">
                {list.map((entry) => (
                  <li key={entry.id} className="space-y-2 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 text-[17px] leading-snug font-bold">
                        {entry.description}
                      </p>
                      <p className="shrink-0 text-[17px] font-bold whitespace-nowrap">
                        {lineValue(entry)}
                      </p>
                    </div>
                    <p className="text-[15px] leading-snug text-muted-foreground">
                      {fullDate(entry.day)} · {entry.category} · {entryKindName[entry.kind]}
                    </p>
                    {removeButton(entry, true)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </PanelCard>
      </main>

      {making && (
        <EntryDialog
          kind={making}
          onClose={() => setMaking(null)}
          onSave={(form) => {
            if (!addEntry(form)) return false;
            setMaking(null);
            // The new entry shows: its month, and a filter that has it.
            const filtro =
              choice.filtro === "todos" ||
              (choice.filtro === "entradas") === (form.kind === "entrada")
                ? choice.filtro
                : "todos";
            go({ mes: form.day.slice(0, 7), filtro });
            return true;
          }}
        />
      )}

      <AlertDialog
        open={removing !== null}
        onOpenChange={(value) => {
          if (!value) setRemoving(null);
        }}
      >
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Apagar lançamento?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {removing &&
                `${removing.description}, ${fullDate(removing.day)}, ${lineValue(removing)}.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={appMainButtonClass}
              onClick={() => {
                if (removing) removeEntry(removing.id);
              }}
            >
              Apagar
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

/** Nova entrada / Nova saída: descrição, valor, dia and categoria; Salvar checks and keeps. */
function EntryDialog({
  kind,
  onClose,
  onSave,
}: {
  kind: EntryKind;
  onClose: () => void;
  onSave: (form: EntryForm) => boolean;
}) {
  const now = clockNow();
  const today = dayKey(now);
  const [form, setForm] = useState<EntryForm>({
    kind,
    description: "",
    digits: "",
    day: today,
    // Entrada has one category; Saída starts in "Outras despesas".
    category: kind === "entrada" ? "Outras receitas" : "Outras despesas",
  });
  const [tried, setTried] = useState(false);
  const errors = tried ? checkEntry(form, now) : {};
  const dayId = useId();
  const categoryId = useId();
  const title = kind === "entrada" ? "Nova entrada" : "Nova saída";

  return (
    <AlertDialog
      open
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <AlertDialogContent className={`${appDialogClass} max-h-[calc(100dvh-2rem)] overflow-y-auto`}>
        <form
          noValidate
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            onSave(form);
          }}
        >
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="text-[22px] font-bold">{title}</AlertDialogTitle>
            <AlertDialogDescription className="sr-only">
              Descrição, valor, dia e categoria.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <TextField
            label="Descrição"
            value={form.description}
            maxLength={DESCRIPTION_LENGTH}
            autoComplete="off"
            error={errors.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
          <MoneyField
            label="Valor"
            digits={form.digits}
            maxDigits={8}
            error={errors.value}
            onDigits={(digits) => setForm({ ...form, digits })}
          />
          <div>
            <label htmlFor={dayId} className="block text-[15px] font-bold">
              Dia
            </label>
            <input
              id={dayId}
              type="date"
              max={today}
              value={form.day}
              aria-invalid={errors.day ? true : undefined}
              onChange={(event) => setForm({ ...form, day: event.target.value })}
              className={`mt-2 h-[58px] w-full min-w-0 px-4 ${boxClass}`}
            />
            {errors.day && (
              <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
                {errors.day}
              </p>
            )}
          </div>
          <div>
            <label htmlFor={categoryId} className="block text-[15px] font-bold">
              Categoria
            </label>
            <select
              id={categoryId}
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              className={`mt-2 h-[58px] w-full px-5 ${boxClass}`}
            >
              {entryCategories[kind].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button type="submit" className={appMainButtonClass}>
              Salvar
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
