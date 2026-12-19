import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Store as StoreIcon } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { categories } from "@/components/categories";
import { ChoiceChips, MoneyField, TextField } from "@/components/Field";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PlaceFields } from "@/components/PlaceFields";
import { PanelSignIn } from "@/components/SignInPrompt";
import { formatBRL, formatFee } from "@/lib/cart";
import {
  MAX_MINUTES,
  MIN_MINUTES,
  checkPlace,
  checkStoreAbout,
  checkStoreDelivery,
  emptyPlace,
  storeAddressLine,
  type PlaceForm,
  type StoreForm,
} from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { formatPhone } from "@/lib/validation";
import type { CategoryId } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/nova")({
  head: () =>
    pageHead("Cadastrar loja | Zupt", "Cadastre uma loja nova no Zupt em 4 passos.", true),
  component: NewStorePage,
});

const empty: StoreForm = {
  name: "",
  kind: "",
  category: "",
  minutes: "",
  delivery: "",
  minimum: "",
};

const stepTitles = ["Sobre a loja", "Endereço e contato", "Entrega", "Revisar"];
const LAST = stepTitles.length;

function NewStorePage() {
  const { ready, storeSignedIn, createStore } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<StoreForm>(empty);
  const [place, setPlace] = useState<PlaceForm>(emptyPlace);
  const [tried, setTried] = useState<number[]>([]);
  const errors = {
    ...(tried.includes(1) ? checkStoreAbout(form) : {}),
    ...(tried.includes(3) ? checkStoreDelivery(form) : {}),
  };
  const placeErrors = tried.includes(2) ? checkPlace(place) : {};
  const set = <K extends keyof StoreForm>(field: K, value: StoreForm[K]) =>
    setForm((current) => ({ ...current, [field]: value }));

  if (ready && !storeSignedIn) return <PanelSignIn back="/painel/nova" />;

  const next = () => {
    setTried((current) => [...current, step]);
    const check =
      step === 1
        ? checkStoreAbout(form)
        : step === 2
          ? checkPlace(place)
          : checkStoreDelivery(form);
    if (Object.keys(check).length === 0) setStep(step + 1);
  };
  const create = () => {
    const slug = createStore(form, place);
    if (slug) void navigate({ to: "/painel/$slug/itens", params: { slug } });
  };
  const category = categories.find((item) => item.id === form.category);
  const minimum = Number.parseInt(form.minimum || "0", 10);

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-40">
      <ScreenHeader
        title="Cadastrar loja"
        subtitle={`Passo ${step} de ${LAST} · ${stepTitles[step - 1]}`}
      >
        {step === 1 ? (
          <Link to="/painel" aria-label="Voltar" className={backButtonClass}>
            <BackIcon />
          </Link>
        ) : (
          <button
            type="button"
            aria-label="Voltar"
            onClick={() => setStep(step - 1)}
            className={backButtonClass}
          >
            <BackIcon />
          </button>
        )}
      </ScreenHeader>

      <div aria-hidden className="mx-5 grid grid-cols-4 gap-1.5">
        {stepTitles
          .map((_, index) => index + 1)
          .map((n) => (
            <span
              key={n}
              className={`h-1.5 rounded-full ${n <= step ? "bg-primary" : "bg-muted"}`}
            />
          ))}
      </div>

      <main className="space-y-5 px-5 pt-5">
        {step === 1 && (
          <>
            <TextField
              label="Nome da loja"
              icon={StoreIcon}
              type="text"
              autoComplete="off"
              placeholder="Ex.: Pizzaria do Zé"
              value={form.name}
              onChange={(event) => set("name", event.target.value)}
              error={errors.name}
            />
            <ChoiceChips<CategoryId>
              label="Tipo"
              options={categories}
              value={form.category}
              onChange={(id) => set("category", id)}
              error={errors.category}
            />
            <TextField
              label="Especialidade"
              type="text"
              autoComplete="off"
              placeholder="Ex.: Pizza, Padaria, Remédios"
              value={form.kind}
              onChange={(event) => set("kind", event.target.value)}
              error={errors.kind}
            />
          </>
        )}

        {step === 2 && (
          <PlaceFields
            form={place}
            errors={placeErrors}
            onChange={(field, value) => setPlace((current) => ({ ...current, [field]: value }))}
          />
        )}

        {step === 3 && (
          <>
            <TextField
              label="Tempo médio de entrega (min)"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={`De ${MIN_MINUTES} a ${MAX_MINUTES}`}
              value={form.minutes}
              onChange={(event) =>
                set("minutes", event.target.value.replace(/\D/g, "").slice(0, 3))
              }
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
          </>
        )}

        {step === LAST && (
          <>
            <dl className="divide-y divide-border rounded-3xl bg-background px-[18px]">
              {[
                ["Nome", form.name.trim()],
                ["Tipo", category?.name ?? ""],
                ["Especialidade", form.kind.trim()],
                ["Endereço", storeAddressLine(place) ?? ""],
                ["Celular", formatPhone(place.phone)],
                ["Tempo médio", `${form.minutes} min`],
                ["Taxa de entrega", formatFee(Number.parseInt(form.delivery || "0", 10))],
                ["Pedido mínimo", minimum > 0 ? formatBRL(minimum) : "Livre"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 py-3 text-base">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd
                    className={`min-w-0 text-right font-bold ${label === "Endereço" ? "" : "truncate"}`}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-base text-muted-foreground">
              A loja começa fechada e sem itens, esperando a aprovação da Zupt. Enquanto isso, monte
              os itens e o perfil.
            </p>
          </>
        )}
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 space-y-2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={step === LAST ? create : next}
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          {step === LAST ? "Enviar para aprovação" : "Continuar"}
        </button>
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="flex h-[52px] w-full items-center justify-center rounded-full border border-border bg-card text-[17px] font-bold"
          >
            Voltar
          </button>
        )}
      </div>
    </div>
  );
}
