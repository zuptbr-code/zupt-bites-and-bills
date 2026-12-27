import type { CategoryId } from "@/lib/sample-data";

/**
 * Etapa C2 do plano das telas do cliente (docs/plano-cliente.md, decisão D2, 27/12/2026): the
 * words of each category in the customer's app. Comida keeps the words it had; Mercado, Farmácia
 * and Pet get their own in place of the words of food ("cardápio", "Bom apetite!"). A category the
 * app does not know gets the words of comida, like the example of the note (Polimento 27).
 */
export type CategoryWords = {
  /** The search field (Início and Buscar) with this category chosen. */
  search: string;
  /** Sobre a loja: the button at the bottom that opens the store. */
  seeMenu: string;
  /** Sobre a loja: the title of the strip of photos. */
  menuPhotos: string;
  /** The store closed now, after "A loja está fechada agora.". */
  closedLine: string;
  /** An item that left the store. */
  itemGone: string;
  /** The tabs of the store's sections, for the screen reader. */
  sectionsLabel: string;
  /** After "Chegou às 19:40." or "Retirado às 19:40.". */
  thanks: string;
  /** Avaliar: the hint in the comment field. */
  ratingHint: string;
};

/** The words of a store that sells products (Mercado, Farmácia and Pet). */
const products = {
  seeMenu: "Ver produtos",
  menuPhotos: "Fotos dos produtos",
  closedLine: "Dá para olhar os produtos, mas não dá para pedir.",
  itemGone: "Este produto não está mais na loja.",
  sectionsLabel: "Seções da loja",
  ratingHint: "O que você achou dos produtos e da entrega",
};

export const CATEGORY_WORDS: Record<CategoryId, CategoryWords> = {
  comida: {
    search: "Buscar prato ou loja",
    seeMenu: "Ver cardápio",
    menuPhotos: "Fotos do cardápio",
    closedLine: "Dá para olhar o cardápio, mas não dá para pedir.",
    itemGone: "Este item não está no cardápio da loja.",
    sectionsLabel: "Categorias do cardápio",
    thanks: "Bom apetite!",
    ratingHint: "O que você achou da comida e da entrega",
  },
  mercado: { ...products, search: "Buscar no mercado", thanks: "Obrigado por pedir pelo Zupt!" },
  farmacia: {
    ...products,
    search: "Buscar na farmácia",
    thanks: "Obrigado por pedir pelo Zupt!",
  },
  pet: { ...products, search: "Buscar no pet shop", thanks: "Seu pet agradece!" },
};

/** The search with no category chosen: it looks in every category, so no word of food. */
export const SEARCH_ALL = "Buscar item ou loja";

/** The words of a store's category; one the app does not know gets the words of comida. */
export function wordsOf(category: string | null | undefined): CategoryWords {
  return CATEGORY_WORDS[category as CategoryId] ?? CATEGORY_WORDS.comida;
}

/** The search field: the words of the category chosen, or of every category. */
export function searchHint(category: string | null | undefined) {
  return category ? wordsOf(category).search : SEARCH_ALL;
}
