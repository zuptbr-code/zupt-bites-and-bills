import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  ClipboardList,
  Eye,
  Link2,
  Phone,
  QrCode,
  Store as StoreIcon,
  Wallet,
} from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import {
  AdminGate,
  AdminLayout,
  AdminTable,
  CityTagChip,
  ClosingChip,
  PanelCard,
  StatusChip,
} from "@/components/Admin";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { appDialogClass, appQuietButtonClass, useApp } from "@/components/AppProvider";
import { categories } from "@/components/categories";
import { CallDialog } from "@/components/Chat";
import { boxClass } from "@/components/Field";
import { Picture } from "@/components/Picture";
import { BackIcon, backButtonClass } from "@/components/ScreenHeader";
import { useStoreCityTag } from "@/components/useCities";
import { REASON_LENGTH, checkReason, itemCount } from "@/lib/admin";
import { currentRule, ruleText, trialText, usesGeneral } from "@/lib/billing";
import { formatBRL, formatFee } from "@/lib/cart";
import { couriersOf, getStore, linkOnlyText, storeAddressLine } from "@/lib/catalog";
import { onStoreLinks, storeLinksReady } from "@/lib/catalog-db";
import { closingMonth, fullDate, ordersInPeriod, salesTotals } from "@/lib/finance";
import { pageHead } from "@/lib/head";
import { dayNames, dayText } from "@/lib/hours";
import { PREVIEW_FROM_ADMIN } from "@/lib/preview";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/admin/lojas_/$loja")({
  // The store is looked up on the screen: stores made in this tab only exist there.
  loader: ({ params }) => ({ name: getStore(params.loja)?.name }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ? `${loaderData.name} | Painel da Zupz` : "Loja | Painel da Zupz",
      "A loja vista pelo dono da Zupz.",
      true,
    ),
  component: AdminStorePage,
});

const MISSING = "Falta preencher";

/** Tela 42 — Loja (lado do dono). */
function AdminStorePage() {
  const { loja } = Route.useParams();
  return (
    <AdminGate back={`/admin/lojas/${loja}`}>
      <AdminStore slug={loja} />
    </AdminGate>
  );
}

type Ask = "nao-aprovada" | "suspensa";

const asks: Record<Ask, { title: string; text: string }> = {
  "nao-aprovada": {
    title: "Não aprovar a loja?",
    text: "A loja vê o motivo e pode pedir uma nova análise.",
  },
  suspensa: {
    title: "Suspender a loja?",
    text: "A loja fecha na hora e some para os clientes. Os pedidos em andamento continuam.",
  },
};

function AdminStore({ slug }: { slug: string }) {
  const { catalog, orders, closings, moveStoreStatus, billing, setStoreLinkAllowed } = useApp();
  // Etapa 114: only once the banco has "Loja só pelo link" (the banco de verdade gets it in the
  // Etapa 116).
  const linksReady = useSyncExternalStore(onStoreLinks, storeLinksReady, () => false);
  const navigate = useNavigate();
  const store = getStore(slug, catalog);
  const [calling, setCalling] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  // Etapa 111: Cidade não liberada, Cidade pausada or Cidade fora da lista, beside the situação.
  const cityTag = useStoreCityTag([store?.address ?? null])(store?.address ?? null);

  const back = (
    <Link to="/admin/lojas" aria-label="Voltar" className={backButtonClass}>
      <BackIcon />
    </Link>
  );

  if (!store) {
    return (
      <AdminLayout active="lojas" title="Loja não encontrada" back={back}>
        <div className="flex flex-col items-center px-8 pt-14 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
            <StoreIcon className="size-8" strokeWidth={1.75} />
          </span>
          <h2 className="mt-5 text-[22px] font-bold">Esta loja não está no Zupz.</h2>
        </div>
      </AdminLayout>
    );
  }

  // Etapa 18: the store's sales this month and since the beginning (seção 14.7, tela 42).
  const storeOrders = orders.filter((order) => order.storeSlug === slug);
  const sales: [string, ReturnType<typeof salesTotals>][] = [
    ["Este mês", salesTotals(ordersInPeriod(storeOrders, "este-mes", clockNow()))],
    ["Desde o começo", salesTotals(storeOrders)],
  ];
  const storeClosings = closings.filter((closing) => closing.storeSlug === slug);
  const info = storeInfo(store, itemCount(catalog, slug), couriersOf(slug, catalog).length);
  const mainButton =
    "flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground";
  const outlineButton =
    "flex h-[58px] w-full items-center justify-center rounded-full border-2 border-destructive text-[17px] font-bold text-destructive";

  return (
    <AdminLayout active="lojas" title={store.name} back={back}>
      <main className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <PanelCard>
          <h2 className="sr-only">Informações</h2>
          <div className="flex items-center gap-4">
            <Picture
              src={store.photo}
              alt={`Logo da ${store.name}`}
              width={72}
              height={72}
              className="size-[72px] shrink-0 rounded-[20px] object-cover"
            />
            <div className="min-w-0 leading-snug">
              <p className="truncate text-xl font-bold">{store.name}</p>
              <p className="truncate text-[15px] text-muted-foreground">{store.kind || MISSING}</p>
              <span className="mt-1 flex flex-wrap items-center gap-2">
                <StatusChip status={store.status} />
                {cityTag && <CityTagChip tag={cityTag} />}
              </span>
            </div>
          </div>
          {store.statusReason && (
            <p className="mt-3 rounded-2xl bg-tint-pink px-4 py-3 text-base text-secondary-foreground">
              Motivo: {store.statusReason}
            </p>
          )}

          <dl className="mt-4 divide-y divide-border rounded-3xl bg-background px-[18px]">
            {info.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-3 text-base">
                <dt className="shrink-0 text-muted-foreground">{label}</dt>
                <dd
                  className={`min-w-0 text-right font-bold ${value === MISSING ? "text-secondary-foreground" : ""}`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {store.hours && (
            <>
              <h3 className="mt-4 text-[17px] font-bold">Horário</h3>
              <ul aria-label="Horário" className="mt-2 rounded-3xl bg-background px-[18px] py-2">
                {store.hours.map((day, index) => (
                  <li key={dayNames[index]} className="flex justify-between gap-3 py-1.5 text-base">
                    <span className="text-muted-foreground">{dayNames[index]}</span>
                    <span className="font-semibold">{day.open ? dayText(day) : "Fechado"}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </PanelCard>

        <PanelCard>
          <section aria-labelledby="vendas-da-loja" className="rounded-3xl bg-tint-mint p-[18px]">
            <h2 id="vendas-da-loja" className="text-[17px] font-bold">
              Vendas da loja
            </h2>
            {sales.map(([period, one]) => (
              <div key={period} className="mt-3 border-t border-border pt-3 first-of-type:mt-2">
                <h3 className="text-[15px] font-bold text-muted-foreground">{period}</h3>
                <dl aria-label={period} className="mt-1.5 space-y-1.5">
                  <div className="flex justify-between text-base">
                    <dt>Pedidos entregues</dt>
                    <dd className="font-semibold">{one.delivered}</dd>
                  </div>
                  <div className="flex justify-between text-base">
                    <dt>Vendido em itens</dt>
                    <dd className="font-semibold">{formatBRL(one.itemsCents)}</dd>
                  </div>
                  <div className="flex justify-between text-base">
                    <dt>Comissão da Zupz</dt>
                    <dd className="font-bold">{formatBRL(one.zuptCents)}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </section>

          {/* Etapa 42: how the store pays the Zupt; Mudar a cobrança opens tela 67. */}
          <section
            aria-labelledby="cobranca-da-loja"
            className="mt-4 rounded-3xl bg-background p-[18px]"
          >
            <h2 id="cobranca-da-loja" className="text-[17px] font-bold">
              Cobrança
            </h2>
            <p className="mt-1.5 text-base font-semibold">
              {ruleText(currentRule(store, billing), formatBRL)}
            </p>
            <p className="text-[15px] text-muted-foreground">
              {usesGeneral(store) ? "Regra geral" : "Regra própria"}
              {trialText(store, billing, clockNow())
                ? ` · ${trialText(store, billing, clockNow())}`
                : ""}
            </p>
            <Link
              to="/admin/lojas/$loja/cobranca"
              params={{ loja: slug }}
              className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-border bg-card text-base font-bold"
            >
              <Wallet className="size-5" strokeWidth={2.25} />
              Mudar a cobrança
            </Link>
          </section>

          {/* Etapa 114 (docs/plano-so-pelo-link.md): the dono lets the store be "só pelo link";
              the store turns it on and off in its Configurações. Tirar turns it off too. */}
          {linksReady && (
            <section
              aria-labelledby="so-pelo-link"
              data-so-pelo-link
              className="mt-4 rounded-3xl bg-background p-[18px]"
            >
              <h2 id="so-pelo-link" className="text-[17px] font-bold">
                Loja só pelo link
              </h2>
              <p className="mt-1.5 text-base font-semibold">{linkOnlyText(store)}</p>
              <p className="text-[15px] text-muted-foreground">
                Só entra quem tem o link ou o QR code da loja. A loja liga e desliga nas
                Configurações dela.
              </p>
              <button
                type="button"
                onClick={() => setStoreLinkAllowed(slug, store.linkOnlyAllowed !== true)}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-border bg-card text-base font-bold"
              >
                <Link2 className="size-5" strokeWidth={2.25} />
                {store.linkOnlyAllowed === true ? "Tirar" : "Liberar"}
              </button>
            </section>
          )}

          <div className="mt-4 space-y-3">
            <Link
              to="/loja/$slug"
              params={{ slug }}
              search={{ previa: PREVIEW_FROM_ADMIN }}
              className="flex h-[58px] w-full items-center justify-center gap-2 rounded-full border-2 border-border text-[17px] font-bold"
            >
              <Eye className="size-5" strokeWidth={2.25} />
              Ver a loja
            </Link>
            {/* Etapa 75 (plano do fechamento final): the same cartaz as in the Painel da loja. */}
            <Link
              to="/admin/lojas/$loja/cartaz"
              params={{ loja: slug }}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-border text-base font-bold"
            >
              <QrCode className="size-5" strokeWidth={2.25} />
              Cartaz com QR code
            </Link>
            {store.phone && (
              <button
                type="button"
                onClick={() => setCalling(true)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
              >
                <Phone className="size-5" strokeWidth={2.25} />
                Ligar para a loja
              </button>
            )}
            <Link
              to="/admin/pedidos"
              search={{ loja: slug }}
              className="flex h-[58px] w-full items-center justify-center gap-2 rounded-full border-2 border-border text-[17px] font-bold"
            >
              <ClipboardList className="size-5" strokeWidth={2.25} />
              Pedidos da loja
            </Link>
            {store.status === "aguardando" && (
              <>
                <button
                  type="button"
                  onClick={() => moveStoreStatus(slug, "aprovada", "dono")}
                  className={mainButton}
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  onClick={() => setAsk("nao-aprovada")}
                  className={outlineButton}
                >
                  Não aprovar
                </button>
              </>
            )}
            {store.status === "aprovada" && (
              <button type="button" onClick={() => setAsk("suspensa")} className={outlineButton}>
                Suspender
              </button>
            )}
            {store.status === "suspensa" && (
              <button
                type="button"
                onClick={() => moveStoreStatus(slug, "aprovada", "dono")}
                className={mainButton}
              >
                Reativar
              </button>
            )}
          </div>
        </PanelCard>

        {/* Etapa 20: the store's closings; a row opens Comissões filtered by the store. */}
        <div className="lg:col-span-2">
          <PanelCard title="Fechamentos da loja">
            {storeClosings.length === 0 ? (
              <p className="text-base text-muted-foreground">Nenhum fechamento aqui.</p>
            ) : (
              <>
                <AdminTable
                  label="Fechamentos da loja"
                  rows={storeClosings}
                  rowKey={(closing) => closing.key}
                  open={() =>
                    void navigate({ to: "/admin/financeiro/comissoes", search: { loja: slug } })
                  }
                  columns={[
                    {
                      name: "Mês",
                      cell: (closing) => (
                        <Link
                          to="/admin/financeiro/comissoes"
                          search={{ loja: slug }}
                          className="font-bold"
                        >
                          {closingMonth(closing.month)}
                        </Link>
                      ),
                    },
                    {
                      name: "Valor",
                      end: true,
                      cell: (closing) => formatBRL(closing.totalCents),
                    },
                    { name: "Vencimento", cell: (closing) => fullDate(closing.due) },
                    {
                      name: "Situação",
                      cell: (closing) => <ClosingChip status={closing.status} />,
                    },
                  ]}
                />
                <ul className="divide-y divide-border lg:hidden">
                  {storeClosings.map((closing) => (
                    <li key={closing.key}>
                      <Link
                        to="/admin/financeiro/comissoes"
                        search={{ loja: slug }}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                      >
                        <span className="min-w-0 leading-snug">
                          <span className="block text-[17px] font-bold">
                            {closingMonth(closing.month)}
                          </span>
                          <span className="block text-[15px] text-muted-foreground">
                            {formatBRL(closing.totalCents)} · Vencimento {fullDate(closing.due)}
                          </span>
                          <span className="mt-1.5 block">
                            <ClosingChip status={closing.status} />
                          </span>
                        </span>
                        <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </PanelCard>
        </div>
      </main>

      {store.phone && (
        <CallDialog
          open={calling}
          onOpenChange={setCalling}
          title="Ligar para a loja"
          name={store.name}
          phone={store.phone}
        />
      )}

      <ReasonDialog
        ask={ask}
        onClose={() => setAsk(null)}
        onConfirm={(to, reason) => {
          if (moveStoreStatus(slug, to, "dono", reason)) setAsk(null);
        }}
      />
    </AdminLayout>
  );
}

/** What the owner sees about the store; what the store did not fill in says so. */
function storeInfo(store: Store, items: number, couriers: number): [string, string][] {
  const kind = categories.find((one) => one.id === store.category)?.name;
  // The logo and the hours show by themselves when filled in; here only when missing.
  const rows: [string, string | null][] = [
    ["Logo", store.photo ? null : MISSING],
    ["Tipo", kind ?? MISSING],
    ["Endereço", storeAddressLine(store.address) ?? MISSING],
    ["Celular", store.phone || MISSING],
    // Etapa 16: the conta de loja the store belongs to.
    ["Conta de loja", store.ownerEmail],
    ["Horário", store.hours ? null : MISSING],
    ["Tempo médio", `${store.minutes} min`],
    ["Taxa de entrega", formatFee(store.deliveryCents)],
    // Etapa 41: the bairros with their own fee, only when the store has them.
    [
      "Taxa por bairro",
      store.districtFees?.length
        ? store.districtFees.map((row) => `${row.district}: ${formatBRL(row.cents)}`).join(" · ")
        : null,
    ],
    ["Pedido mínimo", store.minOrderCents > 0 ? formatBRL(store.minOrderCents) : "Livre"],
    ["Itens", items > 0 ? String(items) : MISSING],
    ["Entregadores", couriers > 0 ? String(couriers) : MISSING],
  ];
  return rows.filter((row): row is [string, string] => row[1] !== null);
}

/** "Não aprovar" and "Suspender" always ask first, with the reason (seção 8). */
function ReasonDialog({
  ask,
  onClose,
  onConfirm,
}: {
  ask: Ask | null;
  onClose: () => void;
  onConfirm: (to: Ask, reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const shown = ask ? asks[ask] : null;

  return (
    <AlertDialog
      open={ask !== null}
      onOpenChange={(open) => {
        if (open) return;
        setReason("");
        setError(null);
        onClose();
      }}
    >
      <AlertDialogContent className={appDialogClass}>
        <AlertDialogHeader className="space-y-2 text-left">
          <AlertDialogTitle className="text-[22px] font-bold">{shown?.title}</AlertDialogTitle>
          <AlertDialogDescription className="text-base text-muted-foreground">
            {shown?.text}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div>
          <label htmlFor="motivo" className="block text-[15px] font-bold">
            Motivo
          </label>
          <textarea
            id="motivo"
            rows={3}
            maxLength={REASON_LENGTH}
            placeholder="Escreva o motivo"
            aria-invalid={error ? true : undefined}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError(null);
            }}
            className={`mt-2 block h-[108px] w-full resize-none px-4 py-3 ${boxClass}`}
          />
          {error ? (
            <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
              {error}
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {reason.length} de {REASON_LENGTH} letras
            </p>
          )}
        </div>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <button
            type="button"
            onClick={() => {
              const problem = checkReason(reason);
              if (problem) {
                setError(problem);
                return;
              }
              if (!ask) return;
              onConfirm(ask, reason);
              setReason("");
            }}
            className="h-12 rounded-full bg-destructive text-base font-bold text-destructive-foreground"
          >
            Confirmar
          </button>
          <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
