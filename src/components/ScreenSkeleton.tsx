import { ArrowLeft } from "lucide-react";

import { AuthScreen } from "@/components/AuthScreen";
import { NavSkeleton } from "@/components/NavSkeleton";
import type { Sketch } from "@/lib/esboco";

const bar = "brilho rounded-full";

/**
 * Plano de polimento, Etapa T3 (27/12/2026): the other screens of the customer and the sign-in
 * screens while the banco answers, in place of "Carregando…" (see `sketchOf`).
 */
export function ScreenSkeleton({ sketch }: { sketch: Sketch }) {
  if (sketch.kind === "entrar") {
    return (
      <div role="status" aria-busy="true" data-esboco-entrar="">
        <span className="sr-only">Carregando…</span>
        <div aria-hidden>
          <AuthScreen title={sketch.title} subtitle={sketch.subtitle} compact={sketch.compact}>
            <div className={`${bar} h-4 w-24`} />
            <div className="brilho mt-2.5 h-[58px] rounded-3xl" />
            <div className={`${bar} mt-5 h-4 w-20`} />
            <div className="brilho mt-2.5 h-[58px] rounded-3xl" />
            <div className="brilho mt-7 h-[58px] rounded-full" />
          </AuthScreen>
        </div>
      </div>
    );
  }
  if (sketch.kind !== "tela") return null;
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-tela=""
      className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-24"
    >
      <span className="sr-only">Carregando…</span>
      <div aria-hidden>
        {sketch.back ? (
          <div className="flex items-center gap-3 px-5 pt-[18px] pb-3">
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand/45">
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </span>
            {sketch.title ? (
              <p className="min-w-0 truncate text-2xl leading-tight font-bold">{sketch.title}</p>
            ) : (
              <div className={`${bar} h-6 w-40`} />
            )}
          </div>
        ) : (
          <p className="px-5 pt-6 text-[28px] font-bold">{sketch.title}</p>
        )}
        <div className="mt-2 space-y-3 px-5">
          {[0, 1, 2, 3].map((line) => (
            <div key={line} className="rounded-3xl bg-card p-4">
              <div className={`${bar} h-5 ${line % 2 ? "w-2/5" : "w-3/5"}`} />
              <div className={`${bar} mt-2.5 h-4 ${line === 2 ? "w-3/5" : "w-4/5"}`} />
            </div>
          ))}
        </div>
      </div>
      {sketch.nav && <NavSkeleton active={sketch.nav} />}
    </div>
  );
}
