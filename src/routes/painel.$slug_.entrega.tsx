import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Phone, Plus, User, X } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { MoneyField, TextField } from "@/components/Field";
import { StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import {
  MAX_MINUTES,
  MIN_MINUTES,
  checkCourier,
  checkStoreDelivery,
  couriersOf,
  getStore,
  storeFormOf,
  type StoreForm,
} from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { formatPhone } from "@/lib/validation";
import type { Courier } from "@/lib/orders";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/entrega")({
  head: () =>
    pageHead(
      "Entrega e entregadores | Zupt",
      "Tempo médio, taxa de entrega, pedido mínimo e entregadores da loja.",
      true,
    ),
  component: StoreDeliveryPage,
});

function StoreDeliveryPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, catalog, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/entrega`} />;
  if (!store) return <StoreNotFound />;

  return <DeliveryForm key={slug} store={store} couriers={couriersOf(slug, catalog)} />;
}

function DeliveryForm({ store, couriers: startCouriers }: { store: Store; couriers: Courier[] }) {
  const { saveStore, notify } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<StoreForm>(storeFormOf(store));
  const [couriers, setCouriers] = useState<Courier[]>(startCouriers);
  const [tried, setTried] = useState(false);
  const [adding, setAdding] = useState(false);
  const [courier, setCourier] = useState<Courier>({ name: "", phone: "" });
  const [courierTried, setCourierTried] = useState(false);
  const errors = tried ? checkStoreDelivery(form) : {};
  const courierErrors = courierTried ? checkCourier(courier) : {};
  const set = <K extends keyof StoreForm>(field: K, value: StoreForm[K]) =>
    setForm((current) => ({ ...current, [field]: value }));

  const addCourier = () => {
    setCourierTried(true);
    if (Object.keys(checkCourier(courier)).length > 0) return;
    setCouriers((current) => [
      ...current,
      { name: courier.name.trim(), phone: formatPhone(courier.phone) },
    ]);
    setCourier({ name: "", phone: "" });
    setCourierTried(false);
    setAdding(false);
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title="Entrega e entregadores" subtitle={store.name}>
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
        id="entrega-da-loja"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          // The name, type and specialty stay as they are: they live in Perfil da loja.
          const changed = {
            ...storeFormOf(store),
            minutes: form.minutes,
            delivery: form.delivery,
            minimum: form.minimum,
          };
          if (saveStore(store.slug, changed, couriers)) {
            notify("Dados salvos", "O app do cliente já mostra o que mudou.");
            void navigate({ to: "/painel/$slug/dados", params: { slug: store.slug } });
          }
        }}
        className="space-y-5 px-5 pt-2"
      >
        <TextField
          label="Tempo médio de entrega (min)"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={`De ${MIN_MINUTES} a ${MAX_MINUTES}`}
          value={form.minutes}
          onChange={(event) => set("minutes", event.target.value.replace(/\D/g, "").slice(0, 3))}
          error={errors.minutes}
        />
        <MoneyField
          label="Taxa de entrega"
          digits={form.delivery}
          onDigits={(digits) => set("delivery", digits)}
          hint="Deixe em branco para entrega grátis."
        />
        <MoneyField
          label="Pedido mínimo"
          digits={form.minimum}
          onDigits={(digits) => set("minimum", digits)}
          hint="Deixe em branco para pedido livre."
        />

        <section aria-label="Entregadores">
          <p className="text-[15px] font-bold">Entregadores</p>
          {couriers.length === 0 && (
            <p className="mt-1 text-[15px] text-muted-foreground">
              Nenhum entregador ainda. Sem entregador, o pedido não sai para entrega.
            </p>
          )}
          <ul className="mt-1 divide-y divide-border">
            {couriers.map((one, index) => (
              <li
                key={`${one.name}-${index}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <span className="min-w-0 leading-snug">
                  <span className="block truncate text-[17px] font-semibold">{one.name}</span>
                  <span className="block text-[15px] text-muted-foreground">{one.phone}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remover ${one.name}`}
                  onClick={() => setCouriers((current) => current.filter((_, i) => i !== index))}
                  className="flex size-11 items-center justify-center rounded-full bg-background text-secondary-foreground"
                >
                  <X className="size-5" strokeWidth={2.25} />
                </button>
              </li>
            ))}
          </ul>
          {adding ? (
            <div className="mt-2 space-y-3 rounded-3xl bg-background p-4">
              <TextField
                label="Nome do entregador"
                icon={User}
                type="text"
                autoComplete="off"
                value={courier.name}
                onChange={(event) => setCourier((c) => ({ ...c, name: event.target.value }))}
                error={courierErrors.name}
              />
              <TextField
                label="Celular do entregador"
                icon={Phone}
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                placeholder="(00) 00000-0000"
                value={courier.phone}
                onChange={(event) => setCourier((c) => ({ ...c, phone: event.target.value }))}
                error={courierErrors.phone}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addCourier}
                  className="h-12 flex-1 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
                >
                  Adicionar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdding(false);
                    setCourierTried(false);
                  }}
                  className="h-12 flex-1 rounded-full border border-border bg-card text-base font-bold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="mt-1 flex h-12 items-center gap-2.5 text-base font-bold text-secondary-foreground"
            >
              <Plus className="size-5" strokeWidth={2.5} />
              Adicionar entregador
            </button>
          )}
        </section>
      </form>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form="entrega-da-loja"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </div>
  );
}
