import { House, ReceiptText, Search, User } from "lucide-react";

type Tab = "inicio" | "buscar" | "pedidos" | "perfil";

const tabs = [
  { id: "inicio", name: "Início", icon: House },
  { id: "buscar", name: "Buscar", icon: Search },
  { id: "pedidos", name: "Pedidos", icon: ReceiptText },
  { id: "perfil", name: "Perfil", icon: User },
] as const;

/**
 * Plano de polimento, Etapa T2 (27/12/2026): the menu at the bottom, already in its place while a
 * screen of the customer waits for the banco. Only a drawing (the real menu comes with the
 * screen), the same as the one of Pedidos while it waits (Polimento 47).
 */
export function NavSkeleton({ active, storeMode = false }: { active: Tab; storeMode?: boolean }) {
  // Ajuste do teste no celular (a): in the store mode, the menu has no "Buscar", like the real one
  // (Etapa 115, `bottomTabsOf`).
  const shown = storeMode ? tabs.filter((tab) => tab.id !== "buscar") : tabs;
  return (
    <div
      aria-hidden
      className={`fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 ${storeMode ? "grid-cols-3" : "grid-cols-4"} border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]`}
    >
      {shown.map(({ id, name, icon: Icon }) => {
        const current = id === active;
        return (
          <span
            key={id}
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
  );
}
