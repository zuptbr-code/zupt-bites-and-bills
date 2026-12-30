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
import { ACCEPT_ERROR, storeAccountErrors } from "@/lib/account";
import { newPasswordProblem } from "@/lib/password";
import { CHECK_EMAIL } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import { ROBOT_NOT_CHECKED } from "@/lib/robots";
import { type Profile } from "@/lib/validation";

export const Route = createFileRoute("/painel/criar-conta")({
  head: () =>
    pageHead("Criar conta de loja | Zupz", "Crie a sua conta de loja e venda no Zupz.", true),
  component: StoreSignUpPage,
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
 * Tela 47 — Criar conta de loja (Etapa 16): the same checks as the app's Criar conta, plus
 * the owner's e-mail and an e-mail that already has a conta de loja (seção 14.8).
 */
function StoreSignUpPage() {
  const navigate = useNavigate();
  const { storeSignUp, catalog } = useApp();
  const [form, setFormState] = useState<Profile>(draft.form);
  const [accepted, setAcceptedState] = useState(draft.accepted);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const robot = useRobotCheck();
  const errors = tried ? storeAccountErrors(form, catalog) : {};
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
          <Link to="/painel/entrar" className={`toque-maior ${authLink}`}>
            Entrar
          </Link>
        }
      />
    );
  }

  return (
    <AuthScreen
      compact
      title="Crie a sua conta de loja"
      subtitle="Depois, cadastre a sua loja."
      footer={
        <p>
          Já tem conta de loja?{" "}
          <Link to="/painel/entrar" className={authLink}>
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
            Object.keys(storeAccountErrors(form, catalog)).length > 0 ||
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
          void storeSignUp(form, password, robot.token).then((error) => {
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
            void navigate({ to: "/painel" });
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
              Li e aceito os <LegalLinks from="criar-conta-loja" className={authLink} />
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
          {busy ? "Criando…" : "Criar conta de loja"}
        </button>
      </form>
    </AuthScreen>
  );
}
