import { useId } from "react";

import { MoneyField, TextField, boxClass } from "@/components/Field";
import { OnOff } from "@/components/Panel";
import { TRIAL_CHOICES, type RuleForm, type TrialMonths } from "@/lib/billing";

/**
 * Etapa 42 (seção 16.16): the fields of a charge rule, the same in Configurações do dono
 * (regra geral) and in Cobrança da loja (regra própria). Each part has its switch; the value
 * shows only while it is on, and is kept when it is switched off.
 */
export function RuleFields({
  form,
  onChange,
  errors,
}: {
  form: RuleForm;
  onChange: (form: RuleForm) => void;
  errors: Partial<Record<"percent" | "monthly", string>>;
}) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      <li className="space-y-3 py-3">
        <SwitchLine
          title="Porcentagem por venda"
          text="Uma parte do valor dos itens de cada pedido entregue."
          on={form.percentOn}
          onChange={(percentOn) => onChange({ ...form, percentOn })}
        />
        {form.percentOn && (
          <TextField
            label="Porcentagem (%)"
            inputMode="decimal"
            autoComplete="off"
            maxLength={6}
            placeholder="Ex.: 8 ou 8,5"
            value={form.percent}
            error={errors.percent}
            onChange={(event) => onChange({ ...form, percent: event.target.value })}
          />
        )}
      </li>
      <li className="space-y-3 py-3">
        <SwitchLine
          title="Mensalidade"
          text="Um valor fixo por mês, mesmo no mês sem vendas."
          on={form.monthlyOn}
          onChange={(monthlyOn) => onChange({ ...form, monthlyOn })}
        />
        {form.monthlyOn && (
          <MoneyField
            label="Valor da mensalidade"
            digits={form.monthly}
            onDigits={(monthly) => onChange({ ...form, monthly })}
            error={errors.monthly}
          />
        )}
      </li>
    </ul>
  );
}

function SwitchLine({
  title,
  text,
  on,
  onChange,
}: {
  title: string;
  text: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5">
      <span className="min-w-0 leading-snug">
        <span className="block text-[17px] font-semibold">{title}</span>
        <span className="block text-[15px] text-muted-foreground">{text}</span>
      </span>
      <OnOff on={on} label={title} onChange={onChange} />
    </div>
  );
}

const trialName = (months: TrialMonths, noneName: string) =>
  months === 0 ? noneName : months === 1 ? "1 mês" : `${months} meses`;

/** Teste grátis: Nenhum, 1, 2 ou 3 meses; the ones that cannot be chosen are left out. */
export function TrialSelect({
  label,
  value,
  choices = [...TRIAL_CHOICES],
  onChange,
  hint,
  noneName = "Nenhum",
}: {
  label: string;
  value: TrialMonths;
  choices?: TrialMonths[];
  onChange: (months: TrialMonths) => void;
  hint?: string;
  /** Correção do teste grátis: "Nenhum (tirar a partir de hoje)" while a teste is running. */
  noneName?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-[15px] font-bold">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(Number(event.target.value) as TrialMonths)}
        className={`mt-2 h-[58px] w-full px-5 ${boxClass}`}
      >
        {choices.map((months) => (
          <option key={months} value={months}>
            {trialName(months, noneName)}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
