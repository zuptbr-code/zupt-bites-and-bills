// Etapa 111 (docs/plano-cidades.md, seção 4): Cidades, no Painel da Zupt. As cidades liberadas e
// pausadas, com as lojas e os pedidos de aviso de cada uma; Liberar cidade (qualquer cidade do
// Brasil, pela lista do IBGE), Pausar e Liberar de novo; as cidades ainda não liberadas que já têm
// loja ou pedidos de aviso. Nada é apagado.
import { createFileRoute } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";

import { AdminGate, AdminLayout, EmptyList, PanelCard } from "@/components/Admin";
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { CityDialog } from "@/components/CityPicker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { putCityRows, useCityList, useCityRows } from "@/components/useCities";
import { NO_CONNECTION } from "@/lib/auth";
import {
  citiesRuleOn,
  cityLabel,
  citySummaries,
  citySummaryLine,
  type City,
  type CityRow,
  type CityStatus,
  type CitySummary,
} from "@/lib/cidades";
import { loadCityCustomersDb, loadCityRequestsDb, saveCityDb } from "@/lib/cidades-db";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/admin/cidades")({
  head: () =>
    pageHead(
      "Cidades | Painel da Zupz",
      "As cidades onde o Zupz funciona: liberar e pausar cada cidade.",
      true,
    ),
  component: AdminCitiesPage,
});

/** Tela 71 — Cidades (Etapa 111). */
function AdminCitiesPage() {
  return (
    <AdminGate back="/admin/cidades">
      <AdminLayout active="cidades" title="Cidades">
        <main>
          <AdminCities />
        </main>
      </AdminLayout>
    </AdminGate>
  );
}

/** What the dono is about to do; the app asks first. */
type Ask = { city: City; status: CityStatus; again: boolean };

const rowButtonClass =
  "h-11 shrink-0 rounded-full border border-border bg-card px-4 text-base font-bold";

function AdminCities() {
  const { catalog, notify } = useApp();
  const { answer, reload } = useCityRows("dono");
  const { list, retry } = useCityList(true);
  const [requests, setRequests] = useState<Map<number, number>>(new Map());
  const [customers, setCustomers] = useState<Map<number, number>>(new Map());
  const [picking, setPicking] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadCityRequestsDb().then((counts) => {
      if (alive && counts) setRequests(counts);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Etapa 113: how many customers have an address in each city (counted in the banco).
  useEffect(() => {
    if (!Array.isArray(answer) || !Array.isArray(list)) return;
    let alive = true;
    void loadCityCustomersDb(answer, list).then((counts) => {
      if (alive && counts) setCustomers(counts);
    });
    return () => {
      alive = false;
    };
  }, [answer, list]);

  if (answer === "sem-tabela") {
    return (
      <PanelCard>
        <EmptyList
          icon={<MapPin className="size-8" strokeWidth={1.75} />}
          text="As cidades ainda não estão neste banco."
        />
        <p className="mx-auto mt-2 max-w-md text-center text-base text-muted-foreground">
          Enquanto isso, os clientes veem as lojas de todas as cidades, como hoje.
        </p>
      </PanelCard>
    );
  }
  if (answer === "erro" || list === "erro") {
    return (
      <PanelCard>
        <div role="alert" className="pt-6 text-center">
          <p className="text-base">{NO_CONNECTION}</p>
          <button
            type="button"
            onClick={() => {
              reload();
              if (list === "erro") retry();
            }}
            className={`mt-4 ${rowButtonClass} px-6`}
          >
            Tentar de novo
          </button>
        </div>
      </PanelCard>
    );
  }
  if (answer === null || list === null) {
    return (
      <PanelCard>
        <p role="status" className="pt-6 text-center text-base text-muted-foreground">
          Carregando as cidades…
        </p>
      </PanelCard>
    );
  }

  const rows = answer;
  const on = citiesRuleOn(rows);
  const { cities, others, outside } = citySummaries(
    rows,
    catalog.stores,
    requests,
    list,
    customers,
  );

  const askFor = (city: City) => {
    const row = rows.find((one) => one.code === city.code);
    if (row?.status === "liberada") {
      notify("Esta cidade já está liberada", `${cityLabel(city)} já está nas suas cidades.`);
      return;
    }
    setAsk({ city, status: "liberada", again: row?.status === "pausada" });
  };

  const save = async ({ city, status }: Ask) => {
    setSaving(true);
    const row: CityRow = { code: city.code, name: city.name, uf: city.uf, status };
    const ok = await saveCityDb(row);
    setSaving(false);
    if (!ok) {
      notify("Não deu para salvar", NO_CONNECTION);
      return;
    }
    putCityRows("dono", [...rows.filter((one) => one.code !== row.code), row]);
    reload();
  };

  return (
    <div className="space-y-6">
      <PanelCard>
        <p className="text-[15px] text-muted-foreground lg:text-base">
          {on
            ? "Cada cliente vê só as lojas da cidade do endereço dele, quando a cidade está liberada."
            : "Nenhuma cidade liberada ainda: os clientes veem as lojas de todas as cidades. Quando você liberar a primeira, cada cliente passa a ver só as lojas da cidade dele."}
        </p>
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="mt-4 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground lg:max-w-xs"
        >
          Liberar cidade
        </button>
      </PanelCard>

      {cities.length > 0 && (
        <PanelCard title="Suas cidades">
          <ul aria-label="Suas cidades" className="divide-y divide-border">
            {cities.map((summary) => (
              <CityLine
                key={summary.city.code}
                summary={summary}
                action={summary.status === "pausada" ? "Liberar de novo" : "Pausar"}
                onAction={() =>
                  setAsk({
                    city: summary.city,
                    status: summary.status === "pausada" ? "liberada" : "pausada",
                    again: summary.status === "pausada",
                  })
                }
              />
            ))}
          </ul>
        </PanelCard>
      )}

      {others.length > 0 && (
        <PanelCard title="Ainda não liberadas">
          <p className="text-[15px] text-muted-foreground">
            Cidades com loja cadastrada ou com clientes pedindo o Zupz.
          </p>
          <ul aria-label="Ainda não liberadas" className="mt-1 divide-y divide-border">
            {others.map((summary) => (
              <CityLine
                key={summary.city.code}
                summary={summary}
                action="Liberar"
                onAction={() => askFor(summary.city)}
              />
            ))}
          </ul>
        </PanelCard>
      )}

      {outside.length > 0 && (
        <PanelCard title="Lojas com a cidade fora da lista">
          <p className="text-[15px] text-muted-foreground">
            A cidade escrita não está na lista. A loja escolhe a cidade em Endereço e contato, no
            Painel da loja.
          </p>
          <ul aria-label="Lojas com a cidade fora da lista" className="mt-1 divide-y divide-border">
            {outside.map((store) => (
              <li key={store.slug} className="py-3.5 leading-snug">
                <p className="text-lg font-bold">{store.name}</p>
                <p className="text-[15px] text-muted-foreground">{store.address?.city}</p>
              </li>
            ))}
          </ul>
        </PanelCard>
      )}

      <CityDialog
        open={picking}
        onOpenChange={setPicking}
        title="Liberar cidade"
        onPick={(city) => {
          setPicking(false);
          askFor(city);
        }}
      />

      <AlertDialog open={ask !== null} onOpenChange={(open) => !open && setAsk(null)}>
        {ask && (
          <AlertDialogContent className={appDialogClass}>
            <AlertDialogHeader className="space-y-2 text-left">
              <AlertDialogTitle className="text-[22px] font-bold">
                {ask.status === "pausada"
                  ? `Pausar ${cityLabel(ask.city)}?`
                  : ask.again
                    ? `Liberar ${cityLabel(ask.city)} de novo?`
                    : `Liberar ${cityLabel(ask.city)}?`}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-base text-muted-foreground">
                {ask.status === "pausada"
                  ? `Os clientes de ${cityLabel(ask.city)} deixam de ver as lojas da cidade. Os pedidos em andamento vão até o fim. Nada é apagado, e você libera de novo quando quiser.`
                  : ask.again
                    ? `Os clientes de ${cityLabel(ask.city)} voltam a ver as lojas aprovadas da cidade.`
                    : on
                      ? `Os clientes de ${cityLabel(ask.city)} passam a ver as lojas aprovadas da cidade.`
                      : `É a primeira cidade: a partir dela, cada cliente vê só as lojas da cidade dele. Os clientes de ${cityLabel(ask.city)} passam a ver as lojas aprovadas da cidade.`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
              <AlertDialogAction
                className={appMainButtonClass}
                disabled={saving}
                onClick={() => void save(ask)}
              >
                {ask.status === "pausada" ? "Pausar" : ask.again ? "Liberar de novo" : "Liberar"}
              </AlertDialogAction>
              <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </div>
  );
}

const chipClass: Record<CityStatus, string> = {
  liberada: "bg-tint-mint text-brand",
  pausada: "bg-tint-cream text-foreground",
};

/** A city: the name, Liberada or Pausada, the stores and the requests, and the button. */
function CityLine({
  summary,
  action,
  onAction,
}: {
  summary: CitySummary;
  action: string;
  onAction: () => void;
}) {
  const label = cityLabel(summary.city);
  return (
    <li className="flex items-center gap-3 py-3.5">
      <div className="min-w-0 flex-1 leading-snug">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-lg font-bold">{label}</span>
          {summary.status && (
            <span
              className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-sm font-semibold ${chipClass[summary.status]}`}
            >
              {summary.status === "liberada" ? "Liberada" : "Pausada"}
            </span>
          )}
        </p>
        <p className="mt-0.5 text-[15px] text-muted-foreground">{citySummaryLine(summary)}</p>
      </div>
      <button
        type="button"
        onClick={onAction}
        aria-label={`${action}: ${label}`}
        className={rowButtonClass}
      >
        {action}
      </button>
    </li>
  );
}
