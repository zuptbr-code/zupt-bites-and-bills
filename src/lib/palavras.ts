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
  /** Etapa C3: Início with this category and no store near (the title). */
  noStores: string;
  /** Etapa C3: the line under it. */
  noStoresLine: string;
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
    noStores: "Ainda não há lojas de comida perto de você.",
    noStoresLine: "Quando um restaurante da sua região entrar no Zupz, ele aparece aqui.",
  },
  mercado: {
    ...products,
    search: "Buscar no mercado",
    thanks: "Obrigado por pedir pelo Zupz!",
    noStores: "Ainda não há mercados perto de você.",
    noStoresLine: "Quando um mercado da sua região entrar no Zupz, ele aparece aqui.",
  },
  farmacia: {
    ...products,
    search: "Buscar na farmácia",
    thanks: "Obrigado por pedir pelo Zupz!",
    noStores: "Ainda não há farmácias perto de você.",
    noStoresLine: "Quando uma farmácia da sua região entrar no Zupz, ela aparece aqui.",
  },
  pet: {
    ...products,
    search: "Buscar no pet shop",
    thanks: "Seu pet agradece!",
    noStores: "Ainda não há pet shops perto de você.",
    noStoresLine: "Quando um pet shop da sua região entrar no Zupz, ele aparece aqui.",
  },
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

/** Etapa C3: Início with no category and no store near (a city with no store yet). */
export const NO_STORES_ALL = "Ainda não há lojas perto de você.";

/** Etapa C3: the bell of Início for the screen reader, with the plural ("3 avisos não lidos"). */
export function noticesLabel(unread: number) {
  if (unread <= 0) return "Avisos";
  return unread === 1 ? "Avisos, 1 aviso não lido" : `Avisos, ${unread} avisos não lidos`;
}

/**
 * Etapa C5 do plano das telas do cliente (27/12/2026): the words of the Painel and of the printer.
 * A store of Mercado, Farmácia or Pet has no kitchen: its via is "SEPARAÇÃO" and it has no
 * "Ingredientes para a cozinha". Comida stays the same, letter by letter.
 */
export type PanelWords = {
  /** Whether the store makes food (a kitchen) or separates products. */
  kitchen: boolean;
  /** The title of the printed via. */
  ticketTitle: string;
  /** Impressora: the choice of the two vias, and its line. */
  copiesName: string;
  copiesText: string;
  /** Imprimir pedido: only the first via. */
  onlyFirst: string;
  /** Impressora: the frase of the store does not go in this via. */
  notInFirst: string;
  /** Item: the example of the options "Escolhe 1". */
  optionsExample: string;
  /** Perfil da loja: what the photos of the store show (Etapa T9 do polimento). */
  galleryWhat: string;
  /** WhatsApp automático: the robot's option to see what the store sells (Etapa T9). */
  botSeeItems: string;
};

const separation = {
  kitchen: false,
  ticketTitle: "SEPARAÇÃO",
  copiesName: "Separação + entrega",
  copiesText: "Uma para separar os produtos, sem preços, e uma completa para grampear no pedido.",
  onlyFirst: "Só a da separação",
  notInFirst: "(não na da separação)",
  galleryWhat: "a fachada, os produtos, a equipe, o ambiente",
  botSeeItems: "Ver os produtos",
};

export const PANEL_WORDS: Record<CategoryId, PanelWords> = {
  comida: {
    kitchen: true,
    ticketTitle: "COZINHA",
    copiesName: "Cozinha + entrega",
    copiesText: "Uma para a cozinha, sem preços, e uma completa para grampear no pedido.",
    onlyFirst: "Só a da cozinha",
    notInFirst: "(não na da cozinha)",
    optionsExample: "Ex.: tamanho, ponto da carne",
    galleryWhat: "a fachada, a cozinha, a equipe, o ambiente",
    botSeeItems: "Ver o cardápio",
  },
  mercado: { ...separation, optionsExample: "Ex.: tamanho, marca" },
  farmacia: { ...separation, optionsExample: "Ex.: tamanho da caixa" },
  pet: { ...separation, optionsExample: "Ex.: tamanho, sabor" },
};

/** The Painel's words of a store's category; one the app does not know gets the words of comida. */
export function panelWordsOf(category: string | null | undefined): PanelWords {
  return PANEL_WORDS[category as CategoryId] ?? PANEL_WORDS.comida;
}
