import { House, ReceiptText, Search, User } from "lucide-react";

const bar = "brilho rounded-full";
const greenBar = "brilho-no-verde rounded-full";

const tabs = [
  { name: "Início", icon: House },
  { name: "Buscar", icon: Search },
  { name: "Pedidos", icon: ReceiptText },
  { name: "Perfil", icon: User },
];

/**
 * Polimento 47 (pedido do dono, 26/12/2026): the Pedidos screen while the banco answers (opened
 * directly or reloaded), in place of "Carregando…", as the store, the bag and the order page do.
 * The title, a green card and the lines of the earlier orders, in light shapes with a shine.
 */
export function OrdersSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-pedidos=""
      className="mx-auto min-h-screen w-full max-w-[480px] bg-background px-5 pb-28"
    >
      <span className="sr-only">Carregando…</span>
      <div aria-hidden>
        <p className="pt-6 text-[28px] font-bold">Pedidos</p>

        <div className="mt-4 rounded-[28px] bg-brand p-5">
          <div className="pt-1 pb-5">
            <div className={`${greenBar} h-6 w-3/5`} />
            <div className={`${greenBar} mt-2 h-4 w-2/5`} />
            {/* Polimento 50: the small bar of the steps. */}
            <div className={`${greenBar} mt-4 h-1.5 w-full`} />
            <div className={`${greenBar} mt-2 h-3 w-full`} />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-brand-mid pt-4">
            <div className="min-w-0 flex-1">
              <div className={`${greenBar} h-[18px] w-1/2`} />
              <div className={`${greenBar} mt-2 h-4 w-2/5`} />
            </div>
            <div className="h-[46px] w-[124px] shrink-0 rounded-full bg-card/90" />
          </div>
        </div>

        <p className="mt-9 text-xl font-bold">Anteriores</p>
        <ul className="mt-1 divide-y divide-border">
          {[0, 1, 2].map((line) => (
            <li key={line} className="py-4">
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3.5">
                <div className="brilho size-16 rounded-[16px]" />
                <div>
                  <div className={`${bar} h-[18px] ${line === 1 ? "w-2/5" : "w-1/2"}`} />
                  <div className={`${bar} mt-2 h-4 w-3/5`} />
                  <div className={`${bar} mt-2 h-4 ${line === 2 ? "w-1/2" : "w-4/5"}`} />
                </div>
              </div>
              <div className="mt-1 flex items-center justify-between pl-[78px]">
                <div className={`${bar} h-5 w-20`} />
                <div className="brilho h-11 w-[96px] rounded-full" />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div
        aria-hidden
        className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        {tabs.map(({ name, icon: Icon }) => {
          const current = name === "Pedidos";
          return (
            <span
              key={name}
              className={`flex flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
            >
              <span
                className={`flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
              >
                <Icon className="size-[22px]" strokeWidth={2} />
              </span>
              {name}
            </span>
          );
        })}
      </div>
    </div>
  );
}
