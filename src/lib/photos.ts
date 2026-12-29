// Example photos. Every photo shown in the app is listed here, so each store's
// own photos can replace them in this one place.
// Etapa 86 (plano da Vercel, 29/12/2026): the photos live in the project itself, in
// public/fotos, so they open on any address (the Lovable one and the Vercel one). Before, they
// were kept only by the Lovable hosting ("/__l5e/assets-v1/…"). The files are the same ones,
// byte for byte; the old src/assets/*.asset.json stay as they were.
const FOTOS = "/fotos/";

/** The 15 photos of the app, by file name. */
export const PHOTO_FILES = [
  "amigos.jpg",
  "batata-rustica.jpg",
  "capa-hamburguer.jpg",
  "cesta.jpg",
  "guarana.jpg",
  "hamburguer.jpg",
  "hamburguer-batata.jpg",
  "hamburguer-duplo.jpg",
  "lasanha.jpg",
  "leite.jpg",
  "massa.jpg",
  "nhoque.jpg",
  "pao-caseiro.jpg",
  "queijo-minas.jpg",
  "tiramisu.jpg",
] as const;

export const photos = {
  hamburguerBatata: `${FOTOS}hamburguer-batata.jpg`,
  hamburguer: `${FOTOS}hamburguer.jpg`,
  hamburguerDuplo: `${FOTOS}hamburguer-duplo.jpg`,
  capaHamburguer: `${FOTOS}capa-hamburguer.jpg`,
  batataRustica: `${FOTOS}batata-rustica.jpg`,
  guarana: `${FOTOS}guarana.jpg`,
  massa: `${FOTOS}massa.jpg`,
  lasanha: `${FOTOS}lasanha.jpg`,
  cesta: `${FOTOS}cesta.jpg`,
  paoCaseiro: `${FOTOS}pao-caseiro.jpg`,
  amigos: `${FOTOS}amigos.jpg`,
  nhoque: `${FOTOS}nhoque.jpg`,
  tiramisu: `${FOTOS}tiramisu.jpg`,
  queijoMinas: `${FOTOS}queijo-minas.jpg`,
  leite: `${FOTOS}leite.jpg`,
} as const;

const OLD_PHOTO =
  /^(?:https:\/\/zupt-bites-and-bills\.lovable\.app)?\/__l5e\/assets-v1\/[0-9a-f-]+\/([a-z0-9-]+\.jpg)$/;

/**
 * Etapa 86: a photo saved in the banco with the old Lovable address (an example photo picked by
 * a store before 29/12/2026) opens from the project's own copy. Any other photo (the ones the
 * stores send, kept in the Supabase) stays exactly as it is. The banco does not change.
 */
export function ownPhoto(url: string): string {
  const match = OLD_PHOTO.exec(url);
  const file = match?.[1];
  return file && (PHOTO_FILES as readonly string[]).includes(file) ? FOTOS + file : url;
}

/** The example photos a store can pick for an item (fonte da verdade, Tela 30). */
export const photoChoices: { url: string; label: string }[] = [
  { url: photos.hamburguer, label: "Hambúrguer" },
  { url: photos.hamburguerDuplo, label: "Hambúrguer duplo" },
  { url: photos.hamburguerBatata, label: "Hambúrguer com batata" },
  { url: photos.batataRustica, label: "Batata" },
  { url: photos.guarana, label: "Refrigerante" },
  { url: photos.massa, label: "Massa" },
  { url: photos.lasanha, label: "Lasanha" },
  { url: photos.nhoque, label: "Nhoque" },
  { url: photos.tiramisu, label: "Sobremesa" },
  { url: photos.cesta, label: "Cesta de mercado" },
  { url: photos.paoCaseiro, label: "Pão" },
  { url: photos.queijoMinas, label: "Queijo" },
  { url: photos.leite, label: "Leite" },
];
