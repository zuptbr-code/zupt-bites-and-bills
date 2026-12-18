import { Link } from "@tanstack/react-router";
import { House, ReceiptText, Search, User } from "lucide-react";
import type { ReactNode } from "react";

type Tab = "inicio" | "buscar" | "pedidos" | "perfil";

const tabs = [
  { id: "inicio", to: "/", name: "Início", icon: House },
  { id: "buscar", to: "/buscar", name: "Buscar", icon: Search },
  { id: "pedidos", to: "/pedidos", name: "Pedidos", icon: ReceiptText },
  { id: "perfil", to: "/perfil", name: "Perfil", icon: User },
] as const;

/** The fixed menu at the bottom. `children` sit right above it (the bag bar). */
export function BottomNav({
  active,
  onHome,
  children,
}: {
  active: Tab;
  onHome?: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2">
      {children}
      <nav
        aria-label="Menu principal"
        className="grid grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]"
      >
        {tabs.map(({ id, to, name, icon: Icon }) => {
          const current = id === active;
          return (
            <Link
              key={id}
              to={to}
              {...(current ? { "aria-current": "page" as const } : {})}
              {...(id === "inicio" && onHome ? { onClick: onHome } : {})}
              className={`flex flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
            >
              <span
                className={`flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
              >
                <Icon className="size-[22px]" strokeWidth={2} />
              </span>
              {name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
