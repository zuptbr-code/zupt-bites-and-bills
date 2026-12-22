import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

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
import { STORE_ACCOUNT_EMAIL } from "@/lib/sample-data";
import { checkPassword } from "@/lib/validation";

export const Route = createFileRoute("/painel/entrar")({
  validateSearch: z.object({ volta: z.string().optional() }),
  head: () =>
    pageHead("Entrar no Painel da loja | Zupt", "Entre na sua conta de loja do Zupt.", true),
  component: StoreSignInPage,
});

/**
 * Tela 46 — Entrar (loja), Etapa 16. Simulated: any valid e-mail and password enter, because
 * there is no database (seção 14.8).
 */
function StoreSignInPage() {
  const { volta } = Route.useSearch();
  const router = useRouter();
  const { storeSignIn } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const robot = useRobotCheck();
  const emailError = tried ? (signInEmailError(email) ?? undefined) : undefined;
  const passwordError = tried ? (checkPassword(password) ?? undefined) : undefined;

  return (
    <AuthScreen
      title="Painel da loja"
      subtitle="Receba pedidos e cuide da sua loja no Zupt."
      footer={
        <>
          <p>
            Ainda não vende no Zupt?{" "}
            <Link to="/painel/criar-conta" className={authLink}>
              Criar conta de loja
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
      <TestHint email={STORE_ACCOUNT_EMAIL} />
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
          void storeSignIn(email, password, robot.token).then((error) => {
            setBusy(false);
            if (error) {
              setFailed(error);
              robot.done();
            } else router.history.push(panelReturn(volta, "/painel"));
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
              search={{ de: "loja" }}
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
