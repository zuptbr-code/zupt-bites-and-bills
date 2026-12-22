import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  EmptyList,
  FilterChips,
  PanelCard,
  ShowMore,
} from "@/components/Admin";
import { useListPage } from "@/components/useListPage";
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { StarsShown } from "@/components/Rating";
import { ChoiceDot } from "@/components/ScreenHeader";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { pageHead } from "@/lib/head";
import {
  raterName,
  ratingEntries,
  ratingFilters,
  ratingsIn,
  removeReasonText,
  removeReasons,
  type RatingEntry,
  type RemoveReason,
} from "@/lib/ratings";

export const Route = createFileRoute("/admin/avaliacoes")({
  validateSearch: z.object({
    filtro: z.enum(["lojas", "entregadores", "baixas", "tiradas"]).optional().catch(undefined),
  }),
  head: () => pageHead("Avaliações | Painel da Zupt", "As avaliações dadas no app do Zupt.", true),
  component: AdminRatingsPage,
});

/** Tela 66 — Avaliações (Etapa 30): every rating, Tirar avaliação and Devolver. */
function AdminRatingsPage() {
  return (
    <AdminGate back="/admin/avaliacoes">
      <AdminRatings />
    </AdminGate>
  );
}

const chip =
  "inline-flex h-7 items-center rounded-full px-3 text-sm font-semibold whitespace-nowrap";
const smallButton =
  "flex h-10 items-center justify-center rounded-full border border-border bg-card px-4 text-[15px] font-bold whitespace-nowrap";

function Situation({ entry }: { entry: RatingEntry }) {
  return entry.removed ? (
    <span className={`${chip} bg-tint-pink text-secondary-foreground`}>Tirada</span>
  ) : (
    <span className={`${chip} bg-tint-mint text-brand`}>Visível</span>
  );
}

function AdminRatings() {
  const { filtro } = Route.useSearch();
  const filter = filtro ?? "todas";
  const { orders, catalog, removeRating, restoreRating } = useApp();
  const navigate = useNavigate();
  const entries = ratingEntries(orders, catalog);
  const list = ratingsIn(entries, filter);
  // Etapa 54: a long list shows a part at a time.
  const page = useListPage(list, filter);
  const [removing, setRemoving] = useState<RatingEntry | null>(null);
  const [reason, setReason] = useState<RemoveReason>("Ofensiva");
  const [otherText, setOtherText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const openRemove = (entry: RatingEntry) => {
    setRemoving(entry);
    setReason("Ofensiva");
    setOtherText("");
    setError(null);
  };
  const action = (entry: RatingEntry) =>
    entry.removed ? (
      <button
        type="button"
        onClick={() => restoreRating(entry.number, entry.kind)}
        className={smallButton}
      >
        Devolver
      </button>
    ) : (
      <button type="button" onClick={() => openRemove(entry)} className={smallButton}>
        Tirar avaliação
      </button>
    );
  const orderLink = (entry: RatingEntry, children: string) => (
    <Link
      to="/admin/pedidos/$numero"
      params={{ numero: entry.number }}
      search={{ de: "avaliacoes" }}
      className="font-bold underline-offset-2 hover:underline"
    >
      {children}
    </Link>
  );

  return (
    <AdminLayout active="avaliacoes" title="Avaliações">
      <PanelCard>
        <div className="-mx-5 lg:mx-0">
          <FilterChips
            options={ratingFilters.map((one) => ({
              id: one.id,
              name: one.label,
              count: ratingsIn(entries, one.id).length,
            }))}
            value={filter}
            onPick={(id) =>
              void navigate({
                to: "/admin/avaliacoes",
                search: id === "todas" ? {} : { filtro: id },
                replace: true,
              })
            }
          />
        </div>

        {list.length === 0 ? (
          <EmptyList
            icon={<Star className="size-8" strokeWidth={1.75} />}
            text="Nenhuma avaliação."
          />
        ) : (
          <div className="mt-2 lg:mt-4">
            <AdminTable
              label="Avaliações"
              rows={page.rows}
              rowKey={(entry) => `${entry.number}-${entry.kind}`}
              columns={[
                {
                  name: "Dia",
                  cell: (entry) => <span className="whitespace-nowrap">{entry.date}</span>,
                },
                { name: "Pedido", cell: (entry) => orderLink(entry, entry.number) },
                {
                  name: "Quem avaliou",
                  cell: (entry) => (
                    <span className="leading-snug">
                      <span className="block font-semibold">{raterName[entry.kind]}</span>
                      <span className="block text-muted-foreground">{entry.rater}</span>
                    </span>
                  ),
                },
                { name: "Quem foi avaliado", cell: (entry) => entry.rated },
                { name: "Nota", cell: (entry) => <StarsShown stars={entry.stars} size="size-4" /> },
                {
                  name: "Botões",
                  cell: (entry) => (entry.tags.length > 0 ? entry.tags.join(", ") : "—"),
                },
                {
                  name: "Comentário",
                  cell: (entry) => (
                    <span className="block max-w-[260px] break-words">{entry.comment || "—"}</span>
                  ),
                },
                { name: "Situação", cell: (entry) => <Situation entry={entry} /> },
                { name: "", cell: action, end: true },
              ]}
            />

            <ul className="divide-y divide-border lg:hidden">
              {page.rows.map((entry) => (
                <li key={`${entry.number}-${entry.kind}`} className="py-4 leading-snug">
                  <p className="text-[17px]">
                    {orderLink(entry, `Pedido ${entry.number}`)}
                    <span className="font-medium text-muted-foreground"> · {entry.date}</span>
                  </p>
                  <p className="mt-0.5 text-[15px] text-muted-foreground">
                    {raterName[entry.kind]} ({entry.rater}) → {entry.rated}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <StarsShown stars={entry.stars} />
                    <Situation entry={entry} />
                  </div>
                  {entry.tags.length > 0 && (
                    <p className="mt-1.5 text-[15px]">{entry.tags.join(", ")}</p>
                  )}
                  {entry.comment && <p className="mt-1 text-base break-words">“{entry.comment}”</p>}
                  {entry.removed && (
                    <p className="mt-1 text-[15px] text-muted-foreground">
                      Motivo: {entry.removed}
                    </p>
                  )}
                  <div className="mt-2.5 flex">{action(entry)}</div>
                </li>
              ))}
            </ul>
            <ShowMore page={page} />
          </div>
        )}
      </PanelCard>

      <AlertDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
      >
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Tirar avaliação</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {removing ? `Pedido ${removing.number}: ${removing.rater} → ${removing.rated}` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div role="radiogroup" aria-label="Motivo" className="space-y-1">
            {removeReasons.map((one) => (
              <button
                key={one}
                type="button"
                role="radio"
                aria-checked={reason === one}
                onClick={() => {
                  setReason(one);
                  setError(null);
                }}
                className="flex h-12 w-full items-center gap-3 text-left text-base font-semibold"
              >
                <ChoiceDot chosen={reason === one} />
                {one}
              </button>
            ))}
          </div>
          {reason === "Outro motivo" && (
            <div>
              <label htmlFor="outro-motivo" className="sr-only">
                Outro motivo
              </label>
              <textarea
                id="outro-motivo"
                rows={2}
                maxLength={200}
                value={otherText}
                onChange={(event) => {
                  setOtherText(event.target.value);
                  setError(null);
                }}
                aria-invalid={error !== null}
                aria-describedby={error ? "outro-motivo-erro" : undefined}
                className={`block h-[84px] w-full resize-none px-[18px] py-3 ${boxClass}`}
              />
              {error && (
                <p
                  id="outro-motivo-erro"
                  role="alert"
                  className="mt-1.5 text-[15px] font-semibold text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
          )}
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              className={appMainButtonClass}
              onClick={() => {
                if (!removing) return;
                const result = removeReasonText(reason, otherText);
                if (result.error) {
                  setError(result.error);
                  return;
                }
                if (removeRating(removing.number, removing.kind, result.reason)) setRemoving(null);
              }}
            >
              Confirmar
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
