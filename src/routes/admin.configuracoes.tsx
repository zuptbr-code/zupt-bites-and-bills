import { clockNow } from "@/lib/clock";
import { createFileRoute } from "@tanstack/react-router";
import { CircleCheck, RotateCcw } from "lucide-react";
import { useId, useState } from "react";

import { AdminGate, AdminLayout, PanelCard } from "@/components/Admin";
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
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { BackupCard } from "@/components/BackupCard";
import { RuleFields, TrialSelect } from "@/components/BillingFields";
import { TextField, boxClass } from "@/components/Field";
import {
  changeMonthText,
  checkRuleForm,
  generalRule,
  ruleFormOf,
  type RuleForm,
  type TrialMonths,
} from "@/lib/billing";
import {
  PIX_KEY_LENGTH,
  RECEIVER_LENGTH,
  checkSettings,
  dueDays,
  type OwnerSettings,
} from "@/lib/finance";
import { NO_CONNECTION } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import { isPixKeyType, pixKeyTypes, pixTypeOf, typingPixKey } from "@/lib/pix";
import { sampleOwnerSettings } from "@/lib/sample-data";

export const Route = createFileRoute("/admin/configuracoes")({
  head: () =>
    pageHead(
      "Configurações | Painel da Zupz",
      "Chave Pix, vencimento, cobrança das lojas e cópia de segurança.",
      true,
    ),
  component: AdminSettingsPage,
});

/** Tela 52 — Configurações (dono), Etapa 20. */
function AdminSettingsPage() {
  return (
    <AdminGate back="/admin/configuracoes">
      <AdminSettings />
    </AdminGate>
  );
}

function AdminSettings() {
  const { ownerSettings, saveOwnerSettings, ownerResetDemo, notify, testBank } = useApp();
  // A key saved before the type existed gets the type it looks like.
  const [form, setForm] = useState<OwnerSettings>(() =>
    ownerSettings.pixKey.trim()
      ? { ...ownerSettings, pixType: pixTypeOf(ownerSettings) }
      : ownerSettings,
  );
  const [tried, setTried] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const dayId = useId();
  const typeId = useId();
  // What was saved last: the "Salvo" line stays while the form is still the same.
  const [savedAs, setSavedAs] = useState<string | null>(null);
  const errors = tried ? checkSettings(form) : {};
  const typeError = tried && !form.pixType ? "Escolha o tipo da chave." : undefined;
  const pixType = form.pixType ? pixKeyTypes.find((type) => type.id === form.pixType) : undefined;

  return (
    <AdminLayout active="configuracoes" title="Configurações">
      <main className="space-y-6">
        <PanelCard title="Recebimento das comissões">
          <form
            noValidate
            className="space-y-5 lg:max-w-xl"
            onSubmit={(event) => {
              event.preventDefault();
              setTried(true);
              if (form.pixType && saveOwnerSettings(form)) {
                setTried(false);
                const saved = {
                  ...form,
                  pixKey: form.pixKey.trim(),
                  receiver: form.receiver.trim(),
                };
                setForm(saved);
                setSavedAs(JSON.stringify(saved));
                notify("Configurações salvas", "As comissões já seguem o que mudou.");
              } else {
                setSavedAs(null);
              }
            }}
          >
            <div>
              <label htmlFor={typeId} className="block text-[15px] font-bold">
                Tipo da chave Pix
              </label>
              <select
                id={typeId}
                value={form.pixType ?? ""}
                aria-invalid={typeError ? true : undefined}
                onChange={(event) => {
                  const type = event.target.value;
                  if (!isPixKeyType(type)) return;
                  // Another type: the key is typed again in its own shape.
                  setForm({
                    ...form,
                    pixType: type,
                    pixKey: type === form.pixType ? form.pixKey : "",
                  });
                }}
                className={`mt-2 h-[58px] w-full px-5 ${boxClass}`}
              >
                <option value="" disabled>
                  Escolha: CPF, CNPJ, celular…
                </option>
                {pixKeyTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
              {typeError && (
                <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
                  {typeError}
                </p>
              )}
            </div>
            <TextField
              label={pixType ? `Chave Pix da Zupz (${pixType.name})` : "Chave Pix da Zupz"}
              value={form.pixKey}
              maxLength={PIX_KEY_LENGTH}
              autoComplete="off"
              inputMode={
                pixType?.id === "email"
                  ? "email"
                  : pixType && pixType.id !== "aleatoria"
                    ? "numeric"
                    : undefined
              }
              placeholder={pixType?.placeholder ?? "Escolha o tipo primeiro"}
              disabled={!pixType}
              error={errors.pixKey}
              onChange={(event) =>
                setForm({
                  ...form,
                  pixKey: pixType
                    ? typingPixKey(pixType.id, event.target.value)
                    : event.target.value,
                })
              }
            />
            <TextField
              label="Nome de quem recebe"
              value={form.receiver}
              maxLength={RECEIVER_LENGTH}
              autoComplete="off"
              placeholder="O nome que o banco mostra no Pix"
              hint="Aparece para a loja conferir, antes de pagar, se o Pix vai para a Zupz."
              error={errors.receiver}
              onChange={(event) => setForm({ ...form, receiver: event.target.value })}
            />
            <div>
              <label htmlFor={dayId} className="block text-[15px] font-bold">
                Vencimento das comissões
              </label>
              <select
                id={dayId}
                value={form.dueDay}
                onChange={(event) => setForm({ ...form, dueDay: Number(event.target.value) })}
                className={`mt-2 h-[58px] w-full px-5 ${boxClass}`}
              >
                {dueDays.map((day) => (
                  <option key={day} value={day}>
                    Dia {day} do mês seguinte
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground lg:w-64"
            >
              Salvar
            </button>
            <SaveStatus
              saved={savedAs !== null && savedAs === JSON.stringify(form)}
              failed={tried && (!form.pixType || Object.keys(errors).length > 0)}
              text="Configurações salvas."
            />
          </form>
        </PanelCard>

        <BillingCard />

        {/* Etapa 78 (plano do fechamento final): the cópia de segurança. */}
        <BackupCard />

        {/* Etapa 59: only on the banco de teste (the banco refuses it anywhere else). */}
        {testBank && (
          <PanelCard>
            <button
              type="button"
              onClick={() => setAskReset(true)}
              className="flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground"
            >
              <RotateCcw className="size-5" strokeWidth={2} />
              Recarregar dados de teste
            </button>
          </PanelCard>
        )}
      </main>

      <AlertDialog open={askReset} onOpenChange={setAskReset}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Recarregar os dados de teste?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              As contas, as lojas e os cardápios de exemplo voltam ao começo no banco de teste, com
              a senha 123456; as lojas criadas nos testes saem. O app deste aparelho volta aos dados
              de exemplo. O app do cliente, o Painel da loja e o app do entregador deste aparelho
              saem da conta. Você continua no Painel da Zupz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={appMainButtonClass}
              onClick={() => {
                void ownerResetDemo().then((ok) => {
                  if (!ok) {
                    notify("Não deu para recarregar", NO_CONNECTION);
                    return;
                  }
                  setForm(sampleOwnerSettings);
                  setTried(false);
                  notify("Dados de teste recarregados", "Tudo voltou ao começo.");
                });
              }}
            >
              Recarregar
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}

/**
 * Etapa 42 (seção 16.16): the regra geral of the charge. Every store follows it, unless the
 * owner gives the store a regra própria (tela 67). The teste grátis is for stores approved
 * from now on.
 */
function BillingCard() {
  const { billing, saveBilling, notify } = useApp();
  const [form, setForm] = useState<RuleForm>(() => ruleFormOf(generalRule(billing)));
  const [trial, setTrial] = useState<TrialMonths>(billing.trialMonths);
  const [tried, setTried] = useState(false);
  const errors = tried ? checkRuleForm(form) : {};
  const [savedAs, setSavedAs] = useState<string | null>(null);

  return (
    <PanelCard title="Cobrança das lojas">
      <form
        noValidate
        className="space-y-5 lg:max-w-xl"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (saveBilling(form, trial)) {
            setTried(false);
            setSavedAs(JSON.stringify({ form, trial }));
            notify(
              "Cobrança salva",
              `A porcentagem vale para os pedidos novos. A mensalidade vale a partir de ${changeMonthText(clockNow())}.`,
            );
          }
        }}
      >
        <p className="text-[15px] leading-snug text-muted-foreground">
          A regra geral vale para todas as lojas, menos as que têm uma regra própria (na página da
          loja, em Cobrança da loja).
        </p>
        <RuleFields form={form} onChange={setForm} errors={errors} />
        <TrialSelect
          label="Teste grátis para loja nova"
          value={trial}
          onChange={setTrial}
          hint="Conta do dia em que você aprova a loja. No teste, a loja não paga nada."
        />
        <p className="rounded-2xl bg-background px-4 py-3 text-[15px] leading-snug">
          Mudar a porcentagem vale para os pedidos novos. Mudar a mensalidade vale a partir de{" "}
          {changeMonthText(clockNow())}.
        </p>
        <button
          type="submit"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground lg:w-64"
        >
          Salvar cobrança
        </button>
        <SaveStatus
          saved={savedAs !== null && savedAs === JSON.stringify({ form, trial })}
          failed={tried && Object.keys(errors).length > 0}
          text="Cobrança salva."
        />
      </form>
    </PanelCard>
  );
}

/**
 * Under Salvar (pedido do dono, 22/12/2026): "Configurações salvas." in green while nothing
 * changed since, or what to check when a field is wrong.
 */
function SaveStatus({ saved, failed, text }: { saved: boolean; failed: boolean; text: string }) {
  return (
    <p role="status" className="min-h-6 text-[15px] font-semibold">
      {failed ? (
        <span className="text-secondary-foreground">Confira os campos marcados acima.</span>
      ) : saved ? (
        <span className="flex items-center gap-1.5 text-success">
          <CircleCheck className="size-5 shrink-0" strokeWidth={2} />
          {text}
        </span>
      ) : null}
    </p>
  );
}
