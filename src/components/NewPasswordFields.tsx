import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";

import { TextField } from "@/components/Field";
import {
  NEW_PASSWORD_HINT,
  STRENGTH_LABEL,
  checkConfirm,
  checkNewPassword,
  passwordStrength,
  type PasswordStrength,
} from "@/lib/password";

const BAR_COLOR: Record<PasswordStrength, string> = {
  fraca: "bg-destructive",
  razoavel: "bg-sun-deep",
  forte: "bg-success",
};
const BARS: Record<PasswordStrength, number> = { fraca: 1, razoavel: 2, forte: 3 };

/** The thermometer under the new password: three bars and the word. */
export function PasswordMeter({ password }: { password: string }) {
  const strength = passwordStrength(password);
  if (!strength) return <p className="mt-1.5 text-sm text-muted-foreground">{NEW_PASSWORD_HINT}</p>;
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={`h-1.5 flex-1 rounded-full ${bar <= BARS[strength] ? BAR_COLOR[strength] : "bg-muted"}`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-sm font-semibold">
        {STRENGTH_LABEL[strength]}
        {strength === "fraca" && (
          <span className="font-normal text-muted-foreground"> · {NEW_PASSWORD_HINT}</span>
        )}
      </p>
    </div>
  );
}

/**
 * The new password and its confirmation (criar conta and "Esqueci a senha"), with the eye that
 * shows both and the thermometer.
 */
export function NewPasswordFields({
  password,
  confirm,
  onPassword,
  onConfirm,
  tried,
  failed,
  placeholder = "Crie uma senha",
  compact = false,
}: {
  password: string;
  confirm: string;
  onPassword: (value: string) => void;
  onConfirm: (value: string) => void;
  tried: boolean;
  /** A problem from the banco, shown under the password. */
  failed?: string | null | undefined;
  placeholder?: string;
  /** Criar conta: the labels are read aloud but not shown. */
  compact?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const passwordError = tried ? (checkNewPassword(password) ?? failed ?? undefined) : undefined;
  const confirmError =
    tried && !checkNewPassword(password)
      ? (checkConfirm(password, confirm) ?? undefined)
      : undefined;
  const eye = (
    <button
      type="button"
      aria-label={visible ? "Esconder a senha" : "Mostrar a senha"}
      aria-pressed={visible}
      onClick={() => setVisible((current) => !current)}
      className="-mr-3 flex size-11 shrink-0 items-center justify-center text-brand"
    >
      {visible ? <EyeOff className="size-[22px]" /> : <Eye className="size-[22px]" />}
    </button>
  );
  return (
    <>
      <div>
        <TextField
          label="Senha"
          compact={compact}
          icon={Lock}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          placeholder={placeholder}
          value={password}
          onChange={(event) => onPassword(event.target.value)}
          error={passwordError}
          trailing={eye}
        />
        {!passwordError && <PasswordMeter password={password} />}
      </div>
      <TextField
        label="Confirme a senha"
        compact={compact}
        icon={Lock}
        type={visible ? "text" : "password"}
        autoComplete="new-password"
        placeholder="Digite a senha de novo"
        value={confirm}
        onChange={(event) => onConfirm(event.target.value)}
        error={confirmError}
      />
    </>
  );
}
