// Etapa 106 do plano final, parte 2: o aparelho baixa de novo só o que mudou. Primeiro lê uma
// lista pequena, com o número e a hora da última mudança de cada linha que pode ver; depois
// baixa inteiras só as linhas novas ou mudadas. O que some da lista (apagado, ou que a conta
// deixou de poder ver) sai também do aparelho. O banco já grava a hora da mudança em toda
// mudança dos pedidos e dos contatos (conferido nos dois bancos em 30/12/2026).
//
// Parte 5: quando a lista sabe responder "o que mudou depois desta hora" (`since`), a lista
// pequena traz só o que mudou desde a última leitura, junto com as linhas que ainda podem sair
// da vista da conta sem mudar para ela (o pedido aberto que outro entregador pegou). A lista
// pequena inteira volta a cada 5 minutos, para tirar o que foi apagado, e sempre que a conta
// do aparelho muda.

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
  /**
   * Etapa 106, parte 5: the number and the time of the last change of only the rows changed
   * after `since` (a time of the banco), together with every row the account can see that may
   * still leave its view (see `volatile`). Without it, the whole list is read every time.
   */
  since?: (since: string) => Reading<ChangedRow>;
};

/** How many numbers go in one reading of whole rows (the address of the reading stays short). */
export const CHANGED_PART = 150;
/** Past this many new or changed rows, every row is read again at once. */
export const CHANGED_MAX = 600;
/** Etapa 106, parte 5: the whole small list is read again at least this often. */
export const CHANGED_FULL_EVERY_MS = 5 * 60_000;
/**
 * Etapa 106, parte 5: the short list starts this long before the last change seen, so a change
 * saved a little after it began (the banco writes the time it began) is never missed.
 */
export const CHANGED_MARGIN_MS = 2 * 60_000;

type Kept = Map<string, { at: string; row: unknown }>;
/** What the device keeps of a list: whose it is, its rows, when it was read whole, the last change. */
type State = { owner: string; rows: Kept; fullAt: number; mark: number | null };
const kept = new Map<string, State>();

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
  // Etapa 106, parte 5: whose rows they are (another account reads the whole list), and which
  // kept rows must come back in every short list while the account still sees them.
  options: { owner?: string; volatile?: (row: T) => boolean } = {},
): Promise<{ data: T[] | null; error: unknown }> {
  return readChangedBy<T, ChangedRow>(
    key,
    reader,
    {
      keyOf: (row) => String(row.number),
      versionOf: (row) => row.updated_at,
      keep: withoutTime,
      order: (a, b) => Number(a) - Number(b),
      ...(options.volatile ? { volatile: options.volatile } : {}),
    },
    options.owner,
  );
}

/** How a list is told apart: the key of each row and its version (a new version: read it again). */
export type ChangedShape<T, I> = {
  keyOf: (row: I | (T & I)) => string;
  versionOf: (row: I | (T & I)) => string;
  /** What the device keeps of a whole row (without the version, for example). */
  keep: (row: T & I) => T;
  /** Etapa 106, parte 5: the order of the keys, as the banco gives the list. */
  order?: (a: string, b: string) => number;
  /**
   * Etapa 106, parte 5: a kept row that may leave the account's view without changing for it.
   * The short list brings it back every time while the account sees it; missing, it goes.
   */
  volatile?: (row: T) => boolean;
};

/**
 * Etapa 106, parte 4: the same, for any list. `index` gives the key and the version of every
 * row; `rows` the whole rows of some of them (it may give more: only the asked ones count).
 * Parte 5: with `since`, the short list brings only what changed after the last change seen
 * (and the volatile rows); the whole list comes back every CHANGED_FULL_EVERY_MS and when
 * `owner` changes.
 */
export async function readChangedBy<T, I>(
  key: string,
  reader: {
    index: () => Reading<I>;
    rows: (wanted: I[]) => Reading<T & I>;
    all: () => Reading<T & I>;
    since?: (since: string) => Reading<I>;
  },
  shape: ChangedShape<T, I>,
  owner = "",
): Promise<{ data: T[] | null; error: unknown }> {
  const state = kept.get(key);
  // Rows kept for another account are never shown to this one: its whole list is read.
  const mine = state?.owner === owner ? state : undefined;
  const before: Kept = mine?.rows ?? new Map();
  const now = Date.now();
  const since =
    reader.since &&
    mine &&
    mine.mark !== null &&
    now >= mine.fullAt &&
    now - mine.fullAt < CHANGED_FULL_EVERY_MS
      ? new Date(mine.mark - CHANGED_MARGIN_MS).toISOString()
      : null;
  const index = since !== null && reader.since ? await reader.since(since) : await reader.index();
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
  let next: Kept = new Map();
  if (since === null) {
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
  } else {
    // Parte 5: what is not in the short list did not change, except a volatile row: it comes in
    // every short list while the account sees it, so missing it left the view (or was deleted).
    const listed = new Set(index.data.map(shape.keyOf));
    for (const [id, old] of before) {
      if (!listed.has(id) && shape.volatile?.(old.row as T)) continue;
      next.set(id, old);
    }
    for (const id of asked) {
      const row = fetched.get(id);
      if (row) next.set(id, { at: shape.versionOf(row), row: shape.keep(row) });
      else next.delete(id);
    }
    const order = shape.order;
    if (order) next = new Map([...next].sort(([a], [b]) => order(a, b)));
  }
  let mark = since === null ? null : (mine?.mark ?? null);
  for (const one of index.data) {
    const time = Date.parse(shape.versionOf(one));
    if (!Number.isNaN(time) && (mark === null || time > mark)) mark = time;
  }
  kept.set(key, { owner, rows: next, fullAt: since === null ? now : (mine?.fullAt ?? now), mark });
  return { data: [...next.values()].map((one) => one.row as T), error: null };
}
