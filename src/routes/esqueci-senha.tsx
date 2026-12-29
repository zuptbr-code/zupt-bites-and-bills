import { Link, createFileRoute } from "@tanstack/react-router";
import { KeyRound, Mail, MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { AuthScreen, FormError, authLink, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { NewPasswordFields } from "@/components/NewPasswordFields";
import { useRobotCheck } from "@/components/RobotCheck";
import { isPasswordLink, saveNewPassword, sendPasswordReset } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import { ROBOT_NOT_CHECKED } from "@/lib/robots";
import { newPasswordProblem } from "@/lib/password";
import { checkEmail } from "@/lib/validation";

export const Route = createFileRoute("/esqueci-senha")({
  // "?de=loja" or "?de=entregador": opened by Entrar (loja) or Entrar (entregador), so its
  // links go back there (Etapas 16 and 26).
  validateSearch: z.object({ de: z.enum(["loja", "entregador"]).optional().catch(undefined) }),
  head: () => pageHead("Esqueci a senha | Zupz", "Recupere o acesso à sua conta do Zupz."),
  component: ForgotPage,
});

// Etapa 49: the e-mail is really sent (in the banco de teste, only to the Supabase team). Its
// link opens this same screen, which then asks for the new password.
function ForgotPage() {
  const { de } = Route.useSearch();
  const signInPage =
    de === "loja" ? "/painel/entrar" : de === "entregador" ? "/entregador/entrar" : "/entrar";
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const emailError = tried ? (checkEmail(email) ?? failed ?? undefined) : undefined;
  // Etapa 57: with the protection against robots on, the Supabase asks for the box here too.
  const robot = useRobotCheck();
  const [robotError, setRobotError] = useState<string | null>(null);
  const [fromLink, setFromLink] = useState(false);
  useEffect(() => setFromLink(isPasswordLink(window.location.hash)), []);

  if (fromLink) return <NewPassword signInPage={signInPage} />;

  return (
    <AuthScreen
      title="Esqueceu a senha?"
      subtitle="Informe o e-mail da sua conta."
      footer={
        <>
          Lembrou a senha?{" "}
          <Link to={signInPage} className={`toque-maior ${authLink}`}>
            Entrar
          </Link>
        </>
      }
    >
      {sent ? (
        <div role="status" className="flex flex-col items-center text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
            <MailCheck className="size-8" strokeWidth={1.75} />
          </span>
          <p className="mt-5 text-[17px] leading-snug">
            Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha.
          </p>
          <Link to={signInPage} className={`mt-7 ${authMainButton}`}>
            Voltar para entrar
          </Link>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            setFailed(null);
            setRobotError(null);
            if (checkEmail(email) || busy) return;
            if (robot.missing) {
              setRobotError(ROBOT_NOT_CHECKED);
              return;
            }
            setBusy(true);
            const back = `${window.location.origin}/esqueci-senha${de ? `?de=${de}` : ""}`;
            void sendPasswordReset(email, back, robot.token).then((error) => {
              setBusy(false);
              if (error) {
                setFailed(error);
                robot.done();
              } else setSent(true);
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
          {robot.box}
          <FormError message={robotError} />
          <button type="submit" className={authMainButton} disabled={busy}>
            {busy ? "Enviando…" : "Enviar link"}
          </button>
        </form>
      )}
    </AuthScreen>
  );
}

/** The link of the e-mail: the new password, then back to Entrar. */
function NewPassword({
  signInPage,
}: {
  signInPage: "/entrar" | "/painel/entrar" | "/entregador/entrar";
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <AuthScreen
      title="Crie uma senha nova"
      subtitle="Ela passa a valer para entrar no Zupz."
      footer={
        <>
          Lembrou a senha?{" "}
          <Link to={signInPage} className={`toque-maior ${authLink}`}>
            Entrar
          </Link>
        </>
      }
    >
      {done ? (
        <div role="status" className="flex flex-col items-center text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
            <KeyRound className="size-8" strokeWidth={1.75} />
          </span>
          <p className="mt-5 text-[17px] leading-snug">Pronto! Entre com a senha nova.</p>
          <Link to={signInPage} className={`mt-7 ${authMainButton}`}>
            Entrar
          </Link>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            setFailed(null);
            if (newPasswordProblem(password, confirm) || busy) return;
            setBusy(true);
            void saveNewPassword(password).then((problem) => {
              setBusy(false);
              if (problem) setFailed(problem);
              else setDone(true);
            });
          }}
          className="space-y-5"
        >
          <NewPasswordFields
            password={password}
            confirm={confirm}
            onPassword={setPassword}
            onConfirm={setConfirm}
            tried={tried}
            failed={failed}
          />
          <button type="submit" className={authMainButton} disabled={busy}>
            {busy ? "Salvando…" : "Salvar a senha nova"}
          </button>
        </form>
      )}
    </AuthScreen>
  );
}
