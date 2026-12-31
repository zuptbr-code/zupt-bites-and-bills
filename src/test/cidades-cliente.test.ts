// Etapa 112 (docs/plano-cidades.md): o app do cliente por cidade. As regras de src/lib/cidades.ts,
// a conferência do pedido (a mesma no app e na função do pedido) e o que o aparelho guarda.
import { describe, expect, it } from "vitest";

import listText from "@/data/cidades.txt?raw";
import { emptyCart, noSplit, type Cart } from "@/lib/cart";
import { sampleCatalog, type Catalog } from "@/lib/catalog";
import {
  bagCityProblem,
  cityOfText,
  clientCityOf,
  clientNeedsList,
  feeDistrict,
  readChosenCity,
  readCityList,
  storeCityCode,
  storeCityOpen,
  storeInClientCity,
  storeNeedsList,
  type CityRow,
} from "@/lib/cidades";
import {
  cityNotices,
  isCityNoticeId,
  isDeviceCode,
  newDeviceCode,
  readCityAsks,
  readSavedCityRows,
  withArrivals,
  withAsk,
  withRead,
} from "@/lib/cidade-aviso";
import { placeCheck, placeProblemText, type PlaceInput } from "@/lib/order-check";
import { searchCatalog } from "@/lib/search";
import { sampleAddresses, type Store, type StoreAddress } from "@/lib/sample-data";

const list = readCityList(listText);
const POUSO = { code: 3152501, name: "Pouso Alegre", uf: "MG" };
const LONDRINA = { code: 4113700, name: "Londrina", uf: "PR" };
const CAMBE = { code: 4103701, name: "Cambé", uf: "PR" };
const MARINGA = { code: 4115200, name: "Maringá", uf: "PR" };

const row = (city: typeof POUSO, status: CityRow["status"] = "liberada"): CityRow => ({
  ...city,
  status,
});
const place = (city: string, cityCode?: number): StoreAddress => ({
  street: "Rua A",
  number: "1",
  complement: "",
  district: "Centro",
  city,
  ...(cityCode ? { cityCode } : {}),
});

describe("a cidade de um nome", () => {
  it("a cidade do banco com o mesmo nome não precisa da lista", () => {
    expect(cityOfText("Londrina - PR", [row(LONDRINA)], null)).toEqual(LONDRINA);
    expect(cityOfText("londrina pr", [row(LONDRINA)], null)).toEqual(LONDRINA);
  });

  it("sem a cidade no banco, a lista diz; sem a lista, ainda não dá para saber", () => {
    expect(cityOfText("Cambé - PR", [row(LONDRINA)], null)).toBeUndefined();
    expect(cityOfText("Cambé - PR", [row(LONDRINA)], list)).toEqual(CAMBE);
    // Escrita à mão antes: vale quando só uma cidade tem o nome.
    expect(cityOfText("Pouso Alegre", [], list)).toEqual(POUSO);
    expect(cityOfText("Bom Jesus", [], list)).toBeNull();
    expect(cityOfText("Cidade que não existe", [], list)).toBeNull();
    expect(cityOfText("  ", [], null)).toBeNull();
  });

  it("a loja: o número guardado vale primeiro; sem ele, o nome", () => {
    expect(storeCityCode(place("Londrina - PR", LONDRINA.code), [], null)).toBe(LONDRINA.code);
    expect(storeCityCode(place("Pouso Alegre"), [], null)).toBeUndefined();
    expect(storeCityCode(place("Pouso Alegre"), [], list)).toBe(POUSO.code);
    expect(storeCityCode(place("Pouso Alegre - MG"), [row(POUSO)], null)).toBe(POUSO.code);
    expect(storeCityCode(null, [], list)).toBeNull();
    expect(storeNeedsList(place("Pouso Alegre"), [row(LONDRINA)])).toBe(true);
    expect(storeNeedsList(place("Pouso Alegre", POUSO.code), [row(LONDRINA)])).toBe(false);
  });
});

describe("a cidade do cliente", () => {
  const rows = [row(LONDRINA), row(MARINGA, "pausada")];
  const city = (text: string) => ({ city: text });

  it("nenhuma cidade liberada (ou banco sem as cidades): todas as lojas, como hoje", () => {
    expect(clientCityOf({ rows: [], address: city("Cambé - PR"), chosen: null, list })).toEqual({
      kind: "todas",
    });
    expect(clientCityOf({ rows: [], address: null, chosen: CAMBE, list: null }).kind).toBe("todas");
    expect(clientCityOf({ rows: null, address: null, chosen: null, list: null }).kind).toBe(
      "carregando",
    );
  });

  it("com endereço: a cidade do endereço, liberada, pausada ou ainda não liberada", () => {
    expect(
      clientCityOf({ rows, address: city("Londrina - PR"), chosen: null, list: null }),
    ).toEqual({ kind: "cidade", city: LONDRINA, state: "liberada", from: "endereco" });
    expect(
      clientCityOf({ rows, address: city("Maringá - PR"), chosen: CAMBE, list: null }),
    ).toMatchObject({ city: MARINGA, state: "pausada", from: "endereco" });
    expect(clientCityOf({ rows, address: city("Cambé - PR"), chosen: null, list })).toMatchObject({
      city: CAMBE,
      state: "nao-liberada",
    });
  });

  it("o endereço escrito à mão: a lista diz; sem cidade da lista, escolher uma vez (D6)", () => {
    expect(clientCityOf({ rows, address: city("Cambé"), chosen: null, list: null }).kind).toBe(
      "carregando",
    );
    expect(clientCityOf({ rows, address: city("Bom Jesus"), chosen: null, list }).kind).toBe(
      "sem-cidade",
    );
    // Sem internet para ler a lista: o cliente escolhe a cidade (a janela tenta de novo).
    expect(clientCityOf({ rows, address: city("Cambé"), chosen: null, list: "erro" }).kind).toBe(
      "sem-cidade",
    );
  });

  it("sem endereço (D2): uma cidade liberada vale sem perguntar; duas ou mais, perguntar", () => {
    expect(clientCityOf({ rows, address: null, chosen: null, list: null })).toEqual({
      kind: "cidade",
      city: LONDRINA,
      state: "liberada",
      from: "unica",
    });
    const two = [row(LONDRINA), row(POUSO)];
    expect(clientCityOf({ rows: two, address: null, chosen: null, list: null }).kind).toBe(
      "escolher",
    );
    expect(clientCityOf({ rows: two, address: null, chosen: POUSO, list: null })).toEqual({
      kind: "cidade",
      city: POUSO,
      state: "liberada",
      from: "escolha",
    });
    expect(clientCityOf({ rows, address: null, chosen: CAMBE, list: null })).toMatchObject({
      state: "nao-liberada",
      from: "escolha",
    });
    // Todas pausadas: perguntar também.
    expect(
      clientCityOf({ rows: [row(MARINGA, "pausada")], address: null, chosen: null, list: null })
        .kind,
    ).toBe("escolher");
  });

  it("a lista só é lida quando precisa", () => {
    expect(clientNeedsList([], city("Cambé"), [])).toBe(false);
    expect(clientNeedsList(rows, city("Londrina - PR"), [{ address: place("x", 4113700) }])).toBe(
      false,
    );
    expect(clientNeedsList(rows, city("Cambé"), [])).toBe(true);
    expect(clientNeedsList(rows, null, [{ address: place("Pouso Alegre") }])).toBe(true);
  });
});

describe("as lojas que o cliente vê", () => {
  const rows = [row(LONDRINA), row(MARINGA, "pausada")];
  const inLondrina = place("Londrina - PR", LONDRINA.code);
  const inMaringa = place("Maringá - PR", MARINGA.code);
  const inCambe = place("Cambé - PR", CAMBE.code);
  const londrina = { kind: "cidade", city: LONDRINA, state: "liberada", from: "endereco" } as const;

  it("Início, Buscar, Favoritos e Repetir: só as lojas da cidade do cliente", () => {
    expect(storeInClientCity(inLondrina, londrina, rows, null)).toBe(true);
    expect(storeInClientCity(inCambe, londrina, rows, null)).toBe(false);
    expect(storeInClientCity(inCambe, { kind: "todas" }, [], null)).toBe(true);
    const paused = { ...londrina, city: MARINGA, state: "pausada" } as const;
    expect(storeInClientCity(inMaringa, paused, rows, null)).toBe(false);
    expect(storeInClientCity(inLondrina, { kind: "escolher" }, rows, null)).toBe(false);
    // A loja de antes, escrita à mão, entra quando a lista diz que é da cidade.
    const pouso = { kind: "cidade", city: POUSO, state: "liberada", from: "unica" } as const;
    expect(storeInClientCity(place("Pouso Alegre"), pouso, [row(POUSO)], null)).toBe(false);
    expect(storeInClientCity(place("Pouso Alegre"), pouso, [row(POUSO)], list)).toBe(true);
  });

  it("o link da loja abre para qualquer pessoa enquanto a cidade da loja está liberada (D5)", () => {
    expect(storeCityOpen(inCambe, [], null)).toBe(true);
    expect(storeCityOpen(inLondrina, rows, null)).toBe(true);
    expect(storeCityOpen(inMaringa, rows, null)).toBe(false);
    expect(storeCityOpen(inCambe, rows, null)).toBe(false);
    expect(storeCityOpen(inLondrina, null, null)).toBeUndefined();
    expect(storeCityOpen(place("Londrina"), rows, null)).toBeUndefined();
    expect(storeCityOpen(place("Londrina"), rows, list)).toBe(true);
    expect(storeCityOpen(place("Londrina"), rows, "erro")).toBe(false);
  });

  it("a busca recebe a regra da cidade", () => {
    const all = searchCatalog({ term: "", filters: [] }).stores;
    const some = searchCatalog({
      term: "",
      filters: [],
      shows: (store) => store.slug === "cantina-da-nona",
    }).stores;
    expect(all.length).toBeGreaterThan(1);
    expect(some.map((store) => store.slug)).toEqual(["cantina-da-nona"]);
  });
});

describe("a sacola e a taxa por bairro", () => {
  const rows = [row(LONDRINA), row(MARINGA, "pausada")];
  const store = { address: place("Londrina - PR", LONDRINA.code) };
  const home = { city: "Londrina - PR", district: "Centro" };
  const away = { city: "Cambé - PR", district: "Centro" };

  it("a entrega só na cidade da loja; a retirada de qualquer cidade (D5)", () => {
    const base = { store, rows, list };
    expect(bagCityProblem({ ...base, address: home, pickup: false })).toBeNull();
    expect(bagCityProblem({ ...base, address: away, pickup: false })).toEqual({
      kind: "outra-cidade",
      city: CAMBE,
    });
    expect(bagCityProblem({ ...base, address: away, pickup: true })).toBeNull();
    expect(bagCityProblem({ ...base, address: null, pickup: false })).toBeNull();
    expect(bagCityProblem({ ...base, address: { city: "Bom Jesus" }, pickup: false })).toEqual({
      kind: "sem-cidade",
    });
  });

  it("a loja de cidade pausada ou não liberada não recebe pedido novo (D4)", () => {
    const paused = { address: place("Maringá - PR", MARINGA.code) };
    const closed = { address: place("Cambé - PR", CAMBE.code) };
    for (const one of [paused, closed]) {
      expect(bagCityProblem({ store: one, address: home, pickup: true, rows, list })).toEqual({
        kind: "loja",
      });
    }
  });

  it("sem cidade liberada ou com a cidade ainda desconhecida, a sacola fica como hoje", () => {
    expect(bagCityProblem({ store, address: away, pickup: false, rows: [], list })).toBeNull();
    expect(bagCityProblem({ store, address: away, pickup: false, rows: null, list })).toBeNull();
    expect(
      bagCityProblem({ store, address: { city: "Cambé" }, pickup: false, rows, list: null }),
    ).toBeNull();
  });

  it("a taxa por bairro só vale dentro da cidade da loja", () => {
    expect(feeDistrict(store, home, rows, list)).toBe("Centro");
    expect(feeDistrict(store, away, rows, list)).toBeUndefined();
    expect(feeDistrict(store, away, [], list)).toBe("Centro");
    expect(feeDistrict(store, { city: "Cambé", district: "Centro" }, rows, null)).toBe("Centro");
    expect(feeDistrict(store, null, rows, list)).toBeUndefined();
    expect(feeDistrict(undefined, away, rows, list)).toBe("Centro");
  });
});

describe("o pedido confere a cidade (no app e na função do pedido)", () => {
  const customer = { name: "Marina", phone: "(11) 98888-0000" };
  const lunch = new Date(2026, 11, 22, 12, 0);
  const cart: Cart = { storeSlug: "cantina-da-nona", items: { "lasanha-da-casa": 1 } };
  const inCity = (city: string, cityCode?: number, pickup = false): Catalog => ({
    ...sampleCatalog,
    stores: sampleCatalog.stores.map((store): Store =>
      store.slug === "cantina-da-nona"
        ? { ...store, address: { ...store.address!, ...place(city, cityCode) }, pickup }
        : store,
    ),
  });
  const input = (city: string, pickup = false): PlaceInput => ({
    cart,
    notes: {},
    address: pickup ? null : { ...sampleAddresses[0]!, city },
    payment: { method: "pix", cashCents: null },
    split: noSplit,
    pickup,
  });
  const rows = [row(POUSO), row(MARINGA, "pausada")];
  const cities = { rows, list };

  it("nenhuma cidade liberada: o mesmo pedido de hoje", () => {
    const today = placeCheck(input("Cambé - PR"), sampleCatalog, customer, lunch);
    expect(
      placeCheck(input("Cambé - PR"), sampleCatalog, customer, lunch, { rows: [], list }),
    ).toEqual(today);
    expect("order" in today).toBe(true);
  });

  it("a entrega na cidade da loja passa; em outra cidade, não", () => {
    const pouso = inCity("Pouso Alegre - MG", POUSO.code);
    expect("order" in placeCheck(input("Pouso Alegre - MG"), pouso, customer, lunch, cities)).toBe(
      true,
    );
    // O endereço escrito à mão antes vale quando o nome bate com uma cidade só.
    expect("order" in placeCheck(input("Pouso Alegre"), pouso, customer, lunch, cities)).toBe(true);
    expect(placeCheck(input("Cambé - PR"), pouso, customer, lunch, cities)).toEqual({
      problem: "outra-cidade",
    });
    expect(placeCheck(input("Bom Jesus"), pouso, customer, lunch, cities)).toEqual({
      problem: "outra-cidade",
    });
    expect(placeProblemText["outra-cidade"]).toBe(
      "Esta loja não entrega na cidade deste endereço.",
    );
  });

  it("a retirada numa loja de outra cidade passa (D5)", () => {
    const pouso = inCity("Pouso Alegre - MG", POUSO.code, true);
    const result = placeCheck(input("", true), pouso, customer, lunch, cities);
    expect("order" in result && result.order.pickup).toBe(true);
  });

  it("a loja de cidade pausada, não liberada ou fora da lista não recebe pedido novo", () => {
    for (const catalog of [
      inCity("Maringá - PR", MARINGA.code),
      inCity("Cambé - PR", CAMBE.code),
      inCity("Cidade que não existe"),
    ]) {
      expect(placeCheck(input("Maringá - PR"), catalog, customer, lunch, cities)).toEqual({
        problem: "loja-nao-aprovada",
      });
    }
  });

  it("a loja de antes, escrita à mão, vale pela lista", () => {
    const old = inCity("Pouso Alegre");
    expect("order" in placeCheck(input("Pouso Alegre - MG"), old, customer, lunch, cities)).toBe(
      true,
    );
  });

  it("a sacola vazia continua dizendo que está vazia", () => {
    expect(
      placeCheck(
        { ...input("Pouso Alegre - MG"), cart: emptyCart },
        sampleCatalog,
        customer,
        lunch,
        cities,
      ),
    ).toEqual({ problem: "sacola-vazia" });
  });
});

describe("o que o aparelho guarda", () => {
  it("a cidade escolhida (D2)", () => {
    expect(readChosenCity(JSON.stringify(LONDRINA))).toEqual(LONDRINA);
    expect(readChosenCity(JSON.stringify({ ...LONDRINA, uf: "XX" }))).toBeNull();
    expect(readChosenCity("{")).toBeNull();
    expect(readChosenCity(null)).toBeNull();
  });

  it("o código do aparelho: sorteado, no formato que o banco aceita", () => {
    const code = newDeviceCode();
    expect(isDeviceCode(code)).toBe(true);
    expect(newDeviceCode()).not.toBe(code);
    expect(isDeviceCode("curto")).toBe(false);
    expect(isDeviceCode("com espaço no meio")).toBe(false);
  });

  it("Me avise quando chegar (D3): o aviso no sininho quando a cidade é liberada", () => {
    let asks = withAsk([], CAMBE);
    asks = withAsk(asks, CAMBE);
    expect(asks).toHaveLength(1);
    asks = withAsk(asks, MARINGA);
    // Ainda não liberadas: nenhum aviso.
    asks = withArrivals(asks, [row(MARINGA, "pausada")], "10:00");
    expect(cityNotices(asks)).toEqual([]);
    asks = withArrivals(asks, [row(CAMBE), row(MARINGA, "pausada")], "10:42");
    const [notice] = cityNotices(asks);
    expect(notice).toMatchObject({
      id: "cidade-4103701",
      title: "O Zupz chegou na sua cidade",
      text: "Já dá para pedir em Cambé - PR.",
      when: "10:42",
      opens: "inicio",
      unread: true,
    });
    // O aviso sai uma vez só, com a hora em que chegou.
    expect(withArrivals(asks, [row(CAMBE)], "11:00")).toEqual(asks);
    expect(isCityNoticeId("cidade-4103701")).toBe(true);
    expect(isCityNoticeId("1042-aceito")).toBe(false);
    asks = withRead(asks, "cidade-4103701");
    expect(cityNotices(asks)[0]?.unread).toBe(false);
    // Guardado e lido de novo no aparelho.
    expect(readCityAsks(JSON.stringify(asks))).toEqual(asks);
    expect(readCityAsks(JSON.stringify([{ code: 1 }, null, "x"]))).toEqual([]);
    expect(readCityAsks("{")).toEqual([]);
  });

  it("as cidades lidas por último, para o Início abrir sem esperar", () => {
    expect(readSavedCityRows(JSON.stringify("sem-tabela"))).toBe("sem-tabela");
    expect(readSavedCityRows(JSON.stringify([row(LONDRINA), { code: 2, status: "x" }]))).toEqual([
      row(LONDRINA),
    ]);
    expect(readSavedCityRows(JSON.stringify("erro"))).toBeNull();
    expect(readSavedCityRows(null)).toBeNull();
  });
});
