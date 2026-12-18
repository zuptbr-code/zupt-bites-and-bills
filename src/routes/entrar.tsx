import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useState } from "react";

import { AuthScreen, authLink, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/entrar")({
  head: () => pageHead("Entrar | Zupt", "Entre na sua conta do Zupt para pedir."),
  component: SignInPage,
});

// Only the look for now: nothing typed here is kept or sent anywhere.
function SignInPage() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const goOn = () => void navigate({ to: "/" });

  return (
    <AuthScreen
      title="Entre para pedir"
      subtitle="A sua sacola continua guardada."
      footer={
        <>
          Ainda não tem conta?{" "}
          <Link to="/criar-conta" className={authLink}>
            Criar conta
          </Link>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          goOn();
        }}
        className="space-y-5"
      >
        <TextField label="E-mail" icon={Mail} type="email" autoComplete="off" placeholder="seu@email.com" />
        <div>
          <TextField
            label="Senha"
            icon={Lock}
            type={visible ? "text" : "password"}
            autoComplete="off"
            placeholder="Digite a senha"
            trailing={
              <button
                type="button"
                aria-label={visible ? "Esconder a senha" : "Mostrar a senha"}
                aria-pressed={visible}
                onClick={() => setVisible((value) => !value)}
                className="-mr-3 flex size-11 shrink-0 items-center justify-center text-brand"
              >
                {visible ? <EyeOff className="size-[22px]" /> : <Eye className="size-[22px]" />}
              </button>
            }
          />
          <div className="flex justify-end">
            <Link to="/esqueci-senha" className={`flex h-11 items-center text-base ${authLink}`}>
              Esqueci a senha
            </Link>
          </div>
        </div>
        <button type="submit" className={authMainButton}>
          Entrar
        </button>
        <button
          type="button"
          onClick={goOn}
          className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full border border-google-border bg-card text-base font-medium text-google-text"
        >
          <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Entrar com Google
        </button>
      </form>
    </AuthScreen>
  );
}
