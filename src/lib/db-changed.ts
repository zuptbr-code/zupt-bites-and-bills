// Etapa 106 do plano final, parte 2: o aparelho baixa de novo só o que mudou. Primeiro lê uma
// lista pequena, com o número e a hora da última mudança de cada linha que pode ver; depois
// baixa inteiras só as linhas novas ou mudadas. O que some da lista (apagado, ou que a conta
// deixou de poder ver) sai também do aparelho. O banco já grava a hora da mudança em toda
// mudança dos pedidos e dos contatos (conferido nos dois bancos em 30/12/2026).

type Reading<T> = Promise<{ data: T[] | null; error: unknown }>;

/** A row with its number and the time of its last change, as the banco keeps them. */
export type ChangedRow = { number: number; updated_at: string };

export type ChangedReader<T> = {
  /** The number and the time of the last change of every row the account can see. */
  index: () => Reading<ChangedRow>;
  /** The whole rows (with `updated_at`) of these numbers. */
  rows: (numbers: number[]) => Reading<T & ChangedRow>;
  /** Every whole row (with `updated_at`). */
  all: () => Reading<T & ChangedRow>;
};

/** How many numbers go in one reading of whole rows (the address of the reading stays short). */
export const CHANGED_PART = 150;
/** Past this many new or changed rows, every row is read again at once. */
export const CHANGED_MAX = 600;

type Kept = Map<number, { at: string; row: unknown }>;
const kept = new Map<string, Kept>();

/** Forgets what the device keeps (for the tests). */
export function forgetChanged() {
  kept.clear();
}

function withoutTime<T>(row: T & ChangedRow): T {
  const { updated_at: _time, ...rest } = row;
  return rest as unknown as T;
}

/**
 * Every row the account can see, in the order of the number, reading again only what changed
 * since the last reading with the same `key`. Any error gives the error and no rows, as before.
 */
export async function readChanged<T extends { number: number }>(
  key: string,
  reader: ChangedReader<T>,
): Promise<{ data: T[] | null; error: unknown }> {
  const before: Kept = kept.get(key) ?? new Map();
  const index = await reader.index();
  if (index.error || !index.data) return { data: null, error: index.error ?? "sem lista" };
  const changed = index.data
    .filter((row) => {
      const old = before.get(row.number);
      return !old || old.at !== row.updated_at;
    })
    .map((row) => row.number);
  const fetched = new Map<number, T & ChangedRow>();
  if (changed.length > CHANGED_MAX) {
    const all = await reader.all();
    if (all.error || !all.data) return { data: null, error: all.error ?? "sem linhas" };
    for (const row of all.data) fetched.set(row.number, row);
  } else {
    for (let start = 0; start < changed.length; start += CHANGED_PART) {
      const part = await reader.rows(changed.slice(start, start + CHANGED_PART));
      if (part.error || !part.data) return { data: null, error: part.error ?? "sem linhas" };
      for (const row of part.data) fetched.set(row.number, row);
    }
  }
  const asked = new Set(changed);
  const next: Kept = new Map();
  for (const { number } of index.data) {
    const row = fetched.get(number);
    if (row) next.set(number, { at: row.updated_at, row: withoutTime(row) });
    // Asked for and not found: it was deleted, or left the account's view, in between.
    else if (!asked.has(number)) {
      const old = before.get(number);
      if (old) next.set(number, old);
    }
  }
  kept.set(key, next);
  return { data: [...next.values()].map((one) => one.row as T), error: null };
}
