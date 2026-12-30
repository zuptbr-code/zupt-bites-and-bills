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
import { newPasswordProblem } from "@/lib/password";
import { CHECK_EMAIL } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import { ROBOT_NOT_CHECKED } from "@/lib/robots";
import { ACCEPT_ERROR, OWNER_EMAIL_TAKEN } from "@/lib/account";
import { isOwnerEmail } from "@/lib/admin";
import { checkProfile, type Profile } from "@/lib/validation";

export const Route = createFileRoute("/criar-conta")({
  head: () => pageHead("Criar conta | Zupz", "Crie a sua conta no Zupz e peça perto de você."),
  component: SignUpPage,
});

/** The Zupt owner's e-mail belongs only to the Painel da Zupt (Etapa 16). */
function signUpErrors(form: Profile) {
  const errors = checkProfile(form);
  if (!errors.email && isOwnerEmail(form.email)) errors.email = OWNER_EMAIL_TAKEN;
  return errors;
}

/**
 * What was typed stays while the person reads the Termos de uso or the Política de
 * privacidade and comes back (only in this open page; the password is never kept).
 */
let draft: { form: Profile; accepted: boolean } = {
  form: { name: "", phone: "", email: "" },
  accepted: false,
};

// Simulated: the account only lives on this device, there is no database (seção 8).
function SignUpPage() {
  const navigate = useNavigate();
  const { signUp } = useApp();
  const [form, setFormState] = useState<Profile>(draft.form);
  const [accepted, setAcceptedState] = useState(draft.accepted);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const robot = useRobotCheck();
  const errors = tried ? signUpErrors(form) : {};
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
          <Link to="/entrar" className={`toque-maior ${authLink}`}>
            Entrar
          </Link>
        }
      />
    );
  }

  return (
    <AuthScreen
      compact
      title="Crie a sua conta"
      subtitle="Leva menos de um minuto."
      footer={
        <>
          Já tem conta?{" "}
          <Link to="/entrar" className={`toque-maior ${authLink}`}>
            Entrar
          </Link>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          setFailed(null);
          if (
            Object.keys(signUpErrors(form)).length > 0 ||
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
          void signUp(form, password, robot.token).then((error) => {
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
            void navigate({ to: "/" });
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
          placeholder="Como quer ser chamado"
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
              Li e aceito os <LegalLinks from="criar-conta" className={authLink} />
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
          {busy ? "Criando…" : "Criar conta"}
        </button>
      </form>
    </AuthScreen>
  );
}
