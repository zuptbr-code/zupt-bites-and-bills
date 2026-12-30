import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Mail, Phone, User } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import {
  AuthScreen,
  CheckEmail,
  FormError,
  authLink,
  authMainButton,
} from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { NewPasswordFields } from "@/components/NewPasswordFields";
import { useRobotCheck } from "@/components/RobotCheck";
import { LegalLinks } from "@/components/LegalPage";
import { ACCEPT_ERROR } from "@/lib/account";
import { COURIER_PHONE_HINT, courierAccountErrors } from "@/lib/courier";
import { newPasswordProblem } from "@/lib/password";
import { CHECK_EMAIL } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import { ROBOT_NOT_CHECKED } from "@/lib/robots";
import { type Profile } from "@/lib/validation";

export const Route = createFileRoute("/entregador/criar-conta")({
  head: () =>
    pageHead(
      "Criar conta | App do entregador",
      "Crie a sua conta de entregador e pegue as entregas das lojas onde você trabalha.",
      true,
    ),
  component: CourierSignUpPage,
});

/**
 * What was typed stays while the person reads the Termos de uso or the Política de
 * privacidade and comes back (only in this open page; the password is never kept).
 */
let draft: { form: Profile; accepted: boolean } = {
  form: { name: "", phone: "", email: "" },
  accepted: false,
};

/**
 * Tela 57 — Criar conta de entregador (Etapa 26): the same checks as the app's Criar conta,
 * plus the owner's e-mail and one conta de entregador per e-mail and per phone (seção 15.8).
 */
function CourierSignUpPage() {
  const navigate = useNavigate();
  const { courierSignUp, courierApp } = useApp();
  const [form, setFormState] = useState<Profile>(draft.form);
  const [accepted, setAcceptedState] = useState(draft.accepted);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const robot = useRobotCheck();
  const errors = tried ? courierAccountErrors(form, courierApp) : {};
  const acceptError = tried && !accepted ? ACCEPT_ERROR : undefined;
  const setForm = (update: (current: Profile) => Profile) =>
    setFormState((current) => {
      const next = update(current);
      draft = { ...draft, form: next };
      return next;
    });
  const setAccepted = (value: boolean) => {
    draft = { ...draft, accepted: value };
    setAcceptedState(value);
  };
  const change = (field: keyof Profile) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  if (sent) {
    return (
      <CheckEmail
        email={sent}
        signIn={
          <Link to="/entregador/entrar" className={`toque-maior ${authLink}`}>
            Entrar
          </Link>
        }
      />
    );
  }

  return (
    <AuthScreen
      compact
      title="Crie a sua conta de entregador"
      subtitle="Pegue as entregas das lojas onde você trabalha."
      footer={
        <p>
          Já tem conta de entregador?{" "}
          <Link to="/entregador/entrar" className={authLink}>
            Entrar
          </Link>
        </p>
      }
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          setFailed(null);
          if (
            Object.keys(courierAccountErrors(form, courierApp)).length > 0 ||
            newPasswordProblem(password, confirm) ||
            !accepted ||
            busy
          ) {
            return;
          }
          if (robot.missing) {
            setFailed(ROBOT_NOT_CHECKED);
            return;
          }
          setBusy(true);
          void courierSignUp(form, password, robot.token).then((error) => {
            setBusy(false);
            // Etapa 107: the account waits for the link sent to the e-mail.
            if (error === CHECK_EMAIL) {
              draft = { form: { name: "", phone: "", email: "" }, accepted: false };
              setSent(form.email.trim().toLowerCase());
              return;
            }
            if (error) {
              setFailed(error);
              robot.done();
              return;
            }
            draft = { form: { name: "", phone: "", email: "" }, accepted: false };
            void navigate({ to: "/entregador" });
          });
        }}
        className="space-y-2.5"
      >
        <TextField
          compact
          label="Nome"
          icon={User}
          type="text"
          autoComplete="off"
          placeholder="Seu nome"
          value={form.name}
          onChange={change("name")}
          error={errors.name}
        />
        <TextField
          compact
          label="Celular"
          icon={Phone}
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          placeholder="(00) 00000-0000"
          value={form.phone}
          onChange={change("phone")}
          error={errors.phone}
          hint={COURIER_PHONE_HINT}
        />
        <TextField
          compact
          label="E-mail"
          icon={Mail}
          type="email"
          autoComplete="off"
          placeholder="seu@email.com"
          value={form.email}
          onChange={change("email")}
          error={errors.email}
        />
        <NewPasswordFields
          password={password}
          confirm={confirm}
          onPassword={setPassword}
          onConfirm={setConfirm}
          tried={tried}
          compact
        />
        <div>
          <div className="flex items-start gap-3">
            <input
              id="aceite"
              type="checkbox"
              checked={accepted}
              aria-invalid={acceptError ? true : undefined}
              aria-describedby={acceptError ? "aceite-erro" : undefined}
              onChange={(event) => setAccepted(event.target.checked)}
              className="mt-0.5 size-6 shrink-0 accent-brand"
            />
            <label htmlFor="aceite" className="text-[15px] leading-snug">
              Li e aceito os <LegalLinks from="criar-conta-entregador" className={authLink} />
            </label>
          </div>
          {acceptError && (
            <p
              id="aceite-erro"
              role="alert"
              className="mt-1.5 text-sm font-semibold text-secondary-foreground"
            >
              {acceptError}
            </p>
          )}
        </div>
        {robot.box}
        <FormError message={failed} />
        <button type="submit" className={authMainButton} disabled={busy}>
          {busy ? "Criando…" : "Criar conta de entregador"}
        </button>
      </form>
    </AuthScreen>
  );
}
