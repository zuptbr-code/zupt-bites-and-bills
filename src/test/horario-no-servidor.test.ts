// Erro do horário (fonte da verdade 7.237): a função do pedido confere o horário da loja na hora
// de Brasília. Antes, o `bun build` deixava de fora a peça da hora de Brasília (o `package.json`
// diz `"sideEffects": false` e a função só importava a peça), e o servidor conferia na hora
// mundial, 3 horas adiantada: a loja das 18:00 às 23:30 recusava pedidos a partir das 20:30.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { noSplit, type Cart } from "@/lib/cart";
import { sampleCatalog, storeOpenNow } from "@/lib/catalog";
import { placeCheck, type PlaceInput } from "@/lib/order-check";
import { sampleAddresses } from "@/lib/sample-data";
import { applyBrasiliaTime } from "../../supabase/functions/pedido/hora-de-brasilia";

const RealDate = Date;
const proto = Date.prototype as unknown as Record<string, unknown>;
const saved = Object.getOwnPropertyNames(Date.prototype).map((name) => [name, proto[name]]);

/** A day and hour of December 2026 in Brasília (3 hours behind world time). */
const brasilia = (day: number, hour: number, minute: number) =>
  new RealDate(RealDate.UTC(2026, 11, day, hour + 3, minute));

/** Bun, which builds the function the same way it goes to the Supabase; null without it. */
function findBun() {
  const places = [
    process.env["BUN_INSTALL"] ? join(process.env["BUN_INSTALL"], "bin", "bun") : "",
    join(homedir(), ".bun", "bin", "bun"),
  ];
  const found = places.find((place) => place !== "" && existsSync(place));
  if (found) return found;
  return spawnSync("bun", ["--version"]).status === 0 ? "bun" : null;
}
const bun = findBun();

describe("a função do pedido sai montada com a hora de Brasília", () => {
  it("chama a hora de Brasília, e não só importa a peça", () => {
    const source = readFileSync("supabase/functions/pedido/index.ts", "utf8");
    // O motivo do erro: com "sideEffects": false, um import sem nada usado some do build.
    expect(JSON.parse(readFileSync("package.json", "utf8")).sideEffects).toBe(false);
    expect(source).not.toMatch(/^import\s+["']\.\/hora-de-brasilia(\.ts)?["'];?\s*$/m);
    expect(source).toMatch(/^import \{ applyBrasiliaTime \} from "\.\/hora-de-brasilia\.ts";$/m);
    expect(source).toMatch(/^applyBrasiliaTime\(\);$/m);
  });

  it.skipIf(!bun)(
    "o arquivo montado para o Supabase tem a hora de Brasília",
    () => {
      const dir = mkdtempSync(join(tmpdir(), "zupz-pedido-"));
      try {
        const out = join(dir, "index.ts");
        const build = spawnSync(
          bun ?? "bun",
          [
            "build",
            "supabase/functions/pedido/index.ts",
            "--target=browser",
            "--format=esm",
            "--outfile",
            out,
          ],
          { encoding: "utf8" },
        );
        expect(build.status, build.stderr).toBe(0);
        const built = readFileSync(out, "utf8");
        expect(built).toContain('"America/Sao_Paulo"');
        expect(built).toContain("globalThis.Date = BrasiliaDate");
        expect(built).toMatch(/^applyBrasiliaTime\(\);$/m);
        // Etapa 112 (docs/plano-cidades.md): with the list of the cities inside, and the check of
        // the cities of the banco.
        expect(built).toContain("3152501;Pouso Alegre;MG");
        expect(built).toContain('from("cities")');
        expect(built).toContain('"outra-cidade"');
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    60_000,
  );
});

describe("com a hora de Brasília, a loja abre e fecha no horário dela", () => {
  beforeAll(() => applyBrasiliaTime());
  afterAll(() => {
    globalThis.Date = RealDate;
    for (const [name, value] of saved) proto[name as string] = value;
  });

  const brasa = sampleCatalog.stores.find((store) => store.slug === "brasa-do-bairro")!;
  const input = (cart: Cart): PlaceInput => ({
    cart,
    notes: {},
    address: sampleAddresses[0]!,
    payment: { method: "pix", cashCents: null },
    split: noSplit,
  });
  const customer = { name: "Marina", phone: "(11) 98888-0000" };

  it("a Brasa abre das 18:00 às 23:30 todos os dias", () => {
    expect(brasa.hours?.map((day) => `${day.from}-${day.to}`)).toEqual(
      Array.from({ length: 7 }, () => "18:00-23:30"),
    );
  });

  it("aberta às 18:00, às 20:30, às 23:03 e às 23:29 de Brasília", () => {
    for (const [hour, minute] of [
      [18, 0],
      [20, 30],
      [23, 3],
      [23, 29],
    ] as const) {
      expect(storeOpenNow(brasa, brasilia(30, hour, minute)), `${hour}:${minute}`).toBe(true);
    }
  });

  it("fechada às 17:59, às 23:30 e às 02:00 da madrugada", () => {
    expect(storeOpenNow(brasa, brasilia(30, 17, 59))).toBe(false);
    expect(storeOpenNow(brasa, brasilia(30, 23, 30))).toBe(false);
    expect(storeOpenNow(brasa, brasilia(31, 2, 0))).toBe(false);
  });

  it("o pedido das 23:03 de Brasília passa; o das 23:31 diz que a loja fechou", () => {
    const cart: Cart = { storeSlug: "brasa-do-bairro", items: { "brasa-classico": 2 } };
    const at2303 = placeCheck(input(cart), sampleCatalog, customer, brasilia(30, 23, 3));
    expect("order" in at2303 ? "order" : at2303).toBe("order");
    expect(placeCheck(input(cart), sampleCatalog, customer, brasilia(30, 23, 31))).toEqual({
      problem: "loja-fechada",
    });
  });

  it("chamar de novo não muda a hora", () => {
    applyBrasiliaTime();
    const moment = new Date(RealDate.UTC(2026, 11, 31, 2, 3));
    expect([moment.getDate(), moment.getHours(), moment.getMinutes()]).toEqual([30, 23, 3]);
    expect(moment.getTimezoneOffset()).toBe(180);
  });
});
