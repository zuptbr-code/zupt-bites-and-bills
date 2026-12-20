import { Link, createFileRoute } from "@tanstack/react-router";
import { Mail, MailCheck } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { AuthScreen, authLink, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { pageHead } from "@/lib/head";
import { checkEmail } from "@/lib/validation";

export const Route = createFileRoute("/esqueci-senha")({
  // "?de=loja" or "?de=entregador": opened by Entrar (loja) or Entrar (entregador), so its
  // links go back there (Etapas 16 and 26).
  validateSearch: z.object({ de: z.enum(["loja", "entregador"]).optional().catch(undefined) }),
  head: () => pageHead("Esqueci a senha | Zupt", "Recupere o acesso à sua conta do Zupt."),
  component: ForgotPage,
});

// Simulated: no e-mail is really sent (fonte da verdade, seção 11).
function ForgotPage() {
  const { de } = Route.useSearch();
  const signInPage =
    de === "loja" ? "/painel/entrar" : de === "entregador" ? "/entregador/entrar" : "/entrar";
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const emailError = tried ? (checkEmail(email) ?? undefined) : undefined;

  return (
    <AuthScreen
      title="Esqueceu a senha?"
      subtitle="Informe o e-mail da sua conta."
      footer={
        <>
          Lembrou a senha?{" "}
          <Link to={signInPage} className={authLink}>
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
            if (checkEmail(email)) return;
            setSent(true);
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
          <button type="submit" className={authMainButton}>
            Enviar link
          </button>
        </form>
      )}
    </AuthScreen>
  );
}
