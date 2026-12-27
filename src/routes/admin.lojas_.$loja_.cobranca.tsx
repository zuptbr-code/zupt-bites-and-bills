import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Store as StoreIcon } from "lucide-react";
import { useState } from "react";

import { AdminGate, AdminLayout, PanelCard } from "@/components/Admin";
import { useApp } from "@/components/AppProvider";
import { RuleFields, TrialSelect } from "@/components/BillingFields";
import { ChoiceChips } from "@/components/Field";
import { BackIcon, backButtonClass } from "@/components/ScreenHeader";
import {
  changeMonthText,
  checkRuleForm,
  generalRule,
  ruleText,
  stopChargeMonthText,
  storeBillingFormOf,
  trialChoices,
  trialStoppedText,
  trialStopsToday,
  trialText,
  waitingApproval,
  type StoreBillingForm,
} from "@/lib/billing";
import { formatBRL } from "@/lib/cart";
import { getStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/admin/lojas_/$loja_/cobranca")({
  head: () =>
    pageHead("Cobrança da loja | Painel da Zupt", "Porcentagem, mensalidade e teste grátis.", true),
  component: StoreBillingPage,
});

/** Tela 67 — Cobrança da loja (Etapa 42, seção 16.16). */
function StoreBillingPage() {
  const { loja } = Route.useParams();
  return (
    <AdminGate back={`/admin/lojas/${loja}/cobranca`}>
      <StoreBilling slug={loja} />
    </AdminGate>
  );
}

function StoreBilling({ slug }: { slug: string }) {
  const { catalog } = useApp();
  const store = getStore(slug, catalog);
  const back = store ? (
    <Link
      to="/admin/lojas/$loja"
      params={{ loja: slug }}
      aria-label="Voltar"
      className={backButtonClass}
    >
      <BackIcon />
    </Link>
  ) : (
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
          <h2 className="mt-5 text-[22px] font-bold">Esta loja não está no Zupt.</h2>
        </div>
      </AdminLayout>
    );
  }
  return (
    <AdminLayout active="lojas" title="Cobrança da loja" back={back}>
      <BillingForm store={store} />
    </AdminLayout>
  );
}

const ruleChoices = [
  { id: "geral", name: "Usar a regra geral" },
  { id: "propria", name: "Regra própria" },
] as const;

function BillingForm({ store }: { store: Store }) {
  const { billing, saveStoreBilling, notify } = useApp();
  const navigate = useNavigate();
  const now = clockNow();
  const [form, setForm] = useState<StoreBillingForm>(() => storeBillingFormOf(store, billing));
  const [tried, setTried] = useState(false);
  const errors = tried && form.own ? checkRuleForm(form.rule) : {};
  const choices = trialChoices(store, now);
  const trial = trialText(store, billing, now);
  const waiting = waitingApproval(store);
  // Correção do teste grátis: "Nenhum" takes a running teste out from today.
  const stops = trialStopsToday(store, now);
  const stopped = trialStoppedText(store);
  const willStop = stops && form.trialMonths === 0;

  return (
    <main>
      <PanelCard title={store.name}>
        <form
          noValidate
          className="space-y-5 lg:max-w-xl"
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (saveStoreBilling(store.slug, form)) {
              notify(
                "Cobrança salva",
                willStop
                  ? `O teste grátis acabou hoje: os pedidos novos já pagam. A mensalidade vale a partir de ${stopChargeMonthText(now)}.`
                  : `A porcentagem vale para os pedidos novos. A mensalidade vale a partir de ${changeMonthText(now)}.`,
              );
              void navigate({ to: "/admin/lojas/$loja", params: { loja: store.slug } });
            }
          }}
        >
          <ChoiceChips
            label="Como esta loja paga"
            options={ruleChoices.map((one) => ({ id: one.id, name: one.name }))}
            value={form.own ? "propria" : "geral"}
            onChange={(id) => setForm({ ...form, own: id === "propria" })}
          />
          {form.own ? (
            <RuleFields
              form={form.rule}
              onChange={(rule) => setForm({ ...form, rule })}
              errors={errors}
            />
          ) : (
            <p className="rounded-2xl bg-background px-4 py-3 text-base">
              Regra geral: <b>{ruleText(generalRule(billing), formatBRL)}</b>. Ela muda em
              Configurações.
            </p>
          )}

          {choices.length > 1 ? (
            <TrialSelect
              label="Teste grátis"
              value={form.trialMonths}
              choices={choices}
              onChange={(trialMonths) => setForm({ ...form, trialMonths })}
              {...(stops ? { noneName: "Nenhum (tirar a partir de hoje)" } : {})}
              hint={
                waiting
                  ? "Conta do dia em que você aprovar a loja. No teste, a loja não paga nada."
                  : willStop
                    ? "O teste acaba hoje: os pedidos novos já pagam. Os pedidos feitos no teste continuam sem cobrança."
                    : stopped
                      ? `${stopped}. Conta do dia da aprovação. No teste, a loja não paga nada.`
                      : "Conta do dia da aprovação. No teste, a loja não paga nada."
              }
            />
          ) : (
            <div>
              <p className="text-[15px] font-bold">Teste grátis</p>
              <p className="mt-1 text-base text-muted-foreground">
                {trial ?? (stopped ? `${stopped}.` : "Sem teste grátis.")}
              </p>
            </div>
          )}

          <p className="rounded-2xl bg-background px-4 py-3 text-[15px] leading-snug">
            Mudar a porcentagem vale para os pedidos novos. Mudar a mensalidade vale a partir de{" "}
            {changeMonthText(now)}. O que a loja já pagou não muda.
          </p>
          <button
            type="submit"
            className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground lg:w-64"
          >
            Salvar
          </button>
        </form>
      </PanelCard>
    </main>
  );
}
