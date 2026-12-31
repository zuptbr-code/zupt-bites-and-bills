// Etapa 104 do plano final (o dono, em 30/12/2026: "Vamos deixar o SMS funcional?"): as regras do
// SMS do código do celular, sem nada do servidor, para os testes do app conferirem.

/** The header where the banco sends the secret it shares with this function. */
export const SMS_SECRET_HEADER = "x-sms-segredo";

/** One SMS with accents (UCS-2) has at most 70 letters; a longer text goes as two and costs double. */
export const SMS_MAX_LETTERS = 70;

/**
 * The SMS of the code: the same sense as the WhatsApp text of the Painel da Zupz
 * (`src/lib/phone-code.ts`), shorter, to fit in one SMS.
 */
export function smsText(code: string): string {
  return `Zupz: seu código é ${code}. Vale 10 minutos. Não passe para ninguém.`;
}

/** Only a celular of Brazil (55, the DDD and 8 or 9 numbers), as the Supabase keeps it. */
export function smsPhone(value: unknown): string | null {
  return typeof value === "string" && /^55[1-9][0-9]{9,10}$/.test(value) ? `+${value}` : null;
}

/** The code of 6 numbers that the Supabase made. */
export function smsCode(value: unknown): string | null {
  return typeof value === "string" && /^[0-9]{6}$/.test(value) ? value : null;
}

/** The conta (Account SID) and the chave (Auth Token) of the Twilio. */
export type TwilioKeys = { sid: string; token: string };

/** The sign-in of the Twilio API. */
export function twilioAuth({ sid, token }: TwilioKeys): string {
  return `Basic ${btoa(`${sid}:${token}`)}`;
}

/** An address of the Twilio API, inside the conta. */
export function twilioUrl(sid: string, path: string): string {
  return `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/${path}`;
}

/** What goes to the Twilio to send one SMS. */
export function twilioMessage(keys: TwilioKeys, from: string, to: string, text: string) {
  return {
    url: twilioUrl(keys.sid, "Messages.json"),
    init: {
      method: "POST",
      headers: {
        Authorization: twilioAuth(keys),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: from, Body: text }).toString(),
    },
  };
}

/** The first number of the conta that sends SMS, from the Twilio list of numbers. */
export function smsNumberOf(list: unknown): string | null {
  const numbers = (list as { incoming_phone_numbers?: unknown } | null)?.incoming_phone_numbers;
  if (!Array.isArray(numbers)) return null;
  for (const one of numbers) {
    const number = one as { phone_number?: unknown; capabilities?: { sms?: unknown } } | null;
    if (typeof number?.phone_number === "string" && number.capabilities?.sms === true) {
      return number.phone_number;
    }
  }
  return null;
}
