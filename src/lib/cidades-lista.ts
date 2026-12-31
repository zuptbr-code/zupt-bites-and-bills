// Etapa 111 (docs/plano-cidades.md): a lista das cidades do Brasil, lida só quando precisa.
//
// Etapa 112: fica num arquivo só dela porque a função do pedido (supabase/functions/pedido) usa as
// regras de src/lib/cidades.ts com a lista embutida, e a montagem da função (bun build) não lê o
// "?raw" do Vite.
import { readCityList, type City } from "./cidades";

let listLoad: Promise<City[]> | null = null;

/**
 * The whole list (5.571 cities, about 50 KB): read only when someone is going to pick a city or the
 * app needs it to know a city written by hand. When it fails (no internet), the next call tries
 * again.
 */
export function loadCityList(): Promise<City[]> {
  listLoad ??= import("@/data/cidades.txt?raw").then(
    (file) => readCityList(file.default),
    (error: unknown) => {
      listLoad = null;
      throw error;
    },
  );
  return listLoad;
}
