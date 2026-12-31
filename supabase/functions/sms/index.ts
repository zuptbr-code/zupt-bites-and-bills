// Etapa 104 do plano final (o dono, em 30/12/2026: "Vamos deixar o SMS funcional?"): manda o código
// do celular por SMS, pela Comtele (desde 31/12/2026; antes, a Twilio). Só o banco chama esta função
// (o gancho de SMS, quando o envio está ligado), com o segredo que os dois combinam, do mesmo jeito
// da função de avisos. A chave da Comtele fica nos segredos do Supabase, nunca no app, no GitHub ou
// no chat. Se o SMS não sair, o código continua guardado e a pessoa recebe pelo WhatsApp, como antes.
import { sameSecret } from "../avisos/segredo.ts";
import {
  SMS_SECRET_HEADER,
  comteleMessage,
  comteleRoute,
  comteleSaid,
  comteleTookIt,
  smsCode,
  smsPhone,
  smsText,
} from "./regras.ts";

const answer = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method !== "POST") return answer({ erro: "só POST" }, 405);
  if (!sameSecret(req.headers.get(SMS_SECRET_HEADER), Deno.env.get("SMS_SEGREDO"))) {
    return answer({ erro: "sem o segredo" }, 401);
  }
  const body = (await req.json().catch(() => null)) as { phone?: unknown; code?: unknown } | null;
  const to = smsPhone(body?.phone);
  const code = smsCode(body?.code);
  if (!to || !code) return answer({ erro: "celular ou código fora do formato" }, 400);

  const key = Deno.env.get("COMTELE_API_KEY")?.trim();
  if (!key) return answer({ enviado: false, motivo: "sem a chave da Comtele" });
  const route = comteleRoute(Deno.env.get("COMTELE_ROUTE"));
  if (!route) return answer({ enviado: false, motivo: "sem a rota da Comtele" });

  const { url, init } = comteleMessage(key, route, to, smsText(code));
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res) return answer({ enviado: false, motivo: "a Comtele não respondeu" }, 502);
  const got: unknown = await res.json().catch(() => null);
  if (!res.ok || !comteleTookIt(got)) {
    // Só a situação e o que a Comtele disse, sem números: nunca o celular nem o código.
    const said = comteleSaid(got);
    console.error("sms: a Comtele recusou", res.status, said);
    return answer({ enviado: false, motivo: `Comtele ${res.status}`, detalhe: said }, 502);
  }
  return answer({ enviado: true });
});
