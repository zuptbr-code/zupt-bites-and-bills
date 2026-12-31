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

// Etapa F4 da finalização (decisão D2): sem SMS pago, o código chega pelo WhatsApp. O dono da
// Zupt vê no Painel da Zupt os códigos pedidos nos últimos 10 minutos e manda cada um com um
// toque (o WhatsApp abre com a mensagem pronta para o celular da pessoa).
// Etapa 104 (plano final): com o SMS ligado no banco, o código também vai por SMS, pela Comtele
// (`supabase/functions/sms`); isto continua para quando o SMS não chegar.

/** A code asked in the last 10 minutes, as the banco gives it to the dono only. */
export type OwnerCode = { phone: string; code: string; name: string; createdAt: string };

/** The codes the banco sent; anything damaged is left out. */
export function readOwnerCodes(value: unknown): OwnerCode[] {
  if (!Array.isArray(value)) return [];
  const codes: OwnerCode[] = [];
  for (const row of value) {
    if (!row || typeof row !== "object") continue;
    const { phone, code, name, created_at: createdAt } = row as Record<string, unknown>;
    if (
      typeof phone !== "string" ||
      typeof code !== "string" ||
      typeof createdAt !== "string" ||
      !new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code)
    ) {
      continue;
    }
    codes.push({ phone, code, name: typeof name === "string" ? name.trim() : "", createdAt });
  }
  return codes;
}

/** The message that goes by WhatsApp. */
export function codeMessage(code: string) {
  return `Zupz: o seu código é ${code}. Ele vale 10 minutos. Não passe para ninguém.`;
}

/** WhatsApp with the person's phone (with or without the 55) and the message ready. */
export function codeWhatsappLink(phone: string, code: string) {
  const digits = phoneDigits(phone);
  const full = digits.length === 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(codeMessage(code))}`;
}

/** "(35) 97777-0001" from the phone the banco keeps ("5535977770001"). */
export function codePhone(phone: string) {
  const digits = phoneDigits(phone).replace(/^55(?=\d{11}$)/, "");
  if (digits.length !== 11) return phone;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}
