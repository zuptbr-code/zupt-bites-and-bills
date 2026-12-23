// O convite para baixar o app (pedido do dono, 22/12/2026): quem abre o Zupt no navegador vê,
// por 5 segundos, o ícone do app com "Baixar". Uma vez por visita; nunca no app já instalado.

/** How long the invitation stays on the screen. */
export const INSTALL_BANNER_MS = 5000;
/** A short wait after the screen opens, so the invitation does not jump in with the screen. */
export const INSTALL_BANNER_DELAY_MS = 800;
/** Once per visit: kept only while the browser tab is open. */
export const INSTALL_BANNER_SEEN = "zupt:convite-baixar";

export type Phone = "iphone" | "android";

export function phoneOf(userAgent: string): Phone {
  return /iphone|ipad|ipod/i.test(userAgent) ? "iphone" : "android";
}

/** When the phone has no install window: how to do it by hand. */
export function installSteps(phone: Phone) {
  return phone === "iphone"
    ? "Toque em Compartilhar e depois em Adicionar à Tela de Início."
    : "Toque no menu ⋮ do navegador e depois em Instalar app.";
}

/** The invitation shows only in the browser, once per visit. */
export function shouldInvite(installed: boolean, seen: boolean) {
  return !installed && !seen;
}

/** A bar fixed at the bottom of the screen, as measured on the page. */
export type BottomBar = { top: number; height: number };

/**
 * Polimento 7 (7.41): the invitation sits at the bottom, right above the bars fixed there
 * (the menu, "Ver sacola", the buttons of a form), so it covers no button of the cover and no
 * tab at the top. Returns how far up it goes: the tallest bar from the bottom of the screen.
 * A box taller than half the screen is not a bar (a side menu, a window) and does not count.
 */
export function bannerLift(bars: BottomBar[], screenHeight: number) {
  let lift = 0;
  for (const bar of bars) {
    if (!(bar.height > 0) || bar.height > screenHeight / 2) continue;
    if (bar.top >= screenHeight) continue;
    lift = Math.max(lift, Math.round(screenHeight - bar.top));
  }
  return lift;
}
