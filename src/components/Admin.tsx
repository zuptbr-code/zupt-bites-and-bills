import { clockNow } from "@/lib/clock";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, Navigate, useNavigate } from "@tanstack/react-router";
import {
  Ban,
  ChevronRight,
  ClipboardList,
  Download,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircleWarning,
  Settings,
  Star,
  Store as StoreIcon,
  Wallet,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";

import { useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { formatBRL } from "@/lib/cart";
import {
  closingStatusName,
  informedClosings,
  type ChartPoint,
  type ClosingStatus,
  type LedgerPoint,
} from "@/lib/finance";
import { useCityRows } from "@/components/useCities";
import { ZuptLogo } from "@/components/ZuptLogo";
import { LIST_PAGE, orderWhen, statusNames, unansweredCount, type StoreStatus } from "@/lib/admin";
import { getStore } from "@/lib/catalog";
import { cityLabel, type City } from "@/lib/cidades";
import { dayKey, statusName, type Order, type OrderStatus } from "@/lib/orders";

const adminTabs = [
  { id: "visao-geral", to: "/admin", name: "Visão geral", icon: LayoutDashboard },
  { id: "lojas", to: "/admin/lojas", name: "Lojas", icon: StoreIcon },
  // Etapa 111: the cities where the Zupz works; only in a banco that has the cities.
  { id: "cidades", to: "/admin/cidades", name: "Cidades", icon: MapPin },
  { id: "pedidos", to: "/admin/pedidos", name: "Pedidos", icon: ClipboardList },
  { id: "problemas", to: "/admin/problemas", name: "Problemas", icon: MessageCircleWarning },
  { id: "avaliacoes", to: "/admin/avaliacoes", name: "Avaliações", icon: Star },
  // Polimento 65: the customers the Zupt blocked at every store, with Desbloquear.
  { id: "bloqueados", to: "/admin/bloqueados", name: "Bloqueados", icon: Ban },
] as const;

// Each option enters with its screen (seção 14.7, never "Em breve"): Resumo in Etapa 19,
// Comissões and Configurações in Etapa 20, Lançamentos in Etapa 21.
const financeTabs = [
  { id: "financeiro", to: "/admin/financeiro", name: "Resumo" },
  { id: "comissoes", to: "/admin/financeiro/comissoes", name: "Comissões" },
  { id: "lancamentos", to: "/admin/financeiro/lancamentos", name: "Lançamentos" },
] as const;

const settingsTab = {
  id: "configuracoes",
  to: "/admin/configuracoes",
  name: "Configurações",
  icon: Settings,
} as const;

export type AdminTab =
  (typeof adminTabs)[number]["id"] | (typeof financeTabs)[number]["id"] | typeof settingsTab.id;

/**
 * The menu of the Painel da Zupt (seção 14.4): logo and area name on top, the options with
 * their dots (Lojas: stores waiting for approval; Problemas: problems with no answer), and
 * "Dono da Zupt" with Sair at the foot. Fixed on the left on the computer; on the phone it
 * opens over the screen from the Menu button.
 */
function AdminMenu({ active, onPick }: { active: AdminTab; onPick?: () => void }) {
  const { catalog, orders, closings, ownerSignOut } = useApp();
  const navigate = useNavigate();
  const financeId = useId();
  const waiting = catalog.stores.filter((store) => store.status === "aguardando").length;
  const unanswered = unansweredCount(orders);
  const informed = informedClosings(closings).length;
  // Cidades shows only when the banco has the cities (the banco de verdade gets them in Etapa 113).
  const cities = useCityRows("dono").answer;
  const tabs = adminTabs.filter(
    (tab) => tab.id !== "cidades" || Array.isArray(cities) || active === "cidades",
  );
  const badge: Partial<Record<AdminTab, { count: number; label: string }>> = {
    lojas: {
      count: waiting,
      label:
        waiting === 1 ? "1 loja aguardando aprovação" : `${waiting} lojas aguardando aprovação`,
    },
    problemas: {
      count: unanswered,
      label: unanswered === 1 ? "1 problema sem resposta" : `${unanswered} problemas sem resposta`,
    },
    comissoes: {
      count: informed,
      label: informed === 1 ? "1 pagamento informado" : `${informed} pagamentos informados`,
    },
  };
  const option = (
    { id, to, name }: { id: AdminTab; to: string; name: string },
    icon: ReactNode,
    inside = false,
  ) => {
    const current = id === active;
    const count = badge[id]?.count ?? 0;
    return (
      <Link
        key={id}
        to={to}
        // Only the open screen is "current" (the router would also mark Visão geral, the
        // start of every address of the panel).
        activeOptions={{ exact: true, includeSearch: false }}
        onClick={onPick}
        {...(current ? { "aria-current": "page" as const } : {})}
        {...(count > 0 ? { "aria-label": `${name}, ${badge[id]?.label}` } : {})}
        className={`flex items-center gap-3 rounded-2xl text-base ${inside ? "h-11 pr-4 pl-[50px]" : "h-12 px-4"} ${current ? "bg-brand-soft font-bold" : "font-medium"}`}
      >
        {icon}
        <span className="flex-1">{name}</span>
        {count > 0 && (
          <span
            aria-hidden
            className="flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-sm font-bold text-primary-foreground"
          >
            {count}
          </span>
        )}
      </Link>
    );
  };
  return (
    <div className="flex h-full flex-col bg-brand text-brand-foreground">
      <div className="flex items-center gap-3 px-6 pt-7 pb-6">
        <ZuptLogo className="h-8 w-auto" />
        <span className="text-[15px] leading-tight font-semibold">Painel da Zupz</span>
      </div>
      <nav aria-label="Menu do Painel da Zupz" className="flex-1 space-y-1 overflow-y-auto px-3">
        {tabs.map(({ icon: Icon, ...tab }) =>
          option(tab, <Icon className="size-[22px] shrink-0" strokeWidth={2} />),
        )}
        {/* Financeiro: Resumo and Comissões inside (seção 14.7). */}
        <div role="group" aria-labelledby={financeId}>
          <p id={financeId} className="flex h-12 items-center gap-3 px-4 text-base font-medium">
            <Wallet className="size-[22px] shrink-0" strokeWidth={2} />
            Financeiro
          </p>
          <div className="space-y-1">{financeTabs.map((tab) => option(tab, null, true))}</div>
        </div>
        {option(settingsTab, <Settings className="size-[22px] shrink-0" strokeWidth={2} />)}
      </nav>
      <div className="border-t border-brand-soft px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <p className="text-[15px] font-semibold">Dono da Zupz</p>
        <button
          type="button"
          onClick={() => {
            onPick?.();
            // Leave first, so the screen does not ask to sign in again on the way out.
            void navigate({ to: "/admin/entrar" }).then(ownerSignOut);
          }}
          className="mt-2 flex h-11 items-center gap-3 text-base font-semibold"
        >
          <LogOut className="size-5" strokeWidth={2} />
          Sair
        </button>
      </div>
    </div>
  );
}

/** The Menu button of the phone: the same menu, over the screen (seção 14.4). */
function MenuButton({ active }: { active: AdminTab }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-tint-mint px-4 text-base font-semibold text-brand">
        <Menu className="size-5" strokeWidth={2.25} />
        Menu
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] outline-hidden data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <AdminMenu active={active} onPick={() => setOpen(false)} />
          <Dialog.Close
            aria-label="Fechar o menu"
            className="absolute top-6 right-3 flex size-10 items-center justify-center rounded-full text-brand-foreground"
          >
            <X className="size-5" strokeWidth={2.25} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * The frame of every screen of the Painel da Zupt (Etapa 18, seção 14.4). Computer (1024 px
 * or wider): the menu fixed on the left and the screen using the width, up to 1280 px. Phone:
 * a bar on top with the title and the Menu button. `back` is the Voltar of a detail screen.
 */
export function AdminLayout({
  active,
  title,
  back,
  children,
}: {
  active: AdminTab;
  title: string;
  back?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-card lg:bg-background">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 lg:block">
        <AdminMenu active={active} />
      </aside>
      <div className="lg:pl-64">
        <div className="mx-auto w-full max-w-[480px] pb-12 lg:max-w-[1280px] lg:px-8 lg:pt-8">
          <header className="sticky top-[env(safe-area-inset-top)] z-10 flex items-center gap-3 bg-card px-5 pt-[18px] pb-3 lg:static lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-6">
            {back}
            <h1 className="min-w-0 flex-1 truncate text-2xl font-bold lg:text-[28px]">{title}</h1>
            <div className="lg:hidden">
              <MenuButton active={active} />
            </div>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * A part of a screen: a rounded card on the computer (seção 14.4); on the phone the content
 * keeps today's look. `action` sits on the right of the title (for example "Ver todos").
 */
export function PanelCard({
  title,
  action,
  children,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      {...(title ? { "aria-labelledby": id } : {})}
      className="px-5 lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-6"
    >
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && (
            <h2 id={id} className="text-xl font-bold">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/**
 * A highlighted number: the name small on top, the number big below (seção 14.4). On the
 * phone the name and the number share one line, so long values fit at 320 px.
 */
export function StatCard({
  label,
  value,
  note,
  strong = false,
}: {
  label: string;
  value: string;
  /** A small line under the number (for example the value of the cancelled orders). */
  note?: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-3xl px-[18px] py-3.5 lg:block lg:py-[18px] ${strong ? "border border-transparent bg-tint-mint" : "border border-border bg-card"}`}
    >
      <p className="text-sm text-muted-foreground lg:text-[15px]">{label}</p>
      <p
        className={`leading-tight font-extrabold whitespace-nowrap lg:mt-1 ${strong ? "text-2xl lg:text-[32px]" : "text-xl lg:text-[26px]"}`}
      >
        {value}
        {note && (
          <span className="block text-sm font-semibold text-muted-foreground lg:mt-1 lg:text-[15px]">
            {note}
          </span>
        )}
      </p>
    </div>
  );
}

/**
 * Bar chart of Vendido em itens (telas 40 and 50): one bar a day or a month, in `brand`.
 * Passing the mouse over a bar, tapping it or reaching it with the keyboard shows the day (or
 * month) and the value. With few bars they keep a bar's width, side by side in the middle.
 */
export function SalesChart({ points }: { points: ChartPoint[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((one) => one.itemsCents));
  const align = (index: number) =>
    index < 4 && index < points.length / 2
      ? "left-0"
      : index > points.length - 5
        ? "right-0"
        : "left-1/2 -translate-x-1/2";
  const first = points[0];
  const last = points.at(-1);
  return (
    <div>
      <div className="pt-14">
        <div
          className="flex h-44 items-end justify-center gap-[2px] border-b border-border lg:h-56"
          onMouseLeave={() => setPicked(null)}
        >
          {points.map((one, index) => (
            <div key={one.key} className="relative flex h-full max-w-16 min-w-0 flex-1 items-end">
              {picked === index && (
                <div
                  role="status"
                  className={`pointer-events-none absolute -top-14 z-10 rounded-xl bg-foreground px-3 py-1.5 text-sm whitespace-nowrap text-card ${align(index)}`}
                >
                  <span className="block">{one.label}</span>
                  <span className="block font-bold">{formatBRL(one.itemsCents)}</span>
                </div>
              )}
              <button
                type="button"
                aria-label={`${one.label}: ${formatBRL(one.itemsCents)}`}
                onMouseEnter={() => setPicked(index)}
                onFocus={() => setPicked(index)}
                onBlur={() => setPicked(null)}
                onClick={() => setPicked(index)}
                className="flex h-full w-full items-end"
              >
                <span
                  className={`block w-full rounded-t-[4px] ${picked === index ? "bg-brand-mid" : "bg-brand"}`}
                  style={{
                    height:
                      one.itemsCents > 0 ? `${Math.max(2, (one.itemsCents / max) * 100)}%` : "0",
                  }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div
        className={`mt-2 flex text-sm text-muted-foreground ${points.length > 1 ? "justify-between" : "justify-center"}`}
      >
        <span>{first?.short}</span>
        {last && last !== first && <span>{last.short}</span>}
      </div>
    </div>
  );
}

/**
 * Entradas e saídas of 6 months (tela 53): two bars a month, Entradas in `brand` and Saídas in
 * `sun` (seção 14.4), with the legend on top. Passing the mouse, tapping or reaching a month with the
 * keyboard shows the month with both values.
 */
export function LedgerChart({ points }: { points: LedgerPoint[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const max = Math.max(1, ...points.flatMap((one) => [one.inCents, one.outCents]));
  const height = (cents: number) => (cents > 0 ? `${Math.max(2, (cents / max) * 100)}%` : "0");
  const align = (index: number) =>
    index < 2 ? "left-0" : index > points.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2";
  return (
    <div>
      <ul aria-label="Legenda" className="flex gap-5 text-[15px]">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-[3px] bg-brand" />
          Entradas
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-[3px] bg-sun" />
          Saídas
        </li>
      </ul>
      <div className="pt-[4.5rem]">
        <div
          className="flex h-44 items-end gap-3 border-b border-border lg:h-56 lg:gap-6"
          onMouseLeave={() => setPicked(null)}
        >
          {points.map((one, index) => (
            <div key={one.key} className="relative flex h-full min-w-0 flex-1 items-end">
              {picked === index && (
                <div
                  role="status"
                  className={`pointer-events-none absolute -top-[4.5rem] z-10 rounded-xl bg-foreground px-3 py-1.5 text-sm whitespace-nowrap text-card ${align(index)}`}
                >
                  <span className="block">{one.label}</span>
                  <span className="block font-bold">Entradas {formatBRL(one.inCents)}</span>
                  <span className="block font-bold">Saídas {formatBRL(one.outCents)}</span>
                </div>
              )}
              <button
                type="button"
                aria-label={`${one.label}: entradas ${formatBRL(one.inCents)}, saídas ${formatBRL(one.outCents)}`}
                onMouseEnter={() => setPicked(index)}
                onFocus={() => setPicked(index)}
                onBlur={() => setPicked(null)}
                onClick={() => setPicked(index)}
                className={`flex h-full w-full items-end justify-center gap-[2px] rounded-t-md ${picked === index ? "bg-background" : ""}`}
              >
                <span
                  className="block w-full max-w-8 rounded-t-[4px] bg-brand"
                  style={{ height: height(one.inCents) }}
                />
                <span
                  className="block w-full max-w-8 rounded-t-[4px] bg-sun"
                  style={{ height: height(one.outCents) }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex gap-3 text-sm text-muted-foreground lg:gap-6">
        {points.map((one) => (
          <span key={one.key} className="min-w-0 flex-1 text-center">
            {one.short}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * A table of the computer (seção 14.4): header in muted-foreground, rows split by the border.
 * Clicking anywhere on a row opens the detail; the first cell holds the real link, for the
 * keyboard. Below 1024 px the screens show their card lists instead.
 */
export function AdminTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  open,
}: {
  label: string;
  columns: { name: string; cell: (row: Row) => ReactNode; end?: boolean }[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** What a click on the row opens; without it the row only shows (Comissões has buttons). */
  open?: (row: Row) => void;
}) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table aria-label={label} className="w-full text-left text-[15px]">
        <thead>
          <tr className="border-b border-border text-sm text-muted-foreground">
            {columns.map((column) => (
              <th
                key={column.name}
                scope="col"
                className={`px-3 py-3 font-semibold whitespace-nowrap first:pl-0 last:pr-0 ${column.end ? "text-right" : ""}`}
              >
                {column.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              {...(open
                ? {
                    onClick: (event: ReactMouseEvent) => {
                      if ((event.target as HTMLElement).closest("a, button")) return;
                      open(row);
                    },
                  }
                : {})}
              className={`border-b border-border last:border-b-0 ${open ? "cursor-pointer hover:bg-background" : ""}`}
            >
              {columns.map((column) => (
                <td
                  key={column.name}
                  className={`px-3 py-3 align-middle first:pl-0 last:pr-0 ${column.end ? "text-right whitespace-nowrap" : ""}`}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** "Loja": Todas or one store, above the tables (Pedidos). */
export function StoreSelect({
  stores,
  value,
  onPick,
}: {
  stores: { slug: string; name: string }[];
  value: string;
  onPick: (slug: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-[15px] font-bold">
        Loja
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onPick(event.target.value)}
        className={`mt-2 h-[58px] w-full px-5 ${boxClass}`}
      >
        <option value="">Todas</option>
        {stores.map((store) => (
          <option key={store.slug} value={store.slug}>
            {store.name}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * Etapa 113: "Cidade" above the tables (Lojas, Pedidos and Financeiro), only with the rule of the
 * cities on: "Todas as cidades" or one city that has stores.
 */
export function CitySelect({
  cities,
  value,
  onPick,
}: {
  cities: readonly City[];
  value: number | null;
  onPick: (code: number | null) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-[15px] font-bold">
        Cidade
      </label>
      <select
        id={id}
        value={value === null ? "" : String(value)}
        onChange={(event) => onPick(event.target.value ? Number(event.target.value) : null)}
        className={`mt-2 h-[58px] w-full px-5 ${boxClass}`}
      >
        <option value="">Todas as cidades</option>
        {cities.map((city) => (
          <option key={city.code} value={city.code}>
            {cityLabel(city)}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Etapa 113: Lojas, Pedidos and Financeiro while the cities load (a city in the address). */
export function CityLoading() {
  return (
    <p role="status" className="pt-14 text-center text-base text-muted-foreground">
      Carregando as cidades…
    </p>
  );
}

/**
 * Only the owner enters the Painel da Zupt, with its own account (Etapa 16). Outside it, every
 * screen opens Entrar (dono), which comes back to the screen that was opening.
 */
export function AdminGate({ back, children }: { back: string; children: ReactNode }) {
  const { ready, isOwner } = useApp();
  if (!ready) return <div className="min-h-screen bg-card lg:bg-background" />;
  if (isOwner) return <>{children}</>;
  return <Navigate to="/admin/entrar" search={{ volta: back }} replace />;
}

/** The store's situation: green for Aprovada, pink for what needs attention (seção 3.1). */
export function StatusChip({ status }: { status: StoreStatus }) {
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-sm font-semibold ${status === "aprovada" ? "bg-tint-mint text-brand" : "bg-tint-pink text-secondary-foreground"}`}
    >
      {statusNames[status]}
    </span>
  );
}

/** Etapa 111: the mark of a store's city (not liberated, paused or not in the list). */
export function CityTagChip({ tag }: { tag: string }) {
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-sm font-semibold whitespace-nowrap ${tag === "Cidade pausada" ? "bg-tint-cream text-foreground" : "bg-tint-pink text-secondary-foreground"}`}
    >
      {tag}
    </span>
  );
}

/** Etapa 114 (docs/plano-so-pelo-link.md): the mark of a store with "Loja só pelo link" on. */
export function LinkOnlyChip() {
  return (
    <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-muted px-3 text-sm font-semibold whitespace-nowrap text-foreground">
      Só pelo link
    </span>
  );
}

const closingChipClass: Record<ClosingStatus, string> = {
  "em-aberto": "bg-muted text-foreground",
  "a-pagar": "bg-tint-cream text-foreground",
  vencida: "bg-tint-pink text-secondary-foreground",
  paga: "bg-tint-mint text-brand",
};

/** The situation of a commission closing (Etapa 20): green when paid, pink when overdue. */
export function ClosingChip({ status }: { status: ClosingStatus }) {
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-sm font-semibold whitespace-nowrap ${closingChipClass[status]}`}
    >
      {closingStatusName[status]}
    </span>
  );
}

/** The filter buttons on top of Lojas, Pedidos and Problemas, each with its count. */
export function FilterChips<Id extends string>({
  options,
  value,
  onPick,
  label = "Filtros",
}: {
  options: { id: Id; name: string; count?: number }[];
  value: Id;
  onPick: (id: Id) => void;
  label?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  // On the phone the row scrolls sideways: the chosen one is always in sight (Etapa 19).
  useEffect(() => {
    const box = row.current;
    const on = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!box || !on) return;
    const left = on.offsetLeft - box.offsetLeft;
    if (left < box.scrollLeft || left + on.offsetWidth > box.scrollLeft + box.clientWidth) {
      box.scrollLeft = left + on.offsetWidth - box.clientWidth + 20;
    }
  }, [value]);
  return (
    <div
      ref={row}
      role="group"
      aria-label={label}
      className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:flex-wrap lg:px-0"
    >
      {options.map((one) => {
        const on = one.id === value;
        return (
          <button
            key={one.id}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(one.id)}
            className={`h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold whitespace-nowrap ${on ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}
          >
            {one.count === undefined ? one.name : `${one.name} (${one.count})`}
          </button>
        );
      })}
    </div>
  );
}

/** The order's step, with the words of seção 4 ("Aguardando a loja", "Entregue"...). */
export function OrderStatusChip({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-tint-mint px-3 text-sm font-semibold whitespace-nowrap text-brand">
      {statusName[status]}
    </span>
  );
}

/** The order cards of the phone (Pedidos and Últimos pedidos), as before Etapa 18. */
export function OrderCards({ orders }: { orders: Order[] }) {
  const { catalog } = useApp();
  const today = dayKey(clockNow());
  return (
    <ul className="divide-y divide-border lg:hidden">
      {orders.map((order) => (
        <li key={order.number}>
          <Link
            to="/admin/pedidos/$numero"
            params={{ numero: order.number }}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4"
          >
            <span className="min-w-0 leading-snug">
              <span className="block truncate text-[17px] font-bold">
                Pedido {order.number}
                <span className="font-medium text-muted-foreground">
                  {" "}
                  · {orderWhen(order, today)}
                </span>
              </span>
              <span className="block truncate text-[15px] text-muted-foreground">
                {getStore(order.storeSlug, catalog)?.name ?? "Loja"} ·{" "}
                {order.customer?.name ?? "Cliente"}
              </span>
              <span className="mt-1.5 flex flex-wrap items-center gap-2">
                <OrderStatusChip status={order.status} />
                <span className="text-[15px] font-bold">{formatBRL(order.totalCents)}</span>
              </span>
            </span>
            <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Baixar planilha (Etapa 19): the .csv of what the screen shows (seção 14.8). */
export function DownloadButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-border px-5 text-base font-bold lg:w-fit"
    >
      <Download className="size-5" strokeWidth={2.25} />
      Baixar planilha
    </button>
  );
}

/** Empty list of the Painel da Zupt ("Nenhuma loja aqui.", "Nenhum pedido aqui."...). */
export function EmptyList({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center pt-14 text-center">
      <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
        {icon}
      </span>
      <h2 className="mt-5 text-[22px] font-bold">{text}</h2>
    </div>
  );
}

/** Etapa 54: the button under a long list of the Painel da Zupt (see `useListPage`). */
export function ShowMore({ page }: { page: { left: number; more: () => void } }) {
  if (page.left === 0) return null;
  return (
    <button
      type="button"
      onClick={page.more}
      className="mx-auto mt-4 flex h-12 items-center rounded-full border border-border bg-card px-6 text-base font-bold"
    >
      Mostrar mais ({page.left})
    </button>
  );
}
