// Etapa 99 do plano final (ordem do dono em 30/12/2026: "Então vamos fazer as etapas"): o que só
// o banco pede à função de avisos (o pedido novo, o chamado e as etapas do pedido do cliente) vem
// com o segredo que o banco e a função combinam. O segredo fica guardado no Supabase (no cofre do
// banco e nos segredos da função), nunca no app, no GitHub ou no chat.

/** The header where the banco sends the secret. */
export const SECRET_HEADER = "x-avisos-segredo";

/** True only when the secret came and is the same; without a secret saved, nothing passes. */
export function sameSecret(got: string | null | undefined, secret: string | null | undefined) {
  if (!secret || !got || got.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= got.charCodeAt(i) ^ secret.charCodeAt(i);
  return diff === 0;
}
