// Etapa 104 do plano final (o dono, em 30/12/2026: "Vamos deixar o SMS funcional?"): as regras do
// SMS do código do celular, sem nada do servidor, para os testes do app conferirem. Desde
// 31/12/2026, o SMS vai pela Comtele, empresa do Brasil (o dono, sobre a Twilio: "Manda o link de
// outra"; fonte da verdade 7.244).

/** The header where the banco sends the secret it shares with this function. */
export const SMS_SECRET_HEADER = "x-sms-segredo";

/** The Comtele sends in GSM-7: one SMS has at most 160 letters; a longer text costs one more. */
export const SMS_MAX_LETTERS = 160;

/** The address of the Comtele API (the one of the new portal) that sends the SMS. */
export const COMTELE_SEND_URL = "https://api.comtele.com.br/messages/sms/send";

/** The mark the Comtele keeps in its report of sends: no personal data. */
export const COMTELE_TAG = "zupz-codigo";

/**
 * The SMS of the code: the same sense as the WhatsApp text of the Painel da Zupz
 * (`src/lib/phone-code.ts`), in one SMS and without accents, because the Comtele changes the
 * letters to GSM-7 by itself; this way the text that arrives is exactly this one.
 */
export function smsText(code: string): string {
  return `Seu codigo Zupz: ${code}. Vale 10 minutos. Nao passe para ninguem.`;
}

/** Only a celular of Brazil (55, the DDD and 8 or 9 numbers), as the Supabase keeps it and the Comtele takes it. */
export function smsPhone(value: unknown): string | null {
  return typeof value === "string" && /^55[1-9][0-9]{9,10}$/.test(value) ? value : null;
}

/** The code of 6 numbers that the Supabase made. */
export function smsCode(value: unknown): string | null {
  return typeof value === "string" && /^[0-9]{6}$/.test(value) ? value : null;
}

/** The route (canal de envio) of the conta in the Comtele, a number: the Premium, the one for codes. */
export function comteleRoute(value: unknown): number | null {
  const text = typeof value === "string" ? value.trim() : "";
  return /^[1-9][0-9]{0,5}$/.test(text) ? Number(text) : null;
}

/** What goes to the Comtele to send one SMS. */
export function comteleMessage(key: string, route: number, to: string, text: string) {
  return {
    url: COMTELE_SEND_URL,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key },
      body: JSON.stringify({
        receivers: [to],
        contactGroups: [],
        message: text,
        route,
        tag: COMTELE_TAG,
      }),
    },
  };
}

/** The Comtele took the SMS: its answer says hasError false. */
export function comteleTookIt(answer: unknown): boolean {
  return (
    typeof answer === "object" &&
    answer !== null &&
    (answer as { hasError?: unknown }).hasError === false
  );
}

/**
 * What the Comtele said when it refused, for the registro of the function: short, and with every
 * run of 4 or more numbers covered, so that no celular or code goes there.
 */
export function comteleSaid(answer: unknown): string {
  const said = (answer ?? {}) as { message?: unknown; error?: unknown };
  const text = [said.message, said.error].find((one): one is string => typeof one === "string");
  return (text ?? "").replace(/[0-9]{4,}/g, "•").slice(0, 120);
}
