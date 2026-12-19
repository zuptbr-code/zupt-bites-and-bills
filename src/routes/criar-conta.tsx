import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Lock, Mail, Phone, User } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { AuthScreen, authLink, authMainButton } from "@/components/AuthScreen";
import { TextField } from "@/components/Field";
import { pageHead } from "@/lib/head";
import { takesOwnerEmail } from "@/lib/admin";
import { checkPassword, checkProfile, type Profile } from "@/lib/validation";

export const Route = createFileRoute("/criar-conta")({
  head: () => pageHead("Criar conta | Zupt", "Crie a sua conta no Zupt e peça perto de você."),
  component: SignUpPage,
});

/** Nobody creates an account with the Zupt owner's e-mail (seção 8, Dono da Zupt). */
function signUpErrors(form: Profile) {
  const errors = checkProfile(form);
  if (!errors.email && takesOwnerEmail(form.email)) {
    errors.email = "Este e-mail já tem conta. Toque em Entrar.";
  }
  return errors;
}

// Simulated: the account only lives in this tab, there is no database (seção 8).
function SignUpPage() {
  const navigate = useNavigate();
  const { signUp } = useApp();
  const [form, setForm] = useState<Profile>({ name: "", phone: "", email: "" });
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const errors = tried ? signUpErrors(form) : {};
  const passwordError = tried ? (checkPassword(password) ?? undefined) : undefined;
  const change = (field: keyof Profile) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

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
          setTried(true);
          if (Object.keys(signUpErrors(form)).length > 0 || checkPassword(password)) return;
          signUp(form);
          void navigate({ to: "/" });
        }}
        className="space-y-5"
      >
        <TextField
          label="Nome"
          icon={User}
          type="text"
          autoComplete="off"
          placeholder="Como quer ser chamado"
          value={form.name}
          onChange={change("name")}
          error={errors.name}
        />
        <TextField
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
          label="E-mail"
          icon={Mail}
          type="email"
          autoComplete="off"
          placeholder="seu@email.com"
          value={form.email}
          onChange={change("email")}
          error={errors.email}
        />
        <TextField
          label="Senha"
          icon={Lock}
          type="password"
          autoComplete="off"
          placeholder="Crie uma senha"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={passwordError}
        />
        <button type="submit" className={authMainButton}>
          Criar conta
        </button>
      </form>
    </AuthScreen>
  );
}
