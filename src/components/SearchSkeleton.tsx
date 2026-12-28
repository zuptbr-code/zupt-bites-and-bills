import { Search } from "lucide-react";

import { categories } from "@/components/categories";
import { NavSkeleton } from "@/components/NavSkeleton";
import { storeFilters } from "@/lib/search";

const bar = "brilho rounded-full";

/**
 * Plano de polimento, Etapa T2 (27/12/2026): the Buscar while the banco answers, in place of
 * "Carregando…": the green top with the search, the filters, the categories and the place of the
 * list, in light shapes with a shine, and the menu below.
 */
export function SearchSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-buscar=""
      className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-24"
    >
      <span className="sr-only">Carregando…</span>
      <div aria-hidden>
        <header className="bg-brand px-5 pt-5 pb-[22px] text-brand-foreground">
          <p className="text-2xl font-bold">Buscar</p>
          <div className="mt-3.5 flex h-[54px] items-center gap-3 rounded-full bg-card pr-[5px] pl-5 text-muted-foreground">
            <Search className="size-5 shrink-0" strokeWidth={2} />
            <div className={`${bar} h-4 flex-1`} />
          </div>
        </header>

        <div className="flex gap-2 overflow-hidden px-5 pt-4 pb-1">
          {storeFilters.map((filter) => (
            <span
              key={filter.id}
              className="flex h-11 shrink-0 items-center rounded-full border border-border bg-card px-4 text-[15px] font-semibold whitespace-nowrap text-muted-foreground"
            >
              {filter.name}
            </span>
          ))}
        </div>

        <div className="px-5">
          <p className="mt-7 text-[22px] font-bold">Categorias</p>
          <div className="mt-4 grid grid-cols-4 gap-2">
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
          <div className={`${bar} mt-8 h-6 w-36`} />
          <ul className="mt-2 divide-y divide-border">
            {[0, 1].map((line) => (
              <li key={line} className="flex gap-4 py-4">
                <div className="brilho size-[90px] shrink-0 rounded-[20px]" />
                <div className="min-w-0 flex-1 pt-1">
                  <div className={`${bar} h-5 ${line === 1 ? "w-2/5" : "w-3/5"}`} />
                  <div className={`${bar} mt-2.5 h-4 w-2/5`} />
                  <div className={`${bar} mt-3 h-4 w-4/5`} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <NavSkeleton active="buscar" />
    </div>
  );
}
