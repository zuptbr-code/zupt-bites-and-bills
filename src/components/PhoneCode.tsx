import { KeyRound } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { AuthScreen, FormError, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { useApp } from "@/components/AppProvider";
import { confirmPhoneCode, sendPhoneCode, testPhoneCode } from "@/lib/auth";
import { checkCode, CODE_LENGTH, hiddenPhone, RESEND_SECONDS } from "@/lib/phone-code";

/**
 * Etapa 57 (S3): confirmar o celular por código. The banco sends a code of 6 numbers by SMS
 * to the phone; typing it confirms the phone in the account. Used by the courier (always,
 * before the deliveries) and by the customer (before the first order).
 */
export function PhoneCode({
  area,
  phone,
  title,
  subtitle,
  footer,
  onDone,
}: {
  area: "cliente" | "entregador";
  phone: string;
  title: string;
  subtitle: string;
  footer?: ReactNode;
  onDone?: () => void;
}) {
  const { phoneJustConfirmed } = useApp();
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [testCode, setTestCode] = useState<string | null>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((now) => now - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function send() {
    setBusy(true);
    setError(null);
    const why = await sendPhoneCode(area, phone);
    setBusy(false);
    if (why) {
      setError(why);
      return;
    }
    setSent(true);
    setCode("");
    setWait(RESEND_SECONDS);
    // "Para testar" (banco de teste): the code also shows here.
    setTestCode(await testPhoneCode(area));
  }

  async function confirm() {
    const wrong = checkCode(code);
    if (wrong) {
      setError(wrong);
      return;
    }
    setBusy(true);
    setError(null);
    const why = await confirmPhoneCode(area, phone, code);
    if (why) {
      setBusy(false);
      setError(why);
      return;
    }
    await phoneJustConfirmed(area);
    setBusy(false);
    onDone?.();
  }

  return (
    <AuthScreen title={title} subtitle={subtitle} footer={footer}>
      {!sent ? (
        <div className="space-y-5">
          <p className="text-base">
            {/* Etapa 104: the code goes by SMS; the WhatsApp of the Zupt team stays for when the
                SMS does not arrive (and while the SMS is off). */}
            Vamos mandar um código de 6 números por SMS ou WhatsApp para{" "}
            <span className="font-bold">{hiddenPhone(phone)}</span>.
          </p>
          <FormError message={error} />
          <button
            type="button"
            disabled={busy}
            onClick={() => void send()}
            className={authMainButton}
          >
            {busy ? "Mandando…" : "Mandar código"}
          </button>
        </div>
      ) : (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            void confirm();
          }}
        >
          <p className="text-base">
            Digite o código que chegou por SMS ou WhatsApp em{" "}
            <span className="font-bold">{hiddenPhone(phone)}</span>. Pode levar alguns minutos.
          </p>
          {testCode && (
            <p className="rounded-3xl bg-background p-[18px] text-[15px] leading-snug">
              <span className="font-bold">Para testar:</span> o código é {testCode}.
            </p>
          )}
          <TextField
            label="Código"
            icon={KeyRound}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={CODE_LENGTH}
            placeholder="6 números"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH));
              setError(null);
            }}
          />
          <FormError message={error} />
          <button type="submit" disabled={busy} className={authMainButton}>
            {busy ? "Confirmando…" : "Confirmar"}
          </button>
          <button
            type="button"
            disabled={busy || wait > 0}
            onClick={() => void send()}
            className="w-full text-center text-base font-bold text-secondary-foreground disabled:text-muted-foreground"
          >
            {wait > 0 ? `Mandar de novo em ${wait} s` : "Mandar de novo"}
          </button>
        </form>
      )}
    </AuthScreen>
  );
}
