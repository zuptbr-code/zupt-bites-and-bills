import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut, Mail, Phone, User } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { TextField } from "@/components/Field";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { storeAccountErrors } from "@/lib/account";
import { pageHead } from "@/lib/head";
import type { Profile } from "@/lib/validation";

export const Route = createFileRoute("/painel/conta")({
  head: () => pageHead("Minha conta | Painel da loja", "A sua conta de loja do Zupt.", true),
  component: StoreAccountPage,
});

/** Tela 48 — Minha conta (loja), Etapa 16. */
function StoreAccountPage() {
  const { ready, storeSignedIn, storeProfile } = useApp();
  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back="/painel/conta" />;
  // The saved account is only known once the app is ready.
  return <AccountForm start={storeProfile} />;
}

function AccountForm({ start }: { start: Profile }) {
  const { catalog, saveStoreAccount, storeSignOut } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<Profile>(start);
  const [tried, setTried] = useState(false);
  const errors = tried ? storeAccountErrors(form, catalog, start.email) : {};
  const change = (field: keyof Profile) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title="Minha conta" subtitle="Painel da loja">
        <Link to="/painel" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <form
        id="minha-conta"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (Object.keys(storeAccountErrors(form, catalog, start.email)).length > 0) return;
          saveStoreAccount(form);
          void navigate({ to: "/painel" });
        }}
        className="space-y-5 px-5 pt-3"
      >
        <TextField
          label="Nome"
          icon={User}
          type="text"
          autoComplete="off"
          placeholder="Seu nome"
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
      </form>

      <div className="px-5 pt-8">
        <button
          type="button"
          onClick={() => {
            // Leave first, so the screen does not ask to sign in again on the way out.
            void navigate({ to: "/painel/entrar" }).then(storeSignOut);
          }}
          className="flex h-12 w-fit items-center gap-3 text-base font-semibold text-muted-foreground"
        >
          <LogOut className="size-5" strokeWidth={2} />
          Sair da conta de loja
        </button>
        <Link
          to="/"
          className="mt-2 flex h-12 w-fit items-center text-base font-bold text-secondary-foreground"
        >
          Ir para o app de compras
        </Link>
      </div>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form="minha-conta"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </div>
  );
}
