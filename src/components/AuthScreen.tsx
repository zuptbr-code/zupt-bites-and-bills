import { Eye, EyeOff, Lock } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { TextField } from "@/components/Field";
import { ZuptLogo } from "@/components/ZuptLogo";

export const authMainButton =
  "flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground";
export const authLink = "font-bold text-secondary-foreground";

/** The green top with the logo and the white sheet used by the sign-in screens. */
export function AuthScreen({
  title,
  subtitle,
  children,
  footer,
  compact = false,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  /** Criar conta: a lower top, so the whole form fits the phone without scrolling. */
  compact?: boolean;
  /** Entrar (dono) has no footer (Etapa 16). */
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-brand">
      <header
        className={`relative overflow-hidden px-6 text-brand-foreground ${compact ? "pt-5 pb-11" : "pt-7 pb-[86px]"}`}
      >
        <div
          aria-hidden
          className="absolute -top-10 right-[-60px] h-[80px] w-[270px] rounded-[40px] bg-brand-soft"
        />
        <div
          aria-hidden
          className="absolute right-[-150px] bottom-[-170px] h-[320px] w-[320px] rotate-45 rounded-[48px] bg-brand-soft"
        />
        <div className="relative">
          <ZuptLogo className={`-ml-1 w-auto ${compact ? "h-[38px]" : "h-[62px]"}`} />
          <h1
            className={`leading-tight font-bold ${compact ? "mt-3 text-[24px]" : "mt-7 text-[28px]"}`}
          >
            {title}
          </h1>
          {!compact && <p className="mt-1.5 text-base text-brand-foreground/85">{subtitle}</p>}
        </div>
      </header>
      <main
        className={`relative -mt-7 flex flex-1 flex-col rounded-t-[28px] bg-card px-6 ${compact ? "pt-5 pb-4" : "pt-7 pb-8"}`}
      >
        {children}
        {footer ? (
          <div
            className={`mt-auto space-y-2 text-center text-base text-muted-foreground ${compact ? "pt-3" : "pt-10"}`}
          >
            {footer}
          </div>
        ) : null}
      </main>
    </div>
  );
}

/** The password with the eye that shows it, as in the app's Entrar (screens 46 and 49). */
export function PasswordInput({
  value,
  onChange,
  error,
  placeholder = "Digite a senha",
}: {
  value: string;
  onChange: (value: string) => void;
  error: string | undefined;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      label="Senha"
      icon={Lock}
      type={visible ? "text" : "password"}
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      error={error}
      trailing={
        <button
          type="button"
          aria-label={visible ? "Esconder a senha" : "Mostrar a senha"}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          className="-mr-3 flex size-11 shrink-0 items-center justify-center text-brand"
        >
          {visible ? <EyeOff className="size-[22px]" /> : <Eye className="size-[22px]" />}
        </button>
      }
    />
  );
}

/**
 * "Para testar: …": the example account of the area and the test password of the banco de
 * teste (seção 14.7; Etapa 49, decisão G).
 */
export function TestHint({ email }: { email: string }) {
  // Etapa 59: only on the banco de teste.
  const { testBank } = useApp();
  if (!testBank) return null;
  return (
    <p className="mb-5 rounded-3xl bg-background p-[18px] text-[15px] leading-snug">
      <span className="font-bold">Para testar:</span> {email} e a senha 123456.
    </p>
  );
}

/** Etapa 49: why the banco did not let the person in (wrong password, no internet…). */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-base font-semibold text-secondary-foreground">
      {message}
    </p>
  );
}

/**
 * Etapa 107 do plano final: the account was made and enters by the link sent to the e-mail. The
 * link brings it back to the Entrar of its area, already inside.
 */
export function CheckEmail({ email, signIn }: { email: string; signIn: ReactNode }) {
  return (
    <AuthScreen title="Confirme o seu e-mail" subtitle="Falta só um passo." footer={signIn}>
      <p className="text-base leading-snug">
        Mandamos um link para <span className="font-bold break-all">{email}</span>. Abra o seu
        e-mail e toque no link para entrar.
      </p>
      <p className="mt-4 text-[15px] leading-snug text-muted-foreground">
        Não chegou? Veja na caixa de spam. Ou entre com o seu e-mail e a senha, que mandamos outro.
      </p>
    </AuthScreen>
  );
}
