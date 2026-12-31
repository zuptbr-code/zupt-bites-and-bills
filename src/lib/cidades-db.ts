// Etapa 111 (docs/plano-cidades.md): as cidades liberadas e pausadas no banco (public.cities) e
// quantos pediram o aviso de cada cidade (só o dono). O banco de verdade só ganha as cidades na
// Etapa 113, com a permissão do dono: até lá, a leitura responde "sem cidades no banco" e o app
// funciona como antes.
import { isCityCode, type CityRow, type CityStatus } from "./cidades";
import type { SupabaseArea } from "./supabase";
import { supabaseFor } from "./supabase";

/** What the banco answered: the cities; "sem-tabela" (a banco without the cities yet); "erro". */
export type CityRowsAnswer = CityRow[] | "sem-tabela" | "erro";

const statuses: CityStatus[] = ["liberada", "pausada"];

/** The rows of public.cities; a wrong row is left out. */
export function cityRowsOf(rows: unknown): CityRow[] {
  if (!Array.isArray(rows)) return [];
  const cities: CityRow[] = [];
  for (const row of rows as Partial<Record<keyof CityRow, unknown>>[]) {
    if (!isCityCode(row?.code) || typeof row.name !== "string" || typeof row.uf !== "string")
      continue;
    if (!statuses.includes(row.status as CityStatus)) continue;
    cities.push({ code: row.code, name: row.name, uf: row.uf, status: row.status as CityStatus });
  }
  return cities;
}

/** The table is not in this banco: PostgREST's "not in the schema cache" or Postgres's own. */
export function missingTable(error: { code?: string; message?: string } | null) {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

export async function loadCityRowsDb(area: SupabaseArea): Promise<CityRowsAnswer> {
  try {
    const { data, error } = await supabaseFor(area)
      .from("cities")
      .select("code, name, uf, status")
      .order("code");
    if (error) return missingTable(error) ? "sem-tabela" : "erro";
    return cityRowsOf(data);
  } catch {
    return "erro";
  }
}

/** Liberar cidade, Pausar and Liberar de novo (only the dono); false when it was not saved. */
export async function saveCityDb(row: CityRow): Promise<boolean> {
  try {
    const { error } = await supabaseFor("dono")
      .from("cities")
      .upsert(
        { code: row.code, name: row.name, uf: row.uf, status: row.status },
        { onConflict: "code" },
      );
    return !error;
  } catch {
    return false;
  }
}

/** "Me avise quando chegar": how many asked, by city (only the dono); null when it fails. */
export async function loadCityRequestsDb(): Promise<Map<number, number> | null> {
  try {
    const { data, error } = await supabaseFor("dono").rpc("city_request_counts");
    if (error || !Array.isArray(data)) return null;
    const counts = new Map<number, number>();
    for (const row of data as { city_code?: unknown; requests?: unknown }[]) {
      if (isCityCode(row?.city_code) && typeof row.requests === "number") {
        counts.set(row.city_code, row.requests);
      }
    }
    return counts;
  } catch {
    return null;
  }
}

/**
 * Etapa 112, "Me avise quando chegar" (D3): one request per device, with the city and the code the
 * device drew, without any account or contact. False when it was not saved.
 */
export async function askCityDb(code: number, device: string): Promise<boolean> {
  try {
    const { error } = await supabaseFor("cliente").rpc("ask_city", {
      p_code: code,
      p_device: device,
    });
    return !error;
  } catch {
    return false;
  }
}
