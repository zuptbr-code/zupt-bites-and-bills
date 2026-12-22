// A senha nova (pedido do dono, 22/12/2026): criar conta e "Esqueci a senha" pedem uma senha
// razoável, com o termômetro e a confirmação. Entrar continua aceitando as senhas de antes.

/** The smallest size of a new password. */
export const NEW_PASSWORD_LENGTH = 8;

export type PasswordStrength = "fraca" | "razoavel" | "forte";

export const STRENGTH_LABEL: Record<PasswordStrength, string> = {
  fraca: "Senha fraca",
  razoavel: "Senha razoável",
  forte: "Senha forte",
};

export const NEW_PASSWORD_HINT = "Use 8 ou mais, com letras e números.";
export const PASSWORDS_DIFFERENT = "As duas senhas não são iguais.";
export const CONFIRM_MISSING = "Digite a senha de novo.";

const hasLetter = (password: string) => /\p{L}/u.test(password);
const hasNumber = (password: string) => /\d/.test(password);

/**
 * Razoável: 8 or more, with letters and numbers. Forte: also 10 or more with capital and small
 * letters, or with a sign like ! or @. Null while it is empty.
 */
export function passwordStrength(password: string): PasswordStrength | null {
  if (!password) return null;
  if (password.length < NEW_PASSWORD_LENGTH || !hasLetter(password) || !hasNumber(password)) {
    return "fraca";
  }
  const mixedCase = /\p{Lu}/u.test(password) && /\p{Ll}/u.test(password);
  const sign = /[^\p{L}\d\s]/u.test(password);
  return password.length >= 10 && (mixedCase || sign) ? "forte" : "razoavel";
}

/** What is missing in a new password, or null when it is at least razoável. */
export function checkNewPassword(password: string) {
  if (password.length < NEW_PASSWORD_LENGTH) {
    return `A senha precisa ter ${NEW_PASSWORD_LENGTH} letras ou números, ou mais.`;
  }
  if (!hasLetter(password) || !hasNumber(password)) {
    return "Use letras e números na senha.";
  }
  return null;
}

/** The second password must be the same as the first. */
export function checkConfirm(password: string, confirm: string) {
  if (!confirm) return CONFIRM_MISSING;
  return confirm === password ? null : PASSWORDS_DIFFERENT;
}

/** Both checks together: null when the new password can be saved. */
export function newPasswordProblem(password: string, confirm: string) {
  return checkNewPassword(password) ?? checkConfirm(password, confirm);
}
