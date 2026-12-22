import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Mail, Phone, User } from "lucide-react";
import { useState } from "react";

import { appDialogClass, appQuietButtonClass, useApp } from "@/components/AppProvider";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TextField } from "@/components/Field";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { SignInPrompt } from "@/components/SignInPrompt";
import { NO_CONNECTION } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import { DELETE_BLOCKED, OWNER_EMAIL_TAKEN, canDeleteAccount } from "@/lib/account";
import { isOwnerEmail } from "@/lib/admin";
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

/** The Zupt owner's e-mail belongs only to the Painel da Zupt (Etapa 16). */
function profileErrors(form: Profile) {
  const errors = checkProfile(form);
  if (!errors.email && isOwnerEmail(form.email)) errors.email = OWNER_EMAIL_TAKEN;
  return errors;
}

function ProfileForm({ start }: { start: Profile }) {
  const { saveProfile } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<Profile>(start);
  const [tried, setTried] = useState(false);
  const errors = tried ? profileErrors(form) : {};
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
          if (Object.keys(profileErrors(form)).length > 0) return;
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

      <DeleteAccount />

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

/**
 * "Excluir minha conta" (seção 8, LGPD): at the end of the screen, in every customer account
 * (Etapa 16). With an order on its way it does not delete; otherwise it asks first.
 */
function DeleteAccount() {
  const { orders, deleteAccount, notify } = useApp();
  const navigate = useNavigate();
  const [blocked, setBlocked] = useState(false);
  const [asking, setAsking] = useState(false);

  return (
    <div className="px-5 pt-10">
      <button
        type="button"
        onClick={() => {
          if (!canDeleteAccount(orders)) return setBlocked(true);
          setBlocked(false);
          setAsking(true);
        }}
        className="flex h-[52px] w-full items-center justify-center rounded-full border-2 border-border bg-card text-[17px] font-semibold text-destructive"
      >
        Excluir minha conta
      </button>
      {blocked && (
        <p role="alert" className="mt-2 text-sm font-semibold text-secondary-foreground">
          {DELETE_BLOCKED}
        </p>
      )}

      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Excluir sua conta?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Seus dados, endereços e lojas favoritas serão apagados. Os pedidos que você já fez
              continuam com as lojas, sem o seu nome, o seu celular e o seu endereço (só o bairro).
              Isso não tem volta.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              onClick={() => {
                if (!canDeleteAccount(orders)) {
                  setAsking(false);
                  return setBlocked(true);
                }
                // Etapa 49: the account is erased in the banco do Zupt.
                void deleteAccount().then((ok) => {
                  setAsking(false);
                  if (ok) void navigate({ to: "/entrar", search: { conta: "excluida" } });
                  else notify("Não deu para excluir a conta", NO_CONNECTION);
                });
              }}
              className="h-12 rounded-full bg-destructive text-base font-bold text-destructive-foreground"
            >
              Excluir conta
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
