import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import { useApp } from "@/components/AppProvider";
import {
  AuthScreen,
  FormError,
  PasswordInput,
  TestHint,
  authLink,
  authMainButton,
} from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { useRobotCheck } from "@/components/RobotCheck";
import { panelReturn, signInEmailError } from "@/lib/account";
import { pageHead } from "@/lib/head";
import { ROBOT_NOT_CHECKED } from "@/lib/robots";
import { COURIER_ACCOUNT_EMAIL } from "@/lib/sample-data";
import { checkPassword } from "@/lib/validation";

export const Route = createFileRoute("/entregador/entrar")({
  validateSearch: z.object({ volta: linkText }),
  head: () =>
    pageHead("Entrar | App do entregador", "Entre na sua conta de entregador do Zupt.", true),
  component: CourierSignInPage,
});

/**
 * Tela 56 — Entrar (entregador), Etapa 26. Simulated: any valid password enters the conta de
 * entregador of the e-mail typed, because there is no database (seção 15.8).
 */
function CourierSignInPage() {
  const { volta } = Route.useSearch();
  const router = useRouter();
  const { courierSignIn } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const robot = useRobotCheck();
  // Etapa 49: whether the e-mail has a conta de entregador is said by the banco.
  const emailError = tried ? (signInEmailError(email) ?? undefined) : undefined;
  const passwordError = tried ? (checkPassword(password) ?? undefined) : undefined;

  return (
    <AuthScreen
      title="App do entregador"
      subtitle="Pegue as entregas das lojas onde você trabalha."
      footer={
        <>
          <p>
            Ainda não tem conta?{" "}
            <Link to="/entregador/criar-conta" className={authLink}>
              Criar conta de entregador
            </Link>
          </p>
          <p>
            <Link to="/" className={`inline-flex h-11 items-center ${authLink}`}>
              Ir para o app de compras
            </Link>
          </p>
        </>
      }
    >
      <TestHint email={COURIER_ACCOUNT_EMAIL} />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          setFailed(null);
          if (signInEmailError(email) || checkPassword(password) || busy) return;
          if (robot.missing) {
            setFailed(ROBOT_NOT_CHECKED);
            return;
          }
          setBusy(true);
          void courierSignIn(email, password, robot.token).then((error) => {
            setBusy(false);
            if (error) {
              setFailed(error);
              robot.done();
            } else router.history.push(panelReturn(volta, "/entregador"));
          });
        }}
        className="space-y-5"
      >
        <TextField
          label="E-mail"
          icon={Mail}
          type="email"
          autoComplete="off"
          placeholder="seu@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
        />
        <div>
          <PasswordInput value={password} onChange={setPassword} error={passwordError} />
          <div className="flex justify-end">
            <Link
              to="/esqueci-senha"
              search={{ de: "entregador" }}
              className={`flex h-11 items-center text-base ${authLink}`}
            >
              Esqueci a senha
            </Link>
          </div>
        </div>
        {robot.box}
        <FormError message={failed} />
        <button type="submit" className={authMainButton} disabled={busy}>
          {busy ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </AuthScreen>
  );
}
