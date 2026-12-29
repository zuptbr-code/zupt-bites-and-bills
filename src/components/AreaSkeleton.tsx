import {
  ArrowLeft,
  Ban,
  ClipboardList,
  LayoutDashboard,
  Menu,
  MessageCircleWarning,
  Package,
  Settings,
  Star,
  Store as StoreIcon,
  User,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ZuptLogo } from "@/components/ZuptLogo";
import type { CourierTab, PanelTab, Sketch } from "@/lib/esboco";

const bar = "brilho rounded-full";
const greenBar = "brilho-no-verde rounded-full";

const panelTabs: { id: PanelTab; name: string; icon: LucideIcon }[] = [
  { id: "pedidos", name: "Pedidos", icon: ClipboardList },
  { id: "itens", name: "Itens", icon: UtensilsCrossed },
  { id: "vendas", name: "Financeiro", icon: Wallet },
  { id: "dados", name: "Configurações", icon: Settings },
];
const zuptTabs: { name: string; icon: LucideIcon }[] = [
  { name: "Visão geral", icon: LayoutDashboard },
  { name: "Lojas", icon: StoreIcon },
  { name: "Pedidos", icon: ClipboardList },
  { name: "Problemas", icon: MessageCircleWarning },
  { name: "Avaliações", icon: Star },
  { name: "Bloqueados", icon: Ban },
  { name: "Financeiro", icon: Wallet },
  { name: "Configurações", icon: Settings },
];
const courierTabs: { id: CourierTab; name: string; icon: LucideIcon }[] = [
  { id: "entregas", name: "Entregas", icon: Package },
  { id: "ganhos", name: "Ganhos", icon: Wallet },
  { id: "lojas", name: "Lojas", icon: StoreIcon },
  { id: "conta", name: "Conta", icon: User },
];

/**
 * Plano de polimento, Etapa T4 (27/12/2026): the Painel da loja, the Painel da Zupt and the
 * courier app while the banco answers, in place of "Carregando…" (see `sketchOf`). On the
 * computer (1024 px or wider, as the panels), the green menu on the left and light blocks in the
 * middle; on the phone, the title and the menu below (or the Menu button of the Painel da Zupt).
 * Only a drawing: the real menus come with the screen.
 */
export function AreaSkeleton({ sketch }: { sketch: Sketch }) {
  if (sketch.kind === "entregador") return <CourierSkeleton sketch={sketch} />;
  if (sketch.kind !== "painel" && sketch.kind !== "zupt") return null;
  const panel = sketch.kind === "painel";
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-painel={panel ? "loja" : "zupt"}
      className="min-h-screen bg-card lg:bg-background"
    >
      <span className="sr-only">Carregando…</span>
      <div aria-hidden>
        <div
          className={`fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-brand text-brand-foreground ${panel ? "md:flex" : "lg:flex"}`}
        >
          <div className="flex items-center gap-3 px-6 pt-7 pb-5">
            <ZuptLogo className="h-8 w-auto" />
            <span className="text-[15px] leading-tight font-semibold">
              {panel ? "Painel da loja" : "Painel da Zupz"}
            </span>
          </div>
          <div className="space-y-1 px-3">
            {panel && (
              <div className="flex items-center gap-3 px-3 pb-4">
                <div className="brilho-no-verde size-11 shrink-0 rounded-[14px]" />
                <div className={`${greenBar} h-4 w-28`} />
              </div>
            )}
            {(panel ? panelTabs : zuptTabs).map(({ name, icon: Icon }) => (
              <span
                key={name}
                className="flex h-12 items-center gap-3 rounded-2xl px-4 text-base font-medium"
              >
                <Icon className="size-[22px] shrink-0" strokeWidth={2} />
                {name}
              </span>
            ))}
          </div>
        </div>
        <div className={panel ? "md:pl-64" : "lg:pl-64"}>
          <div className="mx-auto w-full max-w-[480px] pb-32 lg:max-w-[1280px] lg:px-8 lg:py-8">
            <div className="flex items-center gap-3 px-5 pt-[18px] pb-3 lg:px-0 lg:pt-0 lg:pb-6">
              {panel && !sketch.tab && (
                <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand/45 lg:hidden">
                  <ArrowLeft className="size-5" strokeWidth={2.25} />
                </span>
              )}
              {sketch.title ? (
                <p className="min-w-0 flex-1 truncate text-2xl leading-tight font-bold lg:text-[28px]">
                  {sketch.title}
                </p>
              ) : (
                <div className="min-w-0 flex-1">
                  <div className={`${bar} h-6 w-44`} />
                </div>
              )}
              {!panel && (
                <span className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-tint-mint px-4 text-base font-semibold text-brand lg:hidden">
                  <Menu className="size-5" strokeWidth={2.25} />
                  Menu
                </span>
              )}
            </div>
            <div className="space-y-3 px-5 lg:grid lg:grid-cols-3 lg:gap-4 lg:space-y-0 lg:px-0">
              {[0, 1, 2, 3, 4, 5].map((line) => (
                <div
                  key={line}
                  className={`rounded-3xl bg-background p-4 lg:bg-card ${line > 3 ? "max-lg:hidden" : ""}`}
                >
                  <div className={`${bar} h-5 ${line % 2 ? "w-2/5" : "w-3/5"}`} />
                  <div className={`${bar} mt-2.5 h-4 ${line === 2 ? "w-3/5" : "w-4/5"}`} />
                  <div className={`${bar} mt-2.5 h-4 w-1/3`} />
                </div>
              ))}
            </div>
          </div>
        </div>
        {panel && sketch.tab && (
          <div className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:hidden">
            {panelTabs.map(({ id, name, icon: Icon }) => (
              <TabDrawing key={id} name={name} icon={Icon} current={id === sketch.tab} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CourierSkeleton({ sketch }: { sketch: Extract<Sketch, { kind: "entregador" }> }) {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-entregador=""
      className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32"
    >
      <span className="sr-only">Carregando…</span>
      <div aria-hidden>
        <div className="flex items-center gap-3 px-5 pt-[18px] pb-3">
          {sketch.back && (
            <span className="flex size-[46px] shrink-0 items-center justify-center rounded-full bg-tint-mint text-brand/45">
              <ArrowLeft className="size-5" strokeWidth={2.25} />
            </span>
          )}
          {sketch.title ? (
            <p className="min-w-0 truncate text-2xl leading-tight font-bold">{sketch.title}</p>
          ) : (
            <div className={`${bar} h-6 w-40`} />
          )}
        </div>
        <div className="mt-2 space-y-3 px-5">
          {[0, 1, 2].map((line) => (
            <div key={line} className="rounded-3xl bg-background p-4">
              <div className={`${bar} h-5 ${line % 2 ? "w-2/5" : "w-3/5"}`} />
              <div className={`${bar} mt-2.5 h-4 w-4/5`} />
              <div className="brilho mt-4 h-12 rounded-full" />
            </div>
          ))}
        </div>
        <div className="fixed bottom-0 left-1/2 z-20 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t border-border bg-card px-2 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          {courierTabs.map(({ id, name, icon: Icon }) => (
            <TabDrawing key={id} name={name} icon={Icon} current={id === sketch.tab} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TabDrawing({
  name,
  icon: Icon,
  current,
}: {
  name: string;
  icon: LucideIcon;
  current: boolean;
}) {
  return (
    <span
      className={`flex min-w-0 flex-col items-center gap-1 text-xs ${current ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}
    >
      <span
        className={`flex h-[30px] w-14 items-center justify-center rounded-full ${current ? "bg-tint-mint text-brand" : ""}`}
      >
        <Icon className="size-[22px]" strokeWidth={2} />
      </span>
      {name}
    </span>
  );
}
