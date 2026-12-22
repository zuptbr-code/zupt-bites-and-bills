// Etapa 56 (S2, plano do banco): os prazos usam a hora do servidor. The app asks the banco for
// its hour (server_now) and keeps the difference to the phone's clock, so changing the hour of
// the phone does not change the deadlines (the 7 days to rate, "parado", the hours of the
// stores). Until the banco answers, the phone's clock is used.

let offsetMs = 0;

/** The difference between the server's clock and the phone's, measured now. */
export function serverOffset(serverIso: string, sentAt: number, receivedAt: number) {
  const server = Date.parse(serverIso);
  if (Number.isNaN(server)) return 0;
  // The answer left the server halfway between sending and receiving.
  return Math.round(server - (sentAt + receivedAt) / 2);
}

export function setClockOffset(ms: number) {
  offsetMs = Number.isFinite(ms) ? ms : 0;
}

/** Now, by the server's clock (milliseconds). */
export function clockMs() {
  return Date.now() + offsetMs;
}

/** Now, by the server's clock. */
export function clockNow() {
  return new Date(clockMs());
}
