// Etapa 57 (S3, plano do banco): o celular confirmado por código. Sempre para o entregador
// (a loja liga o entregador pelo celular); para o cliente, no primeiro pedido. The banco sends
// a code of 6 numbers to the phone and keeps, in the account, the phone that was confirmed.
import { phoneDigits } from "./validation";

export const CODE_LENGTH = 6;
/** Seconds before "Mandar de novo" (the banco sends at most one code a minute). */
export const RESEND_SECONDS = 60;

export const WRONG_CODE = "O código não confere ou já venceu. Confira ou peça outro.";
export const PHONE_IN_OTHER_ACCOUNT = "Este celular já está confirmado em outra conta.";
export const WAIT_TO_RESEND = "Espere um minuto para pedir outro código.";

/** The phone as the banco sends codes to it: +55 and the 11 numbers. */
export function phoneForCode(phone: string) {
  const digits = phoneDigits(phone);
  return digits.length === 11 ? `+55${digits}` : null;
}

/** The phone confirmed in the account, only its numbers and without the 55, or null. */
export function confirmedOf(user: { phone?: string | null; phone_confirmed_at?: string | null }) {
  if (!user.phone_confirmed_at || !user.phone) return null;
  const digits = phoneDigits(user.phone).replace(/^55(?=\d{11}$)/, "");
  return digits || null;
}

/** The phone typed in the account is the one confirmed by code. */
export function isConfirmed(confirmed: string | null | undefined, phone: string) {
  return !!confirmed && confirmed === phoneDigits(phone);
}

/** 6 numbers. */
export function checkCode(code: string) {
  return new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code) ? null : "Digite os 6 números do código.";
}

/** "(35) 9••••-3401": the phone the code went to, with the middle hidden. */
export function hiddenPhone(phone: string) {
  const digits = phoneDigits(phone);
  if (digits.length !== 11) return phone;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)}••••-${digits.slice(7)}`;
}
