import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Lock, Mail, Phone, User } from "lucide-react";

import { AuthScreen, authLink, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/criar-conta")({
  head: () => pageHead("Criar conta | Zupt", "Crie a sua conta no Zupt e peça perto de você."),
  component: SignUpPage,
});

// Only the look for now: nothing typed here is kept or sent anywhere.
function SignUpPage() {
  const navigate = useNavigate();

  return (
    <AuthScreen
      title="Crie a sua conta"
      subtitle="Leva menos de um minuto."
      footer={
        <>
          Já tem conta?{" "}
          <Link to="/entrar" className={authLink}>
            Entrar
          </Link>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void navigate({ to: "/" });
        }}
        className="space-y-5"
      >
        <TextField label="Nome" icon={User} type="text" autoComplete="off" placeholder="Como quer ser chamado" />
        <TextField label="Celular" icon={Phone} type="tel" autoComplete="off" placeholder="(00) 00000-0000" />
        <TextField label="E-mail" icon={Mail} type="email" autoComplete="off" placeholder="seu@email.com" />
        <TextField label="Senha" icon={Lock} type="password" autoComplete="off" placeholder="Crie uma senha" />
        <button type="submit" className={authMainButton}>
          Criar conta
        </button>
      </form>
    </AuthScreen>
  );
}
