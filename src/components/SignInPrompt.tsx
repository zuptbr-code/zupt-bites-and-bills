import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";

import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";

/** Shown in place of a screen that needs the account (fonte da verdade, F5). */
export function SignInPrompt({
  text,
  back,
  withSignUp = false,
}: {
  text: string;
  /** The screen to come back to after signing in. */
  back: string;
  withSignUp?: boolean;
}) {
  return (
    <div className="flex flex-col items-center px-8 pt-16 text-center">
      <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-mint text-brand">
        <UserRound className="size-8" strokeWidth={1.75} />
      </span>
      <h2 className="mt-5 text-2xl font-bold">Entre na sua conta</h2>
      <p className="mt-2 text-base text-muted-foreground">{text}</p>
      <Link
        to="/entrar"
        search={{ volta: back }}
        className="mt-7 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
      >
        Entrar
      </Link>
      {withSignUp && (
        <Link
          to="/criar-conta"
          className="mt-3 flex h-[58px] w-full items-center justify-center rounded-full border border-border bg-card text-[17px] font-bold"
        >
          Criar conta
        </Link>
      )}
    </div>
  );
}

/** The store panel while signed out: the same message, with the way back to shopping. */
export function PanelSignIn({ back }: { back: string }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <ScreenHeader title="Painel da loja">
        <Link to="/" aria-label="Voltar às compras" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <SignInPrompt text="Entre para cuidar das suas lojas e atender os pedidos." back={back} />
    </div>
  );
}
