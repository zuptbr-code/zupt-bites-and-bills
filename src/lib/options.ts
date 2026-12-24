// Opções do item (Etapa 40, seção 16.14): tamanho, sabores (meio a meio) and adicionais.
// All amounts are integer cents.

/** One choice of a group, with what it adds to the item price (0 is free). */
export type OptionChoice = { id: string; name: string; priceCents: number };

/**
 * How the customer picks:
 * - "um": exactly one (obrigatório), like the size;
 * - "varios": none up to `max`, each adds its price, like the adicionais;
 * - "sabores": one up to `max` (meio a meio), and only the most expensive one counts.
 */
export type OptionKind = "um" | "varios" | "sabores";

export type OptionGroup = {
  id: string;
  name: string;
  kind: OptionKind;
  /** The most the customer picks (1 for "um"). */
  max: number;
  choices: OptionChoice[];
};

/** What the customer picked: group id → choice ids, in the order of the group. */
export type Picks = Record<string, string[]>;

type WithOptions = { id: string; priceCents: number; options?: OptionGroup[] };

export const GROUP_NAME_LENGTH = 30;
export const CHOICE_NAME_LENGTH = 30;
export const MAX_GROUPS = 5;
export const MAX_CHOICES = 12;
/** "Escolha até" goes up to this; meio a meio starts at 2 sabores. */
export const MAX_PICKS = 4;

export function optionsOf(item: WithOptions): OptionGroup[] {
  return item.options ?? [];
}

/**
 * The item has a group the customer must pick (Escolhe 1 or Meio a meio): its "+" on the menu
 * opens the item instead of adding it.
 */
export function needsChoice(item: WithOptions) {
  return optionsOf(item).some((group) => group.kind !== "varios");
}

/** Keeps only choices that still exist, in the group order, up to its max. */
export function cleanPicks(item: WithOptions, picks: Picks): Picks {
  const clean: Picks = {};
  for (const group of optionsOf(item)) {
    const wanted = picks[group.id] ?? [];
    const kept = group.choices
      .filter((choice) => wanted.includes(choice.id))
      .map((choice) => choice.id)
      .slice(0, group.kind === "um" ? 1 : group.max);
    if (kept.length > 0) clean[group.id] = kept;
  }
  return clean;
}

/** The first group still missing a choice, with the message; null when all is picked. */
export function missingPick(item: WithOptions, picks: Picks) {
  const clean = cleanPicks(item, picks);
  for (const group of optionsOf(item)) {
    if (group.kind !== "varios" && (clean[group.id]?.length ?? 0) === 0) {
      return { groupId: group.id, message: `Escolha: ${group.name}` };
    }
  }
  return null;
}

/** What the picked options add to the item price. */
export function optionsCents(item: WithOptions, picks: Picks) {
  const clean = cleanPicks(item, picks);
  let cents = 0;
  for (const group of optionsOf(item)) {
    const chosen = group.choices.filter((choice) => clean[group.id]?.includes(choice.id));
    if (chosen.length === 0) continue;
    cents +=
      group.kind === "sabores"
        ? Math.max(...chosen.map((choice) => choice.priceCents))
        : chosen.reduce((sum, choice) => sum + choice.priceCents, 0);
  }
  return cents;
}

/** The price of one unit with these options. */
export function unitCents(item: WithOptions, picks: Picks) {
  return item.priceCents + optionsCents(item, picks);
}

/** The lowest price the item can have: the cheapest choice of each group the customer must pick. */
export function fromCents(item: WithOptions) {
  return optionsOf(item).reduce(
    (sum, group) =>
      group.kind === "varios" || group.choices.length === 0
        ? sum
        : sum + Math.min(...group.choices.map((choice) => choice.priceCents)),
    item.priceCents,
  );
}

/** "A partir de" shows when some choice changes the price. */
export function priceVaries(item: WithOptions) {
  return optionsOf(item).some((group) => group.choices.some((choice) => choice.priceCents > 0));
}

/** "Tamanho: Grande · Sabores: Calabresa e Mussarela · Adicionais: Bacon, Cheddar". */
export function picksText(item: WithOptions, picks: Picks) {
  const clean = cleanPicks(item, picks);
  const parts: string[] = [];
  for (const group of optionsOf(item)) {
    const names = group.choices
      .filter((choice) => clean[group.id]?.includes(choice.id))
      .map((choice) => choice.name);
    if (names.length === 0) continue;
    const joined =
      group.kind === "sabores"
        ? names.length > 1
          ? `${names.slice(0, -1).join(", ")} e ${names.at(-1)}`
          : (names[0] ?? "")
        : names.join(", ");
    parts.push(`${group.name}: ${joined}`);
  }
  return parts.join(" · ");
}

/** The hint under the group name. */
export function groupHint(group: OptionGroup) {
  if (group.kind === "um") return "Escolha 1";
  if (group.kind === "sabores") {
    return `Escolha até ${group.max} sabores. Você paga o mais caro.`;
  }
  return `Escolha até ${group.max}`;
}

/**
 * Polimento 25 (pedido do dono, 24/12/2026): how many of a group the customer chose, as
 * "1 de 3", for the groups where more than one can be chosen (the adicionais and the sabores).
 * Null for "Escolha 1" and while nothing of an optional group is chosen.
 */
export function pickedCount(group: OptionGroup, chosen: number) {
  if (group.kind === "um" || group.max <= 1) return null;
  if (group.kind === "varios" && chosen === 0) return null;
  return `${Math.min(chosen, group.max)} de ${group.max}`;
}

// --- Bag lines -----------------------------------------------------------------------------

/**
 * The bag keeps one line per item and options: the item id alone, or the id followed by
 * "|" and the picks ("brasa-classico|adicionais=bacon+cheddar"). Ids never have "|".
 */
export function lineKey(itemId: string, picks: Picks = {}) {
  const groups = Object.keys(picks)
    .filter((groupId) => (picks[groupId]?.length ?? 0) > 0)
    .sort();
  if (groups.length === 0) return itemId;
  return `${itemId}|${groups.map((groupId) => `${groupId}=${[...(picks[groupId] ?? [])].sort().join("+")}`).join(";")}`;
}

export function parseLineKey(key: string): { itemId: string; picks: Picks } {
  const [itemId = "", rest] = key.split("|");
  const picks: Picks = {};
  if (rest) {
    for (const part of rest.split(";")) {
      const [groupId, ids] = part.split("=");
      if (groupId && ids) picks[groupId] = ids.split("+").filter(Boolean);
    }
  }
  return { itemId, picks };
}

export function lineItemId(key: string) {
  return parseLineKey(key).itemId;
}

// --- The store's form ----------------------------------------------------------------------

/** A group as the form keeps it: prices as typed digits. */
export type GroupForm = {
  id: string;
  name: string;
  kind: OptionKind;
  max: number;
  choices: { id: string; name: string; price: string }[];
};

export function groupFormOf(group: OptionGroup): GroupForm {
  return {
    id: group.id,
    name: group.name,
    kind: group.kind,
    max: group.max,
    choices: group.choices.map((choice) => ({
      id: choice.id,
      name: choice.name,
      price: choice.priceCents > 0 ? String(choice.priceCents) : "",
    })),
  };
}

/** The message for a group that cannot be saved; null when it can. */
export function checkGroupForm(group: GroupForm): string | null {
  if (!group.name.trim()) return "Digite o nome das opções.";
  const filled = group.choices.filter((choice) => choice.name.trim());
  if (filled.length < group.choices.length) return "Digite o nome de cada opção.";
  const least = group.kind === "varios" ? 1 : 2;
  if (filled.length < least) {
    return least === 1 ? "Adicione pelo menos 1 opção." : "Adicione pelo menos 2 opções.";
  }
  if (group.kind !== "um") {
    const lowest = group.kind === "sabores" ? 2 : 1;
    if (group.max < lowest || group.max > Math.min(MAX_PICKS, filled.length)) {
      return `Escolha um número de ${lowest} a ${Math.min(MAX_PICKS, filled.length)}.`;
    }
  }
  return null;
}

/** Turns a checked form into a group (prices in cents). */
export function groupOf(form: GroupForm, centsFromDigits: (text: string) => number): OptionGroup {
  return {
    id: form.id,
    name: form.name.trim().slice(0, GROUP_NAME_LENGTH),
    kind: form.kind,
    max: form.kind === "um" ? 1 : form.max,
    choices: form.choices.map((choice) => ({
      id: choice.id,
      name: choice.name.trim().slice(0, CHOICE_NAME_LENGTH),
      priceCents: centsFromDigits(choice.price),
    })),
  };
}

/** A new id not used yet in the list ("g1", "g2"... or "c1", "c2"...). */
export function freshId(prefix: string, taken: string[]) {
  let n = 1;
  while (taken.includes(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

/** Reads groups saved in the device; anything damaged is left out. */
export function readGroups(value: unknown): OptionGroup[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const groups: OptionGroup[] = [];
  for (const raw of value) {
    const group = raw as Partial<OptionGroup> | null;
    if (
      !group ||
      typeof group.id !== "string" ||
      typeof group.name !== "string" ||
      (group.kind !== "um" && group.kind !== "varios" && group.kind !== "sabores") ||
      typeof group.max !== "number" ||
      !Array.isArray(group.choices)
    ) {
      continue;
    }
    const choices = group.choices.filter(
      (choice): choice is OptionChoice =>
        !!choice &&
        typeof choice.id === "string" &&
        typeof choice.name === "string" &&
        typeof choice.priceCents === "number" &&
        choice.priceCents >= 0,
    );
    if (choices.length > 0) groups.push({ ...group, choices } as OptionGroup);
  }
  return groups.length > 0 ? groups : undefined;
}
