import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { AuthScreen, PasswordInput, TestHint, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { ownerEmailError, panelReturn } from "@/lib/account";
import { OWNER_EMAIL } from "@/lib/admin";
import { pageHead } from "@/lib/head";
import { checkPassword } from "@/lib/validation";

export const Route = createFileRoute("/admin/entrar")({
  validateSearch: z.object({ volta: z.string().optional() }),
  head: () => pageHead("Entrar | Painel da Zupt", "Área do dono da Zupt.", true),
  component: OwnerSignInPage,
});

/**
 * Tela 49 — Entrar (dono), Etapa 16. Only the owner's e-mail enters, with any valid password
 * (there is no database). No Criar conta, Google or Esqueci a senha: one account only.
 */
function OwnerSignInPage() {
  const { volta } = Route.useSearch();
  const router = useRouter();
  const { ownerSignIn } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const emailError = tried ? (ownerEmailError(email) ?? undefined) : undefined;
  const passwordError = tried ? (checkPassword(password) ?? undefined) : undefined;

  return (
    <AuthScreen title="Painel da Zupt" subtitle="Entre com a conta do dono da Zupt.">
      <TestHint email={OWNER_EMAIL} />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (ownerEmailError(email) || checkPassword(password)) return;
          if (!ownerSignIn(email)) return;
          router.history.push(panelReturn(volta, "/admin"));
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
        <PasswordInput value={password} onChange={setPassword} error={passwordError} />
        <button type="submit" className={authMainButton}>
          Entrar
        </button>
      </form>
    </AuthScreen>
  );
}
