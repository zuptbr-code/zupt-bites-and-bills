// Etapa 101 do plano final (U3, parte 1): o banco entrega no máximo 1.000 linhas por leitura.
// Para ler tudo de uma lista que pode passar disso, a leitura vai em partes, em ordem, até uma
// parte vir vazia. Serve à função do pedido (os itens da loja do pedido) e às próximas etapas.

/** One part of a reading: the rows from `from` to `to` (both included), in a fixed order. */
export type PageReader<T> = (
  from: number,
  to: number,
) => PromiseLike<{ data: T[] | null; error: unknown }>;

/** The size asked for each part (the most the banco gives in one reading). */
export const PAGE_SIZE = 1000;

/** Past this many parts the reading stops with an error, so it never goes on without end. */
export const MAX_PAGES = 100;

/**
 * Every row of a reading, part after part. Each part starts where the last one ended (by the
 * rows it really gave), so a banco that gives fewer rows than asked still gives them all. Any
 * error, or more than MAX_PAGES parts, gives the error and no rows.
 *
 * Etapa 102: with `stopShort`, a part with fewer rows than `size` is the last one, with no
 * reading more to find it empty. Only for a banco that gives `size` rows in a reading (both
 * bancos of the Zupz give 1.000, conferido na Etapa 100), as the app reads every 10 seconds.
 */
export async function readAllPages<T>(
  read: PageReader<T>,
  size = PAGE_SIZE,
  stopShort = false,
): Promise<{ data: T[] | null; error: unknown }> {
  const rows: T[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await read(rows.length, rows.length + size - 1);
    if (error) return { data: null, error };
    if (!data || data.length === 0) return { data: rows, error: null };
    rows.push(...data);
    if (stopShort && data.length < size) return { data: rows, error: null };
  }
  return { data: null, error: new Error("muitas partes") };
}

/** A reading of the banco that can be cut in parts (a query of the Supabase, with its order). */
export type Ranged = {
  range(from: number, to: number): PromiseLike<{ data: unknown; error: unknown }>;
};

/**
 * Etapa 102: every row of a reading of the app, in parts of 1.000. `query` makes the reading
 * again for each part, always with an order (`.order(...)`), so no row is lost or repeated.
 */
export function readEvery<T = unknown>(query: () => Ranged) {
  return readAllPages<T>(
    (from, to) => query().range(from, to) as PromiseLike<{ data: T[] | null; error: unknown }>,
    PAGE_SIZE,
    true,
  );
}
