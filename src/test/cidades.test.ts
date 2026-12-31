// Etapa 111 (docs/plano-cidades.md): a lista das cidades do IBGE e as regras das cidades.
import { describe, expect, it } from "vitest";

import listText from "@/data/cidades.txt?raw";
import {
  STATES,
  addressCityCode,
  cityByCode,
  cityFromText,
  cityKey,
  cityLabel,
  citySummaries,
  citySummaryLine,
  citiesRuleOn,
  cityStateOf,
  isCityCode,
  needsCityList,
  readCityList,
  searchCities,
  storeCityNotice,
  storeCityTag,
  type CityRow,
} from "@/lib/cidades";
import { loadCityList } from "@/lib/cidades-lista";
import { sampleCatalog } from "@/lib/catalog";
import type { Store, StoreAddress } from "@/lib/sample-data";

const list = readCityList(listText);
const LONDRINA = 4113700;
const MARINGA = 4115200;
const POUSO_ALEGRE = 3152501;
const CAMBE = 4103701;

const rows = (...status: [number, CityRow["status"]][]): CityRow[] =>
  status.map(([code, one]) => ({ ...cityByCode(list, code)!, status: one }));

const address = (city: string, cityCode?: number): StoreAddress => ({
  street: "Rua das Flores",
  number: "10",
  complement: "",
  district: "Centro",
  city,
  ...(cityCode ? { cityCode } : {}),
});

describe("a lista das cidades (IBGE)", () => {
  it("tem as 5.571 cidades, cada uma com o seu número, que começa pelo número do estado", () => {
    expect(list).toHaveLength(5571);
    expect(new Set(list.map((city) => city.code)).size).toBe(5571);
    const stateCodes: Record<string, number> = {};
    for (const city of list) {
      expect(isCityCode(city.code)).toBe(true);
      expect(city.name.trim()).toBe(city.name);
      expect(city.name).not.toBe("");
      expect(Object.keys(STATES)).toContain(city.uf);
      const state = Math.floor(city.code / 100000);
      stateCodes[city.uf] ??= state;
      expect(stateCodes[city.uf], city.name).toBe(state);
    }
    expect(Object.keys(stateCodes)).toHaveLength(27);
  });

  it("traz os números certos e a grafia do IBGE", () => {
    expect(cityByCode(list, LONDRINA)).toEqual({ code: LONDRINA, name: "Londrina", uf: "PR" });
    expect(cityByCode(list, POUSO_ALEGRE)).toEqual({
      code: POUSO_ALEGRE,
      name: "Pouso Alegre",
      uf: "MG",
    });
    expect(cityByCode(list, 5300108)?.name).toBe("Brasília");
    expect(cityByCode(list, 2405306)?.name).toBe("Boa Saúde");
    expect(cityByCode(list, 2401305)?.name).toBe("Campo Grande");
    expect(cityByCode(list, 3516101)?.name).toBe("Florínea");
    expect(cityByCode(list, 2613107)?.name).toBe("São Caitano");
    expect(cityByCode(list, 9999999)).toBeNull();
    expect(cityByCode(list, null)).toBeNull();
  });

  it("guarda a fonte e a licença no topo do arquivo", () => {
    expect(listText).toMatch(/^# Etapa 111/);
    expect(listText).toContain("github.com/kelvins/municipios-brasileiros");
    expect(listText).toContain("# MIT License");
    expect(listText).toContain("# Copyright (c) 2016 Kelvin S. do Prado");
  });

  it("lê as linhas com ou sem \\r e pula as notas e as linhas erradas", () => {
    expect(
      readCityList(
        "# nota\r\n4113700;Londrina;PR\r\n\r\nx;Errada;PR\n1;Curta;PR\n4115200;Maringá;XX\n",
      ),
    ).toEqual([{ code: LONDRINA, name: "Londrina", uf: "PR" }]);
  });

  it("carrega a lista só quando alguém vai escolher a cidade, a mesma do arquivo", async () => {
    const loaded = await loadCityList();
    expect(loaded).toEqual(list);
    expect(await loadCityList()).toBe(loaded);
  });
});

describe("escolher a cidade", () => {
  it('escreve "Nome - UF" e compara sem acento, maiúscula ou sinal', () => {
    expect(cityLabel({ name: "Londrina", uf: "PR" })).toBe("Londrina - PR");
    expect(cityKey("  Olhos-d'Água ")).toBe("olhos dagua");
    expect(cityKey("SÃO  Paulo")).toBe("sao paulo");
  });

  it("acha pelas primeiras letras, o nome igual primeiro", () => {
    expect(searchCities(list, "lond")[0]).toEqual(cityByCode(list, LONDRINA));
    expect(searchCities(list, "Londrina")[0]?.code).toBe(LONDRINA);
    expect(searchCities(list, "pouso ale").map(cityLabel)).toEqual(["Pouso Alegre - MG"]);
    const bomJesus = searchCities(list, "bom jesus");
    expect(bomJesus.slice(0, 5).map(cityLabel)).toEqual([
      "Bom Jesus - PB",
      "Bom Jesus - PI",
      "Bom Jesus - RN",
      "Bom Jesus - RS",
      "Bom Jesus - SC",
    ]);
    expect(bomJesus[5]?.name.startsWith("Bom Jesus ")).toBe(true);
  });

  it("com as letras do estado no fim, as cidades desse estado vêm primeiro", () => {
    expect(searchCities(list, "Londrina PR")[0]?.code).toBe(LONDRINA);
    expect(searchCities(list, "londrina - pr")[0]?.code).toBe(LONDRINA);
    expect(searchCities(list, "bom jesus rs")[0]).toMatchObject({ name: "Bom Jesus", uf: "RS" });
    // "pr" no meio do nome que ainda está sendo digitado (Rio Preto): a cidade continua aparecendo.
    expect(searchCities(list, "sao jose do rio pr").map(cityLabel)).toContain(
      "São José do Rio Preto - SP",
    );
  });

  it("acha por uma palavra do nome e escrito junto ou separado", () => {
    expect(searchCities(list, "rio preto", 100).map(cityLabel)).toContain(
      "São José do Rio Preto - SP",
    );
    expect(searchCities(list, "alta floresta d oeste").map(cityLabel)).toContain(
      "Alta Floresta D'Oeste - RO",
    );
    expect(searchCities(list, "olhos dagua").map(cityLabel)).toContain("Olhos d'Água - MG");
  });

  it("nada com menos de 2 letras, e no máximo o limite", () => {
    expect(searchCities(list, "")).toEqual([]);
    expect(searchCities(list, " a ")).toEqual([]);
    expect(searchCities(list, "sa")).toHaveLength(30);
    expect(searchCities(list, "sa", 5)).toHaveLength(5);
    expect(searchCities(list, "xyzw")).toEqual([]);
  });
});

describe("a cidade escrita à mão antes da Etapa 111", () => {
  it("cada cidade é achada com o estado (letras ou nome) e, se o nome for único, sem ele", () => {
    const names = new Map<string, number>();
    for (const city of list)
      names.set(cityKey(city.name), (names.get(cityKey(city.name)) ?? 0) + 1);
    for (const city of list) {
      for (const text of [
        cityLabel(city),
        `${city.name} ${city.uf}`,
        `${city.name}/${city.uf.toLowerCase()}`,
        `${city.name}, ${STATES[city.uf]}`,
      ]) {
        expect(cityFromText(list, text), text).toBe(city);
      }
      const unique = names.get(cityKey(city.name)) === 1;
      expect(cityFromText(list, city.name), city.name).toBe(unique ? city : null);
    }
  });

  it("não adivinha quando há mais de uma ou nenhuma", () => {
    expect(cityFromText(list, "Bom Jesus")).toBeNull();
    expect(cityFromText(list, "Bom Jesus RS")).toMatchObject({ uf: "RS" });
    expect(cityFromText(list, "Cidade que não existe")).toBeNull();
    expect(cityFromText(list, "  ")).toBeNull();
    expect(cityFromText(list, "pouso alegre")?.code).toBe(POUSO_ALEGRE);
  });

  it("o endereço guarda o número; sem ele, vale o nome (só com a lista)", () => {
    expect(addressCityCode(address("Londrina - PR", LONDRINA), null)).toBe(LONDRINA);
    expect(addressCityCode(address("Pouso Alegre"), list)).toBe(POUSO_ALEGRE);
    expect(addressCityCode(address("Pouso Alegre"), null)).toBeNull();
    expect(addressCityCode(address("Bom Jesus"), list)).toBeNull();
    expect(addressCityCode(null, list)).toBeNull();
    // Um número estranho guardado no aparelho não vale.
    const odd = { ...address("Pouso Alegre"), cityCode: "3152501" as unknown as number };
    expect(addressCityCode(odd, list)).toBe(POUSO_ALEGRE);
    expect(needsCityList(address("Pouso Alegre"))).toBe(true);
    expect(needsCityList(address("Londrina - PR", LONDRINA))).toBe(false);
    expect(needsCityList(address(""))).toBe(false);
    expect(needsCityList(null)).toBe(false);
  });
});

describe("as cidades liberadas", () => {
  it("a regra vale a partir da primeira cidade liberada, mesmo pausada depois", () => {
    expect(citiesRuleOn(null)).toBe(false);
    expect(citiesRuleOn([])).toBe(false);
    expect(citiesRuleOn(rows([LONDRINA, "liberada"]))).toBe(true);
    expect(citiesRuleOn(rows([LONDRINA, "pausada"]))).toBe(true);
    const some = rows([LONDRINA, "liberada"], [MARINGA, "pausada"]);
    expect(cityStateOf(some, LONDRINA)).toBe("liberada");
    expect(cityStateOf(some, MARINGA)).toBe("pausada");
    expect(cityStateOf(some, POUSO_ALEGRE)).toBe("nao-liberada");
    expect(cityStateOf(some, null)).toBe("nao-liberada");
  });

  it("o aviso do Painel da loja só aparece com a regra ligada e a cidade fora", () => {
    const some = rows([LONDRINA, "liberada"], [MARINGA, "pausada"]);
    const londrina = address("Londrina - PR", LONDRINA);
    expect(storeCityNotice(null, londrina, null)).toBeNull();
    expect(storeCityNotice([], address("Maringá - PR", MARINGA), null)).toBeNull();
    expect(storeCityNotice(some, londrina, null)).toBeNull();
    expect(storeCityNotice(some, address("Maringá - PR", MARINGA), null)).toBe(
      "O Zupz está pausado na sua cidade. Os clientes não veem a loja por enquanto.",
    );
    expect(storeCityNotice(some, address("Cambé - PR", CAMBE), null)).toBe(
      "A sua cidade ainda não foi liberada no Zupz. Os clientes vão ver a loja quando a cidade for liberada.",
    );
    // Escrita à mão: espera a lista; sem cidade da lista, pede para escolher.
    expect(storeCityNotice(some, address("Pouso Alegre"), null)).toBeNull();
    expect(storeCityNotice(some, address("Pouso Alegre"), list)).toMatch(/ainda não foi liberada/);
    expect(storeCityNotice(some, address("Londrina PR"), list)).toBeNull();
    expect(storeCityNotice(some, address("Bom Jesus"), list)).toBe(
      "Escolha a cidade da loja na lista, em Endereço e contato, para os clientes verem a loja.",
    );
    expect(storeCityNotice(some, null, list)).toBeNull();
  });

  it("a marca da cidade da loja no Painel da Zupt", () => {
    const some = rows([LONDRINA, "liberada"], [MARINGA, "pausada"]);
    expect(storeCityTag(null, address("Cambé - PR", CAMBE), list)).toBeNull();
    expect(storeCityTag(some, address("Londrina - PR", LONDRINA), list)).toBeNull();
    expect(storeCityTag(some, address("Maringá - PR", MARINGA), list)).toBe("Cidade pausada");
    expect(storeCityTag(some, address("Cambé - PR", CAMBE), list)).toBe("Cidade não liberada");
    expect(storeCityTag(some, address("Bom Jesus"), list)).toBe("Cidade fora da lista");
    expect(storeCityTag(some, address("Bom Jesus"), null)).toBeNull();
    expect(storeCityTag(some, null, list)).toBeNull();
  });

  it("a tela Cidades conta as lojas e os pedidos de aviso de cada cidade", () => {
    const base = sampleCatalog.stores[0]!;
    const store = (slug: string, status: Store["status"], where: StoreAddress | null): Store => ({
      ...base,
      slug,
      status,
      address: where,
    });
    const stores = [
      store("a", "aprovada", address("Londrina - PR", LONDRINA)),
      store("b", "aguardando", address("Londrina PR")),
      store("c", "suspensa", address("Londrina - PR", LONDRINA)),
      store("d", "aprovada", address("Pouso Alegre")),
      store("e", "aguardando", address("Bom Jesus")),
      store("f", "nao-aprovada", address("Cambé - PR", CAMBE)),
      store("g", "aprovada", null),
    ];
    const requests = new Map([
      [POUSO_ALEGRE, 3],
      [CAMBE, 2],
      [LONDRINA, 1],
      [9999999, 4],
    ]);
    const some = rows([MARINGA, "pausada"], [LONDRINA, "liberada"]);
    const { cities, others, outside } = citySummaries(some, stores, requests, list);
    expect(
      cities.map((one) => [
        cityLabel(one.city),
        one.status,
        one.approved,
        one.waiting,
        one.requests,
      ]),
    ).toEqual([
      ["Londrina - PR", "liberada", 1, 1, 1],
      ["Maringá - PR", "pausada", 0, 0, 0],
    ]);
    expect(
      others.map((one) => [cityLabel(one.city), one.approved, one.waiting, one.requests]),
    ).toEqual([
      ["Pouso Alegre - MG", 1, 0, 3],
      ["Cambé - PR", 0, 0, 2],
    ]);
    expect(outside.map((one) => one.slug)).toEqual(["e"]);
    expect(citySummaryLine(cities[0]!)).toBe("1 loja · 1 esperando aprovação · 1 pediu aviso");
    expect(citySummaryLine(cities[1]!)).toBe("0 lojas");
    expect(citySummaryLine(others[0]!)).toBe("1 loja · 3 pediram aviso");
    expect(citySummaryLine({ ...others[1]!, approved: 2, waiting: 2 })).toBe(
      "2 lojas · 2 esperando aprovação · 2 pediram aviso",
    );
  });
});
