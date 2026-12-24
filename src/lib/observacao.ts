import type { CategoryId } from "@/lib/sample-data";

/**
 * Polimento 27 (pedido do dono, 24/12/2026): the example in the note of the item page fits what
 * the store sells, by its category (comida, mercado, farmácia or pet). Before, every store showed
 * the one of a hamburgueria ("carne bem passada, sem cebola").
 */
export const NOTE_EXAMPLES: Record<CategoryId, string> = {
  comida: "Ex.: sem cebola, molho à parte",
  mercado: "Ex.: bananas mais verdes; se faltar, pode trocar a marca",
  farmacia: "Ex.: a caixa maior, se tiver",
  pet: "Ex.: se faltar, pode trocar o sabor",
};

/** The example of the note for a store; a category the app does not know gets the one of comida. */
export function noteExample(category: string | undefined) {
  return NOTE_EXAMPLES[category as CategoryId] ?? NOTE_EXAMPLES.comida;
}
