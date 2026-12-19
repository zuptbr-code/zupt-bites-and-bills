// Prévia (fonte da verdade, seção 8): the store page as the customers see it, opened by
// "Ver minha loja" in the store panel or "Ver a loja" in the Painel da Zupt. Nothing can be
// ordered in it, and Voltar goes back to the panel it came from.

export const PREVIEW_FROM_PANEL = "painel";
export const PREVIEW_FROM_ADMIN = "zupt";

export type PreviewFrom = typeof PREVIEW_FROM_PANEL | typeof PREVIEW_FROM_ADMIN;

/** Where the preview was opened from, or null outside the preview. */
export function previewFrom(previa: string | undefined): PreviewFrom | null {
  return previa === PREVIEW_FROM_PANEL || previa === PREVIEW_FROM_ADMIN ? previa : null;
}

export function isPreview(previa: string | undefined) {
  return previewFrom(previa) !== null;
}
