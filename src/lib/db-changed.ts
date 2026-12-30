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
  rows: (numbers: ChangedRow[]) => Reading<T & ChangedRow>;
  /** Every whole row (with `updated_at`). */
  all: () => Reading<T & ChangedRow>;
};

/** How many numbers go in one reading of whole rows (the address of the reading stays short). */
export const CHANGED_PART = 150;
/** Past this many new or changed rows, every row is read again at once. */
export const CHANGED_MAX = 600;

type Kept = Map<string, { at: string; row: unknown }>;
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
export function readChanged<T extends { number: number }>(
  key: string,
  reader: ChangedReader<T>,
): Promise<{ data: T[] | null; error: unknown }> {
  return readChangedBy<T, ChangedRow>(key, reader, {
    keyOf: (row) => String(row.number),
    versionOf: (row) => row.updated_at,
    keep: withoutTime,
  });
}

/** How a list is told apart: the key of each row and its version (a new version: read it again). */
export type ChangedShape<T, I> = {
  keyOf: (row: I | (T & I)) => string;
  versionOf: (row: I | (T & I)) => string;
  /** What the device keeps of a whole row (without the version, for example). */
  keep: (row: T & I) => T;
};

/**
 * Etapa 106, parte 4: the same, for any list. `index` gives the key and the version of every
 * row; `rows` the whole rows of some of them (it may give more: only the asked ones count).
 */
export async function readChangedBy<T, I>(
  key: string,
  reader: {
    index: () => Reading<I>;
    rows: (wanted: I[]) => Reading<T & I>;
    all: () => Reading<T & I>;
  },
  shape: ChangedShape<T, I>,
): Promise<{ data: T[] | null; error: unknown }> {
  const before: Kept = kept.get(key) ?? new Map();
  const index = await reader.index();
  if (index.error || !index.data) return { data: null, error: index.error ?? "sem lista" };
  const changed = index.data.filter((row) => {
    const old = before.get(shape.keyOf(row));
    return !old || old.at !== shape.versionOf(row);
  });
  const asked = new Set(changed.map(shape.keyOf));
  const fetched = new Map<string, T & I>();
  const take = (rows: (T & I)[]) => {
    for (const row of rows) if (asked.has(shape.keyOf(row))) fetched.set(shape.keyOf(row), row);
  };
  if (changed.length > CHANGED_MAX) {
    const all = await reader.all();
    if (all.error || !all.data) return { data: null, error: all.error ?? "sem linhas" };
    take(all.data);
  } else {
    for (let start = 0; start < changed.length; start += CHANGED_PART) {
      const part = await reader.rows(changed.slice(start, start + CHANGED_PART));
      if (part.error || !part.data) return { data: null, error: part.error ?? "sem linhas" };
      take(part.data);
    }
  }
  const next: Kept = new Map();
  for (const one of index.data) {
    const id = shape.keyOf(one);
    const row = fetched.get(id);
    if (row) next.set(id, { at: shape.versionOf(row), row: shape.keep(row) });
    // Asked for and not found: it was deleted, or left the account's view, in between.
    else if (!asked.has(id)) {
      const old = before.get(id);
      if (old) next.set(id, old);
    }
  }
  kept.set(key, next);
  return { data: [...next.values()].map((one) => one.row as T), error: null };
}
