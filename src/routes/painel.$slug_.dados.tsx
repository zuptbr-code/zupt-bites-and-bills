import { Link, createFileRoute } from "@tanstack/react-router";
import { Phone, Plus, Store as StoreIcon, User, X } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { categories } from "@/components/categories";
import { ChoiceChips, MoneyField, TextField } from "@/components/Field";
import { OpenSwitch, PanelNav, StoreNotFound } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import {
  MAX_MINUTES,
  MIN_MINUTES,
  checkCourier,
  checkStoreForm,
  couriersOf,
  getStore,
  storeFormOf,
  type StoreForm,
} from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { formatPhone } from "@/lib/validation";
import type { Courier } from "@/lib/orders";
import type { CategoryId, Store } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/dados")({
  head: () =>
    pageHead("Dados da loja | Zupt", "Aberta ou fechada, entrega e entregadores da loja.", true),
  component: StoreDataPage,
});

function StoreDataPage() {
  const { slug } = Route.useParams();
  const { ready, signedIn, catalog } = useApp();
  const store = getStore(slug, catalog);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!signedIn) return <PanelSignIn back={`/painel/${slug}/dados`} />;
  if (!store) return <StoreNotFound />;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-28">
      <ScreenHeader title={store.name} subtitle="Dados da loja">
        <Link to="/painel" aria-label="Trocar de loja" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <main className="px-5">
        <OpenSwitch store={store} />
        <StoreDataForm key={slug} store={store} couriers={couriersOf(slug, catalog)} />
      </main>
      <PanelNav slug={slug} active="dados" />
    </div>
  );
}

function StoreDataForm({ store, couriers: startCouriers }: { store: Store; couriers: Courier[] }) {
  const { saveStore, notify } = useApp();
  const [form, setForm] = useState<StoreForm>(storeFormOf(store));
  const [couriers, setCouriers] = useState<Courier[]>(startCouriers);
  const [tried, setTried] = useState(false);
  const [adding, setAdding] = useState(false);
  const [courier, setCourier] = useState<Courier>({ name: "", phone: "" });
  const [courierTried, setCourierTried] = useState(false);
  const errors = tried ? checkStoreForm(form) : {};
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
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (saveStore(store.slug, form, couriers)) {
          notify("Dados salvos", "O app do cliente já mostra o que mudou.");
        }
      }}
      className="mt-5 space-y-5"
    >
      <TextField
        label="Nome da loja"
        icon={StoreIcon}
        type="text"
        autoComplete="off"
        value={form.name}
        onChange={(event) => set("name", event.target.value)}
        error={errors.name}
      />
      <TextField
        label="Especialidade"
        type="text"
        autoComplete="off"
        placeholder="Ex.: Pizza, Padaria"
        value={form.kind}
        onChange={(event) => set("kind", event.target.value)}
        error={errors.kind}
      />
      <ChoiceChips<CategoryId>
        label="Tipo"
        options={categories}
        value={form.category}
        onChange={(id) => set("category", id)}
        error={errors.category}
      />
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

      <button
        type="submit"
        className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
      >
        Salvar
      </button>

      <div className="grid grid-cols-2 gap-2 pb-2">
        <Link
          to="/painel"
          className="flex h-12 items-center justify-center rounded-full border border-border bg-card text-base font-bold"
        >
          Trocar de loja
        </Link>
        <Link
          to="/"
          className="flex h-12 items-center justify-center rounded-full border border-border bg-card text-base font-bold"
        >
          Voltar às compras
        </Link>
      </div>
    </form>
  );
}
