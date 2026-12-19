// Prévia (fonte da verdade, seção 8): the store page as the customers see it, opened by
// "Ver minha loja" in the store panel. Nothing can be ordered in it.

/** Where the preview was opened from. The Painel da Zupt joins in Etapa 12. */
export const PREVIEW_FROM_PANEL = "painel";

export function isPreview(previa: string | undefined) {
  return previa === PREVIEW_FROM_PANEL;
}
