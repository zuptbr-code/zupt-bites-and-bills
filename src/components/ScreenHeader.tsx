import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export const backButtonClass =
  "flex size-[46px] shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand";

export function BackIcon() {
  return <ArrowLeft className="size-5" strokeWidth={2.25} />;
}

/**
 * Back button, title and optional phrase. `children` is the back link; the first screen of a
 * panel has none (Etapa 16).
 */
export function ScreenHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string | undefined;
  children?: ReactNode;
}) {
  return (
    <header className="flex items-center gap-3 px-5 pt-[18px] pb-3">
      {children}
      <div className="min-w-0 leading-tight">
        <h1 className="truncate text-2xl font-bold">{title}</h1>
        {subtitle && <p className="truncate text-[15px] text-muted-foreground">{subtitle}</p>}
      </div>
    </header>
  );
}

/** The dot of a choice: filled when chosen. */
export function ChoiceDot({ chosen }: { chosen: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex size-[26px] shrink-0 items-center justify-center rounded-full ${chosen ? "bg-primary" : "border-2 border-muted-foreground/60"}`}
    >
      {chosen && <span className="size-2.5 rounded-full bg-card" />}
    </span>
  );
}
