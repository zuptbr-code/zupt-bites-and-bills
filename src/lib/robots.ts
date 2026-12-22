// Etapa 57 (S3, fonte da verdade 17.16): a proteção contra robôs no Entrar, no Criar conta e no
// "Esqueci a senha". Fica DESLIGADA e INVISÍVEL até o dono criar a chave num serviço grátis
// (Cloudflare Turnstile ou hCaptcha). Sem a chave, as telas e o banco fazem tudo como antes.
//
// Duas chaves:
// - a chave pública (site key) entra aqui, em ROBOT_CHECK; ela não é segredo, como a chave
//   pública do Supabase;
// - a chave secreta vai só no painel do Supabase (Authentication → Attack Protection), digitada
//   pelo dono; nunca no app nem no GitHub.
// Ordem para ligar sem trancar ninguém: primeiro a chave pública aqui e o app publicado; só
// depois a chave secreta no Supabase.

export type RobotProvider = "turnstile" | "hcaptcha";

export type RobotCheckSetting = { provider: RobotProvider; siteKey: string };

/** Desligada até o dono criar a chave (Etapa 57). Ex.: { provider: "turnstile", siteKey: "…" }. */
export const ROBOT_CHECK: RobotCheckSetting | null = null;

/**
 * Asks the box for a token to send to the Supabase. Each token is good for one try only; when
 * the last one was used, the box checks again. Undefined when there is no token.
 */
export type RobotToken = () => Promise<string | undefined>;

export const ROBOT_NOT_CHECKED = "Confirme na caixinha que você não é um robô.";
export const ROBOT_FAILED =
  "Não deu para confirmar que você não é um robô. Confirme de novo na caixinha e tente outra vez.";
export const ROBOT_NOT_LOADED =
  "Não deu para abrir a caixinha de confirmação. Confira a internet e tente de novo.";

/** How long to wait for the box to check again (the second try of Criar conta). */
export const ROBOT_WAIT_MS = 60_000;

/** The box only exists with a public key. */
export function robotCheckOn(
  setting: RobotCheckSetting | null | undefined,
): setting is RobotCheckSetting {
  return !!setting && setting.siteKey.trim() !== "";
}

/** The provider's page script, loaded only when the box is on. */
export function robotScriptUrl(provider: RobotProvider) {
  return provider === "turnstile"
    ? "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    : "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&hl=pt";
}

/** The widest box that fits: the small one on phones narrower than the normal box (320 px). */
export function robotBoxSize(provider: RobotProvider, width: number) {
  if (width < 303) return "compact" as const;
  return provider === "turnstile" ? ("flexible" as const) : ("normal" as const);
}

/** Whether the Supabase refused the sign-in because the box was not confirmed. */
export function isRobotError(
  error: { message?: string | undefined; code?: string | undefined } | null | undefined,
) {
  if (!error) return false;
  return error.code === "captcha_failed" || (error.message ?? "").toLowerCase().includes("captcha");
}
