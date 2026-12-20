// Avaliações (Etapa 30, seção 15.8): the stars and the quick buttons, used by Avaliar
// (tela 11), Pedido da loja (tela 27) and Entrega feita (tela 59).
import { Star } from "lucide-react";
import { useId, useState } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  courierRating,
  keptTags,
  ratingError,
  shownButtons,
  toggleTag,
  type RatingButtons,
  type RatingDraft,
} from "@/lib/ratings";

const starNames = ["Muito ruim", "Ruim", "Regular", "Bom", "Excelente"];

/** Stars to read, not to choose. */
export function StarsShown({ stars, size = "size-5" }: { stars: number; size?: string }) {
  return (
    <span role="img" aria-label={`Nota ${stars} de 5`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden
          className={`${size} ${value <= stars ? "fill-rating text-rating" : "text-muted-foreground/40"}`}
        />
      ))}
    </span>
  );
}

/** The buttons chosen, as small labels. */
export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Botões escolhidos">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-background px-3 py-1 text-[14px] font-semibold">
          {tag}
        </li>
      ))}
    </ul>
  );
}

/**
 * The courier's rating, as the stores see it (tela 39 and Chamar quem?): only from 5
 * avaliações, otherwise nothing.
 */
export function CourierScore({ phone, className = "" }: { phone: string; className?: string }) {
  const { orders } = useApp();
  const { rating } = courierRating(orders, phone);
  if (!rating) return null;
  return (
    <span
      aria-label={`Nota ${rating}`}
      className={`inline-flex items-center gap-1 text-[15px] font-semibold text-muted-foreground ${className}`}
    >
      <Star aria-hidden className="size-4 fill-rating text-rating" />
      {rating}
    </span>
  );
}

export type Draft = { stars: number; tags: string[] };
const emptyDraft: Draft = { stars: 0, tags: [] };

/** Stars (1 to 5) and the buttons for them: only the problems with 1 or 2 stars. */
export function RatingPicker({
  name,
  buttons,
  value,
  onChange,
  error,
  big = false,
}: {
  /** What is rated: "a Brasa do Bairro", "o Rafael". */
  name: string;
  buttons: RatingButtons;
  value: Draft;
  onChange: (draft: Draft) => void;
  error?: string | null | undefined;
  big?: boolean;
}) {
  const errorId = useId();
  const shown = shownButtons(buttons, value.stars);
  return (
    <div>
      <div
        role="radiogroup"
        aria-label={`Nota de 1 a 5 para ${name}`}
        className={`flex ${big ? "justify-between" : "gap-1"}`}
      >
        {[1, 2, 3, 4, 5].map((stars) => (
          <button
            key={stars}
            type="button"
            role="radio"
            aria-checked={value.stars === stars}
            aria-label={`${stars} de 5, ${starNames[stars - 1] ?? ""}`}
            onClick={() => onChange({ stars, tags: keptTags(value.tags, buttons, stars) })}
            className={`flex items-center justify-center rounded-full ${big ? "size-[58px]" : "size-12"}`}
          >
            <Star
              size={big ? 42 : 34}
              strokeWidth={1.5}
              className={
                stars <= value.stars ? "fill-rating text-rating" : "text-muted-foreground/60"
              }
            />
          </button>
        ))}
      </div>
      <p className={`mt-1 h-6 text-base font-bold ${big ? "text-center" : ""}`} aria-live="polite">
        {value.stars > 0 ? starNames[value.stars - 1] : ""}
      </p>
      {shown.length > 0 && (
        <div
          role="group"
          aria-label={value.stars <= 2 ? "O que deu errado?" : "O que você achou?"}
          aria-describedby={error ? errorId : undefined}
          className="mt-2 flex flex-wrap gap-2"
        >
          {shown.map((tag) => {
            const on = value.tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ ...value, tags: toggleTag(value.tags, tag) })}
                className={`flex min-h-11 items-center rounded-full border px-4 py-1.5 text-left text-[15px] font-semibold ${on ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-[15px] font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * A rating in a window: the store rates the courier (tela 27) and the courier rates the store
 * (tela 59). Enviar keeps it; false from onSend keeps the window open.
 */
export function RatingDialog({
  open,
  onOpenChange,
  title,
  description,
  name,
  buttons,
  onSend,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  name: string;
  buttons: RatingButtons;
  onSend: (draft: RatingDraft) => boolean;
}) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [error, setError] = useState<string | null>(null);
  const change = (value: boolean) => {
    if (!value) {
      setDraft(emptyDraft);
      setError(null);
    }
    onOpenChange(value);
  };
  return (
    <AlertDialog open={open} onOpenChange={change}>
      <AlertDialogContent className={appDialogClass}>
        <AlertDialogHeader className="space-y-2 text-left">
          <AlertDialogTitle className="text-[22px] font-bold">{title}</AlertDialogTitle>
          <AlertDialogDescription
            className={description ? "text-base text-muted-foreground" : "sr-only"}
          >
            {description ?? name}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <RatingPicker
          name={name}
          buttons={buttons}
          value={draft}
          onChange={(value) => {
            setDraft(value);
            setError(null);
          }}
          error={error}
        />
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <button
            type="button"
            disabled={draft.stars === 0}
            onClick={() => {
              const problem = ratingError(draft, buttons);
              if (problem) {
                setError(problem);
                return;
              }
              if (onSend(draft)) change(false);
            }}
            className={`${appMainButtonClass} disabled:bg-muted disabled:text-muted-foreground`}
          >
            Enviar
          </button>
          <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
