import { Link, createFileRoute, useRouter } from "@tanstack/react-router";
import { Mail, Phone, User } from "lucide-react";
import { useEffect, useState } from "react";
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
import { GoogleButton } from "@/components/GoogleButton";
import { LegalLinks } from "@/components/LegalPage";
import { useRobotCheck } from "@/components/RobotCheck";
import { panelReturn, signInEmailError } from "@/lib/account";
import { googleReady, isGoogleReturn } from "@/lib/auth";
import { COURIER_PHONE_HINT } from "@/lib/courier";
import { pageHead } from "@/lib/head";
import { ROBOT_NOT_CHECKED } from "@/lib/robots";
import { COURIER_ACCOUNT_EMAIL } from "@/lib/sample-data";
import { checkName, checkPassword, checkPhone } from "@/lib/validation";

export const Route = createFileRoute("/entregador/entrar")({
  validateSearch: z.object({ volta: linkText }),
  head: () =>
    pageHead("Entrar | App do entregador", "Entre na sua conta de entregador do Zupz.", true),
  component: CourierSignInPage,
});

/**
 * Tela 56 — Entrar (entregador), Etapa 26. Simulated: any valid password enters the conta de
 * entregador of the e-mail typed, because there is no database (seção 15.8). Entrar com Google
 * (pedido do dono, 28/12/2026): as in the Painel da loja, only when the banco has Google on; a
 * Google account that is not a courier yet completes the name and the celular in Falta pouco.
 */
function CourierSignInPage() {
  const { volta } = Route.useSearch();
  const router = useRouter();
  const { courierSignIn, courierSignInWithGoogle, finishCourierGoogleSignIn } = useApp();
  const [google, setGoogle] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [missing, setMissing] = useState<{ name: string } | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const robot = useRobotCheck();
  // Etapa 49: whether the e-mail has a conta de entregador is said by the banco.
  const emailError = tried ? (signInEmailError(email) ?? undefined) : undefined;
  const passwordError = tried ? (checkPassword(password) ?? undefined) : undefined;

  useEffect(() => {
    let alive = true;
    void googleReady().then((on) => alive && setGoogle(on));
    return () => {
      alive = false;
    };
  }, []);

  // Back from the Google screen: the entrada comes in the address (read once, then cleared).
  useEffect(() => {
    const hash = window.location.hash;
    if (!isGoogleReturn(hash)) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setGoogleBusy(true);
    void finishCourierGoogleSignIn(hash).then((result) => {
      setGoogleBusy(false);
      if (result === null) router.history.push(panelReturn(volta, "/entregador"));
      else if (typeof result === "string") setFailed(result);
      else setMissing(result.missing);
    });
    // Runs once, when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (missing) {
    return (
      <AlmostThere
        name={missing.name}
        onDone={() => router.history.push(panelReturn(volta, "/entregador"))}
        onOther={() => setMissing(null)}
      />
    );
  }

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
        {google && (
          <>
            <GoogleButton
              busy={googleBusy}
              onClick={() => {
                setFailed(null);
                setGoogleBusy(true);
                void courierSignInWithGoogle(window.location.href).then((error) => {
                  if (error) {
                    setGoogleBusy(false);
                    setFailed(error);
                  }
                });
              }}
            />
            <p className="-mt-2 text-center text-sm leading-snug text-muted-foreground">
              Ao entrar com o Google, você aceita os{" "}
              <LegalLinks from="entrar-entregador" className={authLink} />
            </p>
          </>
        )}
      </form>
    </AuthScreen>
  );
}

/**
 * Falta pouco: the Google account is not a courier yet. The name (from Google, to change) and
 * the celular, by which the stores find the courier, as in Criar conta de entregador.
 */
function AlmostThere({
  name: googleName,
  onDone,
  onOther,
}: {
  name: string;
  onDone: () => void;
  onOther: () => void;
}) {
  const { completeCourierGoogleSignIn, courierSignOut } = useApp();
  const [name, setName] = useState(googleName);
  const [phone, setPhone] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const nameError = tried ? (checkName(name) ?? undefined) : undefined;
  const phoneError = tried ? (checkPhone(phone) ?? undefined) : undefined;

  return (
    <AuthScreen
      title="Falta pouco"
      subtitle="Para terminar a sua conta de entregador, diga o seu nome e o seu celular."
      footer={
        <p>
          <button
            type="button"
            onClick={() => {
              // Another Google account: leaves this one (only in the app do entregador).
              courierSignOut();
              onOther();
            }}
            className={`inline-flex h-11 items-center ${authLink}`}
          >
            Entrar com outra conta
          </button>
        </p>
      }
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          setFailed(null);
          if (checkName(name) || checkPhone(phone) || busy) return;
          setBusy(true);
          void completeCourierGoogleSignIn({ name, phone }).then((error) => {
            setBusy(false);
            if (error) setFailed(error);
            else onDone();
          });
        }}
        className="space-y-5"
      >
        <TextField
          label="Nome"
          icon={User}
          type="text"
          autoComplete="off"
          placeholder="Seu nome"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={nameError}
        />
        <TextField
          label="Celular"
          icon={Phone}
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          placeholder="(00) 00000-0000"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          error={phoneError}
          hint={COURIER_PHONE_HINT}
        />
        <FormError message={failed} />
        <button type="submit" className={authMainButton} disabled={busy}>
          {busy ? "Criando…" : "Criar conta de entregador"}
        </button>
      </form>
    </AuthScreen>
  );
}
