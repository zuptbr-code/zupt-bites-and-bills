// Etapa 104 do plano final (o dono, em 30/12/2026: "Vamos deixar o SMS funcional?"): manda o código
// do celular por SMS, pela Twilio. Só o banco chama esta função (o gancho de SMS, quando o envio
// está ligado), com o segredo que os dois combinam, do mesmo jeito da função de avisos. A conta e
// a chave da Twilio ficam nos segredos do Supabase, nunca no app, no GitHub ou no chat. Se o SMS
// não sair, o código continua guardado e a pessoa recebe pelo WhatsApp, como antes.
import { sameSecret } from "../avisos/segredo.ts";
import {
  SMS_SECRET_HEADER,
  smsCode,
  smsNumberOf,
  smsPhone,
  smsText,
  twilioAuth,
  twilioMessage,
  twilioUrl,
  type TwilioKeys,
} from "./regras.ts";

const answer = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/** The number that sends the SMS: TWILIO_FROM, or else the first SMS number of the conta. */
let knownFrom: string | null = null;
async function fromNumber(keys: TwilioKeys): Promise<string | null> {
  const saved = Deno.env.get("TWILIO_FROM")?.trim();
  if (saved) return saved;
  if (knownFrom) return knownFrom;
  const res = await fetch(twilioUrl(keys.sid, "IncomingPhoneNumbers.json?PageSize=20"), {
    headers: { Authorization: twilioAuth(keys) },
  }).catch(() => null);
  if (!res?.ok) return null;
  knownFrom = smsNumberOf(await res.json().catch(() => null));
  return knownFrom;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return answer({ erro: "só POST" }, 405);
  if (!sameSecret(req.headers.get(SMS_SECRET_HEADER), Deno.env.get("SMS_SEGREDO"))) {
    return answer({ erro: "sem o segredo" }, 401);
  }
  const body = (await req.json().catch(() => null)) as { phone?: unknown; code?: unknown } | null;
  const to = smsPhone(body?.phone);
  const code = smsCode(body?.code);
  if (!to || !code) return answer({ erro: "celular ou código fora do formato" }, 400);

  const sid = Deno.env.get("TWILIO_ACCOUNT_SID")?.trim();
  const token = Deno.env.get("TWILIO_AUTH_TOKEN")?.trim();
  if (!sid || !token) return answer({ enviado: false, motivo: "sem a conta da Twilio" });
  const keys = { sid, token };
  const from = await fromNumber(keys);
  if (!from) return answer({ enviado: false, motivo: "sem número de SMS na Twilio" });

  const { url, init } = twilioMessage(keys, from, to, smsText(code));
  const res = await fetch(url, init).catch(() => null);
  if (!res) return answer({ enviado: false, motivo: "a Twilio não respondeu" }, 502);
  const got = (await res.json().catch(() => ({}))) as { code?: unknown; status?: unknown };
  if (!res.ok) {
    // Só o número do erro da Twilio: nunca o celular nem o código.
    console.error("sms: a Twilio recusou", res.status, got.code);
    return answer({ enviado: false, motivo: `Twilio ${String(got.code ?? res.status)}` }, 502);
  }
  return answer({ enviado: true, situacao: got.status ?? null });
});
