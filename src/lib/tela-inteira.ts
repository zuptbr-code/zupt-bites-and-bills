// Tela inteira de verdade no Android (pedido do dono, 23/12/2026: "Eu quero que a tela seja
// fullscreen"). Aberto pelo ícone, o app já esconde a barra do relógio, mas alguns celulares
// deixam uma faixa preta no lugar da câmera: o Chrome só libera esse pedaço quando a própria
// página pede a tela inteira. Então, no Android e só no app instalado, o primeiro toque pede a
// tela inteira; a faixa da câmera passa a ser do app (verde, ou a capa na página da loja).

export type FullscreenScene = {
  /** The phone is an Android (the iPhone does not let a page ask for the whole screen). */
  android: boolean;
  /** Opened from the Zupt icon, not in a browser tab. */
  fromIcon: boolean;
  /** The browser lets the page ask for the whole screen. */
  canAsk: boolean;
  /** The page already has the whole screen. */
  isFull: boolean;
};

export function isAndroid(userAgent: string) {
  return /Android/i.test(userAgent);
}

/** Whether a touch should ask for the whole screen. */
export function shouldAskFullscreen(scene: FullscreenScene) {
  return scene.android && scene.fromIcon && scene.canAsk && !scene.isFull;
}

/**
 * The page of the store: the capa goes up behind the camera while it is there; once the capa
 * scrolled away, the strip behind the camera is painted again.
 */
export function capaBehindCamera(capaBottom: number, cameraStrip: number) {
  return cameraStrip > 0 && capaBottom > cameraStrip;
}
