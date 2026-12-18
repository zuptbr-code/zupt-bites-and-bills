import { Link, createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import { AuthScreen, authLink, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/esqueci-senha")({
  head: () => pageHead("Esqueci a senha | Zupt", "Recupere o acesso à sua conta do Zupt."),
  component: ForgotPage,
});

// Only the look for now: no e-mail is sent, so the button opens the "Em breve" notice.
function ForgotPage() {
  const { comingSoon } = useApp();

  return (
    <AuthScreen
      title="Esqueceu a senha?"
      subtitle="Informe o e-mail da sua conta."
      footer={
        <>
          Lembrou a senha?{" "}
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
          comingSoon();
        }}
        className="space-y-5"
      >
        <TextField label="E-mail" icon={Mail} type="email" autoComplete="off" placeholder="seu@email.com" />
        <button type="submit" className={authMainButton}>
          Enviar link
        </button>
      </form>
    </AuthScreen>
  );
}
