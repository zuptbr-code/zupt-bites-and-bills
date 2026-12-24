// Polimento 18 (pedido do dono, 23/12/2026): a galeria da loja. A loja escolhe até 6 fotos no
// Perfil da loja (fachada, cozinha, equipe, ambiente) e elas aparecem em Sobre a loja. O banco
// guarda os endereços das fotos na coluna `gallery` das lojas, com a mesma regra (até 6).

/** The most photos a store shows in its gallery (the banco checks it too). */
export const GALLERY_MAX = 6;

/**
 * The photos kept, in order: only addresses, each one once, never more than GALLERY_MAX;
 * damaged ones are left out.
 */
export function readGallery(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const photos = value.filter(
    (one, index): one is string =>
      typeof one === "string" && one.trim() !== "" && value.indexOf(one) === index,
  );
  return photos.slice(0, GALLERY_MAX);
}

/** The gallery with one more photo at the end, while there is room (each photo once). */
export function addToGallery(gallery: string[], photo: string): string[] {
  if (photo.trim() === "" || gallery.length >= GALLERY_MAX || gallery.includes(photo)) {
    return gallery;
  }
  return [...gallery, photo];
}

/** The gallery without the photo at `index`. */
export function removeFromGallery(gallery: string[], index: number): string[] {
  return gallery.filter((_photo, at) => at !== index);
}

/**
 * In Sobre a loja the photos go two by two; with an odd number, the first takes the whole
 * width, so no space is left empty at the end.
 */
export function galleryWide(count: number, index: number) {
  return index === 0 && count % 2 === 1;
}

/** What a screen reader says of each photo: "Foto 1 de 3 da Cantina da Nona". */
export function galleryAlt(storeName: string, index: number, count: number) {
  return `Foto ${index + 1} de ${count} da ${storeName}`;
}
