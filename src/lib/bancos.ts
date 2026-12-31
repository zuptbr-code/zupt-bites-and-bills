// Etapa F1 da finalização (contraprova da finalização, decisão D8 do dono, 22/12/2026): os dois
// bancos do Zupt, escolhidos pelo endereço aberto.
//
// - O endereço publicado do app usa o banco de verdade.
// - A prévia do Lovable, o computador de quem programa e os testes usam o banco de teste.
// - O banco de verdade foi montado na Etapa F3 (22/12/2026); sem ele (`null`), todos os
//   endereços voltariam ao banco de teste.
//
// Nada aqui é segredo: o endereço, a chave pública (publishable), a chave pública dos avisos e o
// e-mail da conta de dono. A chave secreta NUNCA entra no app nem no GitHub.

export type BancoKind = "teste" | "verdade";

/** Os dados de um banco do Zupt (nenhum é segredo). */
export type Banco = {
  kind: BancoKind;
  /** O código do projeto no Supabase (o que vem antes de `.supabase.co`). */
  project: string;
  /** A chave pública do projeto (publishable); nunca a secreta. */
  publishableKey: string;
  /** A chave pública dos avisos com o app fechado (a privada fica só na função "avisos"). */
  pushPublicKey: string;
  /** O e-mail da conta de dono neste banco (o Painel da Zupt só abre com ele). */
  ownerEmail: string;
  /**
   * O começo dos nomes do que o app guarda no aparelho (a entrada de cada área e o estado).
   * Cada banco tem o seu, para a entrada de um banco nunca ser usada no outro.
   */
  devicePrefix: string;
};

/** O banco de teste: projeto "zupt-teste", da organização "zupt", em São Paulo (Etapa 48). */
export const BANCO_DE_TESTE: Banco = {
  kind: "teste",
  project: "ajgludnzgjplxvoaltom",
  publishableKey: "sb_publishable_vlCSwQvqVNLyiHuzUeMwSw_X4Bje4Bj",
  pushPublicKey:
    "BCDkvkU5IACjQ_l3D4P3KcQ9eJxI4doeZ46xLJKvisKX5A9q7tS171pWxssKusENO5TaKODtpo7P-E3ehVJX4L4",
  ownerEmail: "dono@exemplo.com",
  // Os mesmos nomes de antes da Etapa F1: quem já entrou continua dentro.
  devicePrefix: "zupt",
};

/**
 * O banco de verdade: projeto "zupt", da organização "zupt", em São Paulo, criado pelo dono e
 * montado do zero na Etapa F3 (22/12/2026), sem dados de teste. O e-mail do dono é o Gmail da
 * Zupt (decisão D4).
 */
export const BANCO_DE_VERDADE: Banco | null = {
  kind: "verdade",
  project: "yihzxcrwzivmagmhvxpx",
  publishableKey: "sb_publishable_ojA5Mgpna4LjWh7QEJiHKA_dVxFXCC5",
  pushPublicKey:
    "BLmxUfB67bb2C-TV92ZI_oW5Bt2GG3_KOaQedLNcPXAc_hkklDdw2XqTvHP63oMmjxGXUKIu3eGU7wJeemx40Oo",
  ownerEmail: "zupt.br@gmail.com",
  devicePrefix: "zupt:verdade",
};

/** Os endereços do app publicado. A prévia do Lovable fica de fora. */
// Etapa 87 (plano da Vercel, 29/12/2026): o endereço da Vercel também usa o banco de verdade.
// O primeiro continua sendo o dos links e dos QR codes (decisão D4 do dono). As prévias da
// Vercel (endereços compridos, com um código) e as do Lovable continuam no banco de teste.
// Etapa 90 (plano do domínio, 29/12/2026): o domínio do dono, com e sem www, também usa o banco
// de verdade. Ele só passa a ser o primeiro (links e QR codes) na Etapa 94, quando o dono mandar.
// Etapa 105 do plano final (a Etapa 94 do plano do domínio; o dono, em 31/12/2026: "Sim faz"): o
// domínio é o primeiro. Os endereços de antes continuam na lista, com o banco de verdade.
export const PUBLISHED_HOSTS = [
  "zupz.com.br",
  "www.zupz.com.br",
  "zupt-bites-and-bills.lovable.app",
  "zupt-bites-and-bills.vercel.app",
];

/**
 * Etapa 105: o começo dos links e dos QR codes das lojas. Num endereço publicado, é sempre o
 * primeiro da lista (o domínio), em qualquer endereço em que a loja abrir o Painel. No
 * computador de testes e nas prévias, continua o próprio endereço, com o banco de teste.
 */
export function linkOrigin(origin: string): string {
  try {
    const host = new URL(origin).hostname.toLowerCase();
    if (PUBLISHED_HOSTS.includes(host)) return `https://${PUBLISHED_HOSTS[0]}`;
  } catch {
    // Não é um endereço: fica como veio.
  }
  return origin;
}

/** O banco de um endereço: o de verdade só no endereço publicado, e só se ele já existir. */
export function bancoFor(
  hostname: string | null | undefined,
  real: Banco | null = BANCO_DE_VERDADE,
) {
  if (!real || !hostname) return BANCO_DE_TESTE;
  return PUBLISHED_HOSTS.includes(hostname.trim().toLowerCase()) ? real : BANCO_DE_TESTE;
}

/** O banco deste aparelho, pelo endereço aberto (no servidor, o de teste). */
export function currentBanco(): Banco {
  return bancoFor(typeof window === "undefined" ? null : window.location.hostname);
}

/** O endereço do projeto no Supabase. */
export function bancoUrl(banco: Banco) {
  return `https://${banco.project}.supabase.co`;
}

/** Onde o estado do app fica guardado no aparelho, para este banco. */
export function stateKeyOf(banco: Banco) {
  return `${banco.devicePrefix}:estado`;
}

/** Onde a entrada de uma área (ou a da senha nova) fica guardada no aparelho, para este banco. */
export function sessionKeyOf(banco: Banco, name: string) {
  return `${banco.devicePrefix}:sessao:${name}`;
}
