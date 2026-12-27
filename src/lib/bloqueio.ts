// Polimento 64 (seção 12, item 64): bloquear cliente na loja. Pure rules and texts; the banco
// (public.block_customer, public.unblock_customer, public.am_i_blocked) keeps and checks them.

export type BlockReason = "fraude" | "trote" | "calote" | "ameaca" | "outro";
/** Who blocks: the store (only there, Polimento 64) or the Zupt (every store, Polimento 65). */
export type BlockScope = "loja" | "zupt";

export const blockReasons: { value: BlockReason; name: string }[] = [
  { value: "trote", name: "Trote" },
  { value: "calote", name: "Calote" },
  { value: "ameaca", name: "Ameaça" },
  { value: "outro", name: "Outro" },
];

/** Polimento 65: the Zupt blocks mostly for fraud, so Fraude comes first. */
export const zuptBlockReasons: { value: BlockReason; name: string }[] = [
  { value: "fraude", name: "Fraude" },
  ...blockReasons,
];

export const blockReasonName: Record<BlockReason, string> = {
  fraude: "Fraude",
  trote: "Trote",
  calote: "Calote",
  ameaca: "Ameaça",
  outro: "Outro",
};

export const BLOCK_NOTE_LENGTH = 200;

/** The reason is always chosen; "Outro" is always written. Null when it is fine. */
export function blockError(reason: BlockReason | null, note: string): string | null {
  if (!reason) return "Escolha o motivo do bloqueio.";
  if (reason === "outro" && !note.trim()) return "Escreva o motivo do bloqueio.";
  return null;
}

/** "Calote", or "Outro: Ameaçou o entregador". */
export function blockReasonText(reason: BlockReason, note: string) {
  const name = blockReasonName[reason];
  return note.trim() ? `${name}: ${note.trim()}` : name;
}

/** What the customer sees in the bag: neutral, without the reason (seção 12, item 64). */
export const STORE_REFUSES_TEXT =
  "Esta loja não está recebendo pedidos da sua conta. Você pode pedir em outras lojas do Zupt.";

export const BLOCKED_TITLE = "Cliente bloqueado";
export const BLOCKED_TEXT =
  "Não consegue mais pedir na sua loja. Para desbloquear, vá em Dados da loja, Clientes bloqueados.";
export const BLOCK_FAILED = "Não deu para bloquear agora. Confira a internet e tente de novo.";
export const BLOCK_NO_PHONE =
  "Este cliente não tem celular confirmado no Zupt, então não dá para bloquear.";

/** Polimento 65: blocked by the Zupt, no store takes the order; neutral too. */
export const ZUPT_REFUSES_TEXT =
  "Sua conta não está podendo fazer pedidos no momento. Se precisar, fale com a Zupt na Ajuda.";

export const ZUPT_BLOCKED_TITLE = "Cliente bloqueado em todas as lojas";
export const ZUPT_BLOCKED_TEXT =
  "Não consegue mais pedir em nenhuma loja do Zupt. Para desbloquear, vá em Bloqueados.";
