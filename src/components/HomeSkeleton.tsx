import { Bell, MapPin, Search, SlidersHorizontal } from "lucide-react";

import { categories } from "@/components/categories";
import { NavSkeleton } from "@/components/NavSkeleton";
import { ZuptLogo } from "@/components/ZuptLogo";

const bar = "brilho rounded-full";
const greenBar = "brilho-no-verde rounded-full";

/**
 * Plano de polimento, Etapa T2 (27/12/2026): the Início while the banco answers (the app opened
 * from zero or by a link), in place of "Carregando…", as the store, the bag and Pedidos do: the
 * green top with the logo, the place of the address and of the search, the four squares of the
 * categories and the place of the stores, in light shapes with a shine, and the menu below.
 */
export function HomeSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-inicio=""
      className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-24"
    >
      <span className="sr-only">Carregando…</span>
      <div aria-hidden>
        <header className="relative overflow-hidden bg-brand px-5 pt-5 pb-[26px] text-brand-foreground">
          <div className="absolute -top-10 right-[-60px] h-[68px] w-[250px] rounded-[40px] bg-brand-soft" />
          <div className="absolute right-[-150px] bottom-[-150px] h-[300px] w-[300px] rotate-45 rounded-[48px] bg-brand-soft" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <ZuptLogo className="-ml-1 h-[46px] w-auto" />
              <span className="flex size-11 items-center justify-center rounded-full bg-brand-mid">
                <Bell className="size-5" strokeWidth={2} />
              </span>
            </div>
            <div className="mt-3 flex h-11 items-center gap-2">
              <MapPin className="size-5 shrink-0 text-brand-pink" strokeWidth={2} />
              <div className={`${greenBar} h-4 w-40`} />
            </div>
            <p className="mt-2 text-[29px] leading-tight font-bold">O que vai ser hoje?</p>
            <div className="mt-4 flex h-[54px] items-center gap-3 rounded-full bg-card pr-[5px] pl-5 text-muted-foreground">
              <Search className="size-5 shrink-0" strokeWidth={2} />
              <div className={`${bar} h-4 flex-1`} />
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand/45">
                <SlidersHorizontal className="size-5" strokeWidth={2} />
              </span>
            </div>
          </div>
        </header>

        <div className="px-5">
          <div className="mt-5 grid grid-cols-4 gap-2">
            {categories.map(({ id, name, icon: Icon, tint }) => (
              <span key={id} className="flex flex-col items-center gap-2">
                <span
                  className={`flex size-[74px] items-center justify-center rounded-[22px] text-brand max-[359px]:size-[62px] max-[359px]:rounded-[20px] ${tint}`}
                >
                  <Icon size={31} strokeWidth={1.5} />
                </span>
                <span className="text-[15px] font-medium">{name}</span>
              </span>
            ))}
          </div>

          <div className="mt-7 flex items-center justify-between">
            <div className={`${bar} h-6 w-40`} />
            <div className={`${bar} h-4 w-20`} />
          </div>
          <StoreRowsSkeleton />
        </div>
      </div>
      <NavSkeleton active="inicio" />
    </div>
  );
}

/**
 * Etapa 112 (docs/plano-cidades.md): the place of the stores while the app reads the cities (the
 * first time on the device), the same shapes as the Início while the banco answers.
 */
export function StoreRowsSkeleton() {
  return (
    <ul aria-hidden className="mt-2 divide-y divide-border">
      {[0, 1, 2].map((line) => (
        <li key={line} className="flex gap-4 py-4">
          <div className="brilho size-[90px] shrink-0 rounded-[20px]" />
          <div className="min-w-0 flex-1 pt-1">
            <div className={`${bar} h-5 ${line === 1 ? "w-2/5" : "w-3/5"}`} />
            <div className={`${bar} mt-2.5 h-4 w-2/5`} />
            <div className={`${bar} mt-3 h-4 ${line === 2 ? "w-3/5" : "w-4/5"}`} />
          </div>
        </li>
      ))}
    </ul>
  );
}
