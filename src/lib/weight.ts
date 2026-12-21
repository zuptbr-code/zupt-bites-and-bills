// Vender por peso (Etapa 46, fonte da verdade 16.21). All amounts are integer cents.
// An item sold by weight has a price per kg (its priceCents) and a step the store chose
// (50, 100, 250 or 500 g). The customer picks the weight in steps and pays exactly that weight:
// each step costs the price per kg times the step, rounded to the cent. The quantity of the
// line in the bag and in the order is the number of steps.

export const WEIGHT_STEPS = [50, 100, 250, 500] as const;
export type WeightStep = (typeof WEIGHT_STEPS)[number];

export type WithWeight = { weightStep?: WeightStep };

/** At most this many steps of one item in the bag (like the 99 of an item sold by unit). */
export const MAX_STEPS = 99;

export function byWeight(item: WithWeight | undefined | null): boolean {
  return Boolean(item?.weightStep);
}

export function isWeightStep(value: unknown): value is WeightStep {
  return WEIGHT_STEPS.includes(value as WeightStep);
}

/** The price of one step: the price per kg (options included) times the step, to the cent. */
export function stepCents(kgCents: number, step: WeightStep) {
  return Math.round((kgCents * step) / 1000);
}

/** "50 g", "500 g", "1 kg", "1,25 kg", "15 kg". */
export function weightText(grams: number) {
  if (grams < 1000) return `${grams} g`;
  const kg = (grams / 1000).toFixed(3).replace(/\.?0+$/, "");
  return `${kg.replace(".", ",")} kg`;
}

/** The weight of a line: its steps times the step. */
export function gramsOf(step: WeightStep, steps: number) {
  return step * steps;
}

/** "De 100 em 100 g" (on the store's item form and on the item screen). */
export function stepText(step: WeightStep) {
  return `De ${step} em ${step} g`;
}

/**
 * The steps for a weight with the item's step now (Repetir pedido after the store changed the
 * step): the closest number of steps, at least 1 and at most MAX_STEPS.
 */
export function stepsFor(grams: number, step: WeightStep) {
  return Math.min(MAX_STEPS, Math.max(1, Math.round(grams / step)));
}
