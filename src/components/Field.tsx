import type { LucideIcon } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";

import { formatBRL } from "@/lib/cart";
import { typingPhone } from "@/lib/validation";

export const boxClass =
  "rounded-[22px] border border-border bg-background text-base outline-hidden placeholder:text-muted-foreground focus-within:border-brand focus:border-brand";

/** A labelled text field in the Zupt style. */
export function TextField({
  label,
  icon: Icon,
  trailing,
  error,
  hint,
  compact = false,
  ...input
}: ComponentProps<"input"> & {
  /** Short screens (criar conta): the label is read aloud but not shown, and the box is lower. */
  compact?: boolean;
  label: string;
  icon?: LucideIcon;
  trailing?: ReactNode;
  error?: string | undefined;
  /** A short help line under the field, shown while there is no error. */
  hint?: string;
}) {
  const id = useId();
  // A celular takes the shape "(35) 99999-0000" while it is typed, in every screen.
  const onChange: ComponentProps<"input">["onChange"] =
    input.type === "tel" && input.onChange
      ? (event) => {
          event.target.value = typingPhone(event.target.value);
          input.onChange?.(event);
        }
      : input.onChange;
  return (
    <div>
      <label htmlFor={id} className={compact ? "sr-only" : "block text-[15px] font-bold"}>
        {label}
      </label>
      <div
        className={`flex items-center gap-3 px-5 ${compact ? "h-[48px]" : "mt-2 h-[58px]"} ${boxClass}`}
      >
        {Icon && <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          {...input}
          onChange={onChange}
          className="h-full min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground"
        />
        {trailing}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

/** A money field: typed digits become reais ("2890" shows R$ 28,90). Keeps the digits. */
export function MoneyField({
  label,
  digits,
  onDigits,
  hint,
  error,
  maxDigits = 7,
}: {
  label: string;
  digits: string;
  onDigits: (digits: string) => void;
  hint?: string;
  error?: string | undefined;
  /** How many digits fit (7 is up to R$ 99.999,99). */
  maxDigits?: number;
}) {
  const id = useId();
  const cents = Number.parseInt(digits || "0", 10);
  return (
    <div>
      <label htmlFor={id} className="block text-[15px] font-bold">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="R$ 0,00"
        aria-invalid={error ? true : undefined}
        value={cents > 0 ? formatBRL(cents) : ""}
        onChange={(event) => onDigits(event.target.value.replace(/\D/g, "").slice(0, maxDigits))}
        className={`mt-2 block h-[58px] w-full px-5 text-base ${boxClass}`}
      />
      {error ? (
        <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

/** Round choices in a row (one can be on). */
export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: { id: T; name: string }[];
  value: T | "";
  onChange: (id: T) => void;
  error?: string | undefined;
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="text-[15px] font-bold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => {
          const on = option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(option.id)}
              className={`h-11 rounded-full border-2 px-4 text-base font-semibold ${on ? "border-primary bg-tint-pink text-foreground" : "border-border bg-card text-muted-foreground"}`}
            >
              {option.name}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
          {error}
        </p>
      )}
    </div>
  );
}
