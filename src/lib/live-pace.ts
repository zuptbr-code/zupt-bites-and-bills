// Etapa 106 do plano final: o aparelho para de baixar tudo de novo a cada 10 segundos sem
// precisar. Os pedidos, a conversa e os avisos já chegam na hora pela ligação ao vivo com o
// banco; enquanto ela está ligada, a leitura de garantia passa a ser de minuto em minuto. Se a
// ligação cair, volta a ser de 10 em 10 segundos até ela voltar.

/** A leitura de garantia sem a ligação ao vivo (como antes da Etapa 106). */
export const LIVE_CHECK_MS = 10_000;
/** A leitura de garantia com a ligação ao vivo ligada. */
export const LIVE_CONNECTED_CHECK_MS = 60_000;

export function liveCheckMs(connected: boolean): number {
  return connected ? LIVE_CONNECTED_CHECK_MS : LIVE_CHECK_MS;
}
