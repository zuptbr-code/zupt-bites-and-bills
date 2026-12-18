import type { LucideIcon } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";

export const boxClass =
  "rounded-[22px] border border-border bg-background text-base outline-hidden placeholder:text-muted-foreground focus-within:border-brand focus:border-brand";

/** A labelled text field in the Zupt style. */
export function TextField({
  label,
  icon: Icon,
  trailing,
  error,
  ...input
}: ComponentProps<"input"> & {
  label: string;
  icon?: LucideIcon;
  trailing?: ReactNode;
  error?: string | undefined;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-[15px] font-bold">
        {label}
      </label>
      <div className={`mt-2 flex h-[58px] items-center gap-3 px-5 ${boxClass}`}>
        {Icon && <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          {...input}
          className="h-full min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground"
        />
        {trailing}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
          {error}
        </p>
      )}
    </div>
  );
}
