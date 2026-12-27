// Polimento 64 (seção 12, item 64): bloquear cliente na loja. Pure rules and texts; the banco
// (public.block_customer, public.unblock_customer, public.am_i_blocked) keeps and checks them.

export type BlockReason = "trote" | "calote" | "ameaca" | "outro";

export const blockReasons: { value: BlockReason; name: string }[] = [
  { value: "trote", name: "Trote" },
  { value: "calote", name: "Calote" },
  { value: "ameaca", name: "Ameaça" },
  { value: "outro", name: "Outro" },
];

export const blockReasonName: Record<BlockReason, string> = {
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
