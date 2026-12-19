import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Mail, Phone, User } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { TextField } from "@/components/Field";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { SignInPrompt } from "@/components/SignInPrompt";
import { pageHead } from "@/lib/head";
import { takesOwnerEmail } from "@/lib/admin";
import { checkProfile, type Profile } from "@/lib/validation";

export const Route = createFileRoute("/perfil_/editar")({
  head: () =>
    pageHead("Editar perfil | Zupt", "Troque o seu nome, celular e e-mail no Zupt.", true),
  component: EditProfilePage,
});

function EditProfilePage() {
  const { ready, profile, signedIn } = useApp();

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title="Editar perfil">
        <Link to="/perfil" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      {!ready ? null : signedIn ? (
        // The saved profile is only known once the app is ready.
        <ProfileForm start={profile} />
      ) : (
        <SignInPrompt text="Entre para editar o seu perfil." back="/perfil/editar" />
      )}
    </div>
  );
}

/** Nobody else takes the Zupt owner's e-mail (seção 8, Dono da Zupt). */
function profileErrors(form: Profile, startEmail: string) {
  const errors = checkProfile(form);
  if (!errors.email && takesOwnerEmail(form.email, startEmail)) {
    errors.email = "Este e-mail já tem conta.";
  }
  return errors;
}

function ProfileForm({ start }: { start: Profile }) {
  const { saveProfile } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<Profile>(start);
  const [tried, setTried] = useState(false);
  const errors = tried ? profileErrors(form, start.email) : {};
  const change = (field: keyof Profile) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  return (
    <>
      <form
        id="editar-perfil"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (Object.keys(profileErrors(form, start.email)).length > 0) return;
          saveProfile(form);
          void navigate({ to: "/perfil" });
        }}
        className="space-y-5 px-5 pt-3"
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
      </form>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form="editar-perfil"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </>
  );
}
