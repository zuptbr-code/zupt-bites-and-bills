import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Copy } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { OnOff, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { getStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import {
  checkWeek,
  dayNames,
  emptyWeek,
  repeatMonday,
  switchDay,
  type DayHours,
  type WeekHours,
} from "@/lib/hours";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/horario")({
  head: () => pageHead("Horário | Zupt", "Os dias e as horas em que a loja abre.", true),
  component: StoreHoursPage,
});

function StoreHoursPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, catalog, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/horario`} />;
  if (!store) return <StoreNotFound />;

  return <HoursFormScreen key={slug} store={store} />;
}

function HoursFormScreen({ store }: { store: Store }) {
  const { saveStoreHours } = useApp();
  const navigate = useNavigate();
  const [week, setWeek] = useState<WeekHours>(store.hours ?? emptyWeek());
  const [tried, setTried] = useState(false);
  const errors = tried ? checkWeek(week) : [];
  const setDay = (index: number, day: DayHours) =>
    setWeek((current) => current.map((one, i) => (i === index ? day : one)));

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title="Horário" subtitle={store.name}>
        <Link
          to="/painel/$slug/dados"
          params={{ slug: store.slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>

      <form
        id="horario-da-loja"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (saveStoreHours(store.slug, week)) {
            void navigate({ to: "/painel/$slug/dados", params: { slug: store.slug } });
          }
        }}
        className="space-y-3 px-5 pt-2"
      >
        <p className="text-base text-muted-foreground">
          O horário aparece para os clientes. Quem liga e desliga os pedidos é o botão Aberta /
          Fechada.
        </p>

        {week.map((day, index) => {
          const name = dayNames[index] ?? "";
          const error = errors[index];
          return (
            <section key={name} aria-label={name} className="rounded-3xl bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 leading-snug">
                  <span className="block text-[17px] font-bold">{name}</span>
                  <span className="block text-[15px] text-muted-foreground">
                    {day.open ? "Aberto" : "Fechado"}
                  </span>
                </span>
                <OnOff
                  on={day.open}
                  label={`${name} aberto`}
                  onChange={(open) => setDay(index, switchDay(day, open))}
                />
              </div>

              {day.open && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <TimeField
                    label="Abre"
                    day={name}
                    value={day.from}
                    invalid={Boolean(error)}
                    onChange={(from) => setDay(index, { ...day, from })}
                  />
                  <TimeField
                    label="Fecha"
                    day={name}
                    value={day.to}
                    invalid={Boolean(error)}
                    onChange={(to) => setDay(index, { ...day, to })}
                  />
                </div>
              )}
              {error && (
                <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
                  {error}
                </p>
              )}

              {index === 0 && (
                <button
                  type="button"
                  onClick={() => setWeek(repeatMonday)}
                  className="mt-2 flex h-11 items-center gap-2.5 text-base font-bold text-secondary-foreground"
                >
                  <Copy className="size-5" strokeWidth={2.25} />
                  Repetir em todos os dias
                </button>
              )}
            </section>
          );
        })}
      </form>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form="horario-da-loja"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </div>
  );
}

/** A time field from the phone itself ("Abre" or "Fecha"). */
function TimeField({
  label,
  day,
  value,
  invalid,
  onChange,
}: {
  label: string;
  day: string;
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="block text-[15px] font-bold">{label}</span>
      <input
        type="time"
        aria-label={`${day}: ${label.toLowerCase()}`}
        aria-invalid={invalid ? true : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 block h-[52px] w-full min-w-0 rounded-[22px] border border-border bg-card px-4 text-base outline-hidden focus:border-brand"
      />
    </label>
  );
}
