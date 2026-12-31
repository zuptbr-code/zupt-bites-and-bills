// Etapa 113 (docs/plano-cidades.md, seção 4): o app do entregador e o Painel da Zupt por cidade.
// As regras de src/lib/cidades.ts, o nome da planilha, a contagem de clientes por cidade (sem
// endereço nenhum sair do banco), as telas e a mudança no banco de teste.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.hoisted(() => ({
  areas: [] as string[],
  calls: [] as { name: string; args: unknown }[],
  answers: {} as Record<string, { data: unknown; error: unknown }>,
}));
vi.mock("@/lib/supabase", async (original) => {
  const real = await original<typeof import("@/lib/supabase")>();
  return {
    ...real,
    supabaseFor: (area: string) => {
      rpc.areas.push(area);
      return {
        rpc: async (name: string, args?: unknown) => {
          rpc.calls.push({ name, args });
          return rpc.answers[name] ?? { data: null, error: { message: "sem resposta" } };
        },
      };
    },
  };
});

import { CitySelect } from "@/components/Admin";
import adminSource from "@/components/Admin.tsx?raw";
import { ChooseCourierCity } from "@/components/CourierCity";
import pickerSource from "@/components/CityPicker.tsx?raw";
import courierCitySource from "@/components/CourierCity.tsx?raw";
import citiesHooks from "@/components/useCities.ts?raw";
import listText from "@/data/cidades.txt?raw";
import { BANCO_DE_TESTE, BANCO_DE_VERDADE } from "@/lib/bancos";
import { sampleCatalog } from "@/lib/catalog";
import { courierCityKey } from "@/lib/cidade-aviso";
import {
  addressTextCities,
  cityLabel,
  citySlug,
  citySummaries,
  citySummaryLine,
  courierStores,
  ordersOfStores,
  readCityList,
  storeCities,
  storesInCity,
  type CityRow,
} from "@/lib/cidades";
import { loadCityCustomersDb } from "@/lib/cidades-db";
import { csvName } from "@/lib/finance";
import type { Store, StoreAddress } from "@/lib/sample-data";
import citiesScreen from "@/routes/admin.cidades.tsx?raw";
import financeScreen from "@/routes/admin.financeiro.tsx?raw";
import storesScreen from "@/routes/admin.lojas.tsx?raw";
import ordersScreen from "@/routes/admin.pedidos.tsx?raw";
import accountScreen from "@/routes/entregador.conta.tsx?raw";
import findScreen from "@/routes/entregador.lojas_.procurar.tsx?raw";
import privacyScreen from "@/routes/privacidade.tsx?raw";
import migration from "../../supabase/migrations/20261231220000_clientes_por_cidade.sql?raw";
import dbTest from "../../supabase/tests/cidades.sql?raw";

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
const base = sampleCatalog.stores[0]!;
const store = (slug: string, address: StoreAddress | null): Store => ({ ...base, slug, address });

// Londrina saved from the list (Etapa 111), Pouso Alegre and Bom Jesus written by hand before it.
const stores = [
  store("londrina-1", place("Londrina - PR", LONDRINA.code)),
  store("pouso-1", place("Pouso Alegre")),
  store("cambe-1", place("Cambé - PR", CAMBE.code)),
  store("londrina-2", place("Londrina - PR", LONDRINA.code)),
  store("bom-jesus", place("Bom Jesus")),
  store("sem-endereco", null),
];
const slugs = (some: readonly Store[] | undefined) => some?.map((one) => one.slug);

describe("Etapa 113: as lojas de uma cidade", () => {
  it("sem cidade escolhida, todas as lojas", () => {
    expect(slugs(storesInCity(stores, null, [], null))).toEqual(slugs(stores));
  });

  it("a cidade escolhida: pelo número guardado com o endereço, pelo banco ou pela lista", () => {
    expect(slugs(storesInCity(stores, LONDRINA.code, [], list))).toEqual([
      "londrina-1",
      "londrina-2",
    ]);
    expect(slugs(storesInCity(stores, POUSO.code, [], list))).toEqual(["pouso-1"]);
    expect(slugs(storesInCity(stores, MARINGA.code, [], list))).toEqual([]);
  });

  it("a loja escrita à mão espera a lista; sem internet, ela fica de fora", () => {
    expect(storesInCity(stores, LONDRINA.code, [], null)).toBeUndefined();
    expect(slugs(storesInCity(stores, LONDRINA.code, [], null, true))).toEqual([
      "londrina-1",
      "londrina-2",
    ]);
    expect(slugs(storesInCity(stores, POUSO.code, [], null, true))).toEqual([]);
    // With the city in the banco under the same name, the list is not needed.
    const twoStores = [stores[0]!, store("pouso-2", place("Pouso Alegre - MG"))];
    expect(slugs(storesInCity(twoStores, POUSO.code, [row(POUSO)], null))).toEqual(["pouso-2"]);
  });

  it("a escolha Cidade tem só as cidades com loja, em ordem de nome, uma vez cada", () => {
    expect(storeCities(stores, [], list).map(cityLabel)).toEqual([
      "Cambé - PR",
      "Londrina - PR",
      "Pouso Alegre - MG",
    ]);
    // Without the list, the cities saved with the address (and the ones of the banco) are known.
    expect(storeCities(stores, [], null).map(cityLabel)).toEqual(["Cambé - PR", "Londrina - PR"]);
    expect(storeCities(stores, [row(POUSO, "pausada")], null).map(cityLabel)).toEqual([
      "Cambé - PR",
      "Londrina - PR",
    ]);
    expect(storeCities([], [], list)).toEqual([]);
  });

  it("os pedidos das lojas da cidade", () => {
    const orders = [
      { number: "1", storeSlug: "londrina-1" },
      { number: "2", storeSlug: "pouso-1" },
      { number: "3", storeSlug: "londrina-2" },
    ];
    const londrina = storesInCity(stores, LONDRINA.code, [], list)!;
    expect(ordersOfStores(orders, londrina).map((one) => one.number)).toEqual(["1", "3"]);
    expect(ordersOfStores(orders, [])).toEqual([]);
  });
});

describe("Etapa 113: o nome da planilha", () => {
  const now = new Date(2026, 11, 19, 10, 0);
  it("com a cidade escolhida, o nome dela vai no arquivo", () => {
    expect(csvName("pedidos", now, LONDRINA)).toBe("zupz-pedidos-londrina-pr-2026-12-19.csv");
    expect(csvName("pedidos", now, CAMBE)).toBe("zupz-pedidos-cambe-pr-2026-12-19.csv");
    expect(csvName("pedidos", now, POUSO)).toBe("zupz-pedidos-pouso-alegre-mg-2026-12-19.csv");
  });

  it("sem cidade, o nome de sempre", () => {
    expect(csvName("pedidos", now)).toBe("zupz-pedidos-2026-12-19.csv");
    expect(csvName("pedidos", now, null)).toBe("zupz-pedidos-2026-12-19.csv");
  });

  it("acentos, apóstrofos e espaços viram letras simples e traços", () => {
    expect(citySlug({ name: "Santa Bárbara d'Oeste", uf: "SP" })).toBe("santa-barbara-d-oeste-sp");
    expect(citySlug({ name: "São João", uf: "PR" })).toBe("sao-joao-pr");
  });
});

describe("Etapa 113: Procurar loja do entregador", () => {
  const liberated = [row(LONDRINA), row(POUSO, "pausada")];

  it("sem a regra das cidades, todas as lojas, como antes", () => {
    expect(slugs(courierStores(stores, null, [], null))).toEqual(slugs(stores));
    expect(slugs(courierStores(stores, LONDRINA, [], null))).toEqual(slugs(stores));
  });

  it("com a regra e sem cidade escolhida, nenhuma loja (a tela pergunta a cidade antes)", () => {
    expect(courierStores(stores, null, liberated, list)).toEqual([]);
  });

  it("com a cidade escolhida, só as lojas dela, liberada ou não", () => {
    expect(slugs(courierStores(stores, LONDRINA, liberated, list))).toEqual([
      "londrina-1",
      "londrina-2",
    ]);
    expect(slugs(courierStores(stores, POUSO, liberated, list))).toEqual(["pouso-1"]);
    expect(slugs(courierStores(stores, CAMBE, liberated, list))).toEqual(["cambe-1"]);
    expect(slugs(courierStores(stores, MARINGA, liberated, list))).toEqual([]);
  });

  it("a loja escrita à mão espera a lista", () => {
    expect(courierStores(stores, POUSO, liberated, null)).toBeUndefined();
    expect(slugs(courierStores(stores, POUSO, liberated, null, true))).toEqual([]);
  });

  it("a cidade fica só no celular, uma chave por banco", () => {
    expect(courierCityKey(BANCO_DE_TESTE)).toBe("zupt:cidade-entregador");
    expect(courierCityKey(BANCO_DE_VERDADE!)).toBe("zupt:verdade:cidade-entregador");
    expect(citiesHooks).toMatch(
      /const courierCity = deviceValue<City \| null>\(courierCityKey, readChosenCity, null\);/,
    );
    expect(courierCitySource).not.toMatch(/supabase|Db\b|Db\(/);
  });
});

describe("Etapa 113: os clientes de cada cidade na tela Cidades", () => {
  it("cada nome escrito nos endereços vira a cidade da lista; nome sem cidade certa fica de fora", () => {
    expect(
      addressTextCities(
        ["Pouso Alegre", "Londrina - PR", "Bom Jesus", "Lugar Que Não Existe", ""],
        [],
        list,
      ),
    ).toEqual({ texts: ["Pouso Alegre", "Londrina - PR"], codes: [POUSO.code, LONDRINA.code] });
  });

  it("só as cidades que já estão na tela ganham a contagem (os clientes não criam cidade)", () => {
    const customers = new Map([
      [LONDRINA.code, 3],
      [POUSO.code, 1],
      [MARINGA.code, 9],
    ]);
    const some = [row(LONDRINA), row(POUSO, "pausada")];
    const { cities, others } = citySummaries(some, stores, new Map(), list, customers);
    expect(cities.map((one) => [cityLabel(one.city), one.customers])).toEqual([
      ["Londrina - PR", 3],
      ["Pouso Alegre - MG", 1],
    ]);
    expect(others.map((one) => [cityLabel(one.city), one.customers])).toEqual([["Cambé - PR", 0]]);
    expect(citySummaryLine(cities[0]!)).toBe("2 lojas · 3 clientes");
    expect(citySummaryLine(cities[1]!)).toBe("1 loja · 1 cliente");
    expect(citySummaryLine(others[0]!)).toBe("1 loja");
  });

  it("sem a contagem (banco sem a função), a linha fica como antes", () => {
    const { cities } = citySummaries([row(LONDRINA)], stores, new Map([[LONDRINA.code, 2]]), list);
    expect(cities[0]!.customers).toBe(0);
    expect(citySummaryLine(cities[0]!)).toBe("2 lojas · 2 pediram aviso");
  });
});

describe("Etapa 113: a contagem no banco", () => {
  beforeEach(() => {
    rpc.areas = [];
    rpc.calls = [];
    rpc.answers = {};
  });

  it("o banco dá os nomes, o app acha as cidades e o banco conta os clientes", async () => {
    rpc.answers["city_address_texts"] = {
      data: [{ city: "Pouso Alegre" }, { city: "Londrina - PR" }, { city: "Bom Jesus" }, {}],
      error: null,
    };
    rpc.answers["city_customer_counts"] = {
      data: [
        { city_code: POUSO.code, customers: 2 },
        { city_code: LONDRINA.code, customers: 1 },
        { city_code: "x", customers: 5 },
        { city_code: CAMBE.code, customers: "3" },
      ],
      error: null,
    };
    const counts = await loadCityCustomersDb([], list);
    expect(counts && [...counts]).toEqual([
      [POUSO.code, 2],
      [LONDRINA.code, 1],
    ]);
    expect(new Set(rpc.areas)).toEqual(new Set(["dono"]));
    expect(rpc.calls).toEqual([
      { name: "city_address_texts", args: undefined },
      {
        name: "city_customer_counts",
        args: { p_texts: ["Pouso Alegre", "Londrina - PR"], p_codes: [POUSO.code, LONDRINA.code] },
      },
    ]);
  });

  it("sem nenhum nome conhecido, não pergunta a contagem", async () => {
    rpc.answers["city_address_texts"] = { data: [{ city: "Bom Jesus" }], error: null };
    const counts = await loadCityCustomersDb([], list);
    expect(counts && [...counts]).toEqual([]);
    expect(rpc.calls.map((one) => one.name)).toEqual(["city_address_texts"]);
  });

  it("banco sem a função (o de verdade até a Etapa 113) ou erro: nada muda na tela", async () => {
    rpc.answers["city_address_texts"] = { data: null, error: { code: "PGRST202" } };
    expect(await loadCityCustomersDb([], list)).toBeNull();
    rpc.answers["city_address_texts"] = { data: [{ city: "Pouso Alegre" }], error: null };
    rpc.answers["city_customer_counts"] = { data: null, error: { message: "não permitido" } };
    expect(await loadCityCustomersDb([], list)).toBeNull();
  });
});

describe("Etapa 113: as telas", () => {
  it("Procurar loja pergunta a cidade, mostra as lojas dela e deixa trocar", () => {
    const html = renderToStaticMarkup(createElement(ChooseCourierCity, { onChoose: () => {} }));
    expect(html).toContain("Em qual cidade você entrega?");
    expect(html).toContain("Mostramos as lojas da sua cidade.");
    expect(html).toContain("Escolher a cidade");
    expect(findScreen).toContain("courierStores(shown, city, cities.rows, cities.list");
    expect(findScreen).toContain("<ChooseCourierCity onChoose={() => setPicking(true)} />");
    expect(findScreen).toContain("Lojas de <span");
    expect(findScreen).toContain('aria-label="Trocar a cidade"');
    expect(findScreen).toContain("`Ainda não há lojas em ${cityLabel(city)}.`");
    expect(findScreen).toContain('"Nenhuma loja com esse nome."');
    expect(courierCitySource).toContain('title="Em qual cidade você entrega?"');
    // The question wraps on a small phone (320) instead of being cut.
    expect(pickerSource).toContain('className="min-w-0 flex-1 text-2xl font-bold break-words"');
  });

  it("a Conta do entregador tem a cidade onde ele entrega, só com a regra das cidades", () => {
    expect(accountScreen).toContain('title="Onde você entrega"');
    expect(accountScreen).toContain('text={city ? cityLabel(city) : "Escolha a cidade"}');
    expect(accountScreen.match(/\{cities\.on && \(/g)).toHaveLength(2);
  });

  it("a Política continua a mesma: a cidade do entregador não vai para o banco", () => {
    expect(privacyScreen).not.toMatch(/cidade onde (você|ele) entrega/i);
    expect(courierCitySource).not.toContain("supabaseFor");
    expect(citiesHooks).toContain("It stays on his phone, not in the");
  });

  it("a escolha Cidade do Painel: Todas as cidades ou uma cidade com loja", () => {
    const html = renderToStaticMarkup(
      createElement(CitySelect, {
        cities: [CAMBE, LONDRINA],
        value: LONDRINA.code,
        onPick: () => {},
      }),
    );
    expect(html).toContain(">Cidade</label>");
    expect(html).toContain('<option value="">Todas as cidades</option>');
    expect(html).toContain(`<option value="${CAMBE.code}">Cambé - PR</option>`);
    expect(html).toContain(`<option value="${LONDRINA.code}" selected="">Londrina - PR</option>`);
    expect(adminSource).toContain("Carregando as cidades…");
  });

  it("Lojas, Pedidos e Financeiro separam por cidade, só com a regra das cidades", () => {
    for (const screen of [storesScreen, ordersScreen, financeScreen]) {
      expect(screen).toContain("cidade: z.number().int().positive().optional().catch(undefined)");
      expect(screen).toContain("useAdminCity(catalog.stores");
      expect(screen).toContain("{city.on && (");
      expect(screen).toContain("<CityLoading />");
    }
    expect(storesScreen).toContain("searchStores(city.stores ?? [], text)");
    expect(ordersScreen).toContain("ordersOfStores(orders, city.stores)");
    expect(ordersScreen).toContain("stores={city.city ? (city.stores ?? []) : catalog.stores}");
    expect(ordersScreen).toContain('onPick={(cidade) => go({ ...choice, cidade, loja: "" })}');
    expect(ordersScreen).toContain('csvName("pedidos", clockNow(), city.city)');
    expect(financeScreen).toContain("ordersBetween(cityOrders, range)");
    expect(financeScreen).toContain("salesSeries(cityOrders, range)");
    expect(financeScreen).toContain('csvName("pedidos", now, city.city)');
  });

  it("a tela Cidades mostra quantos clientes há em cada cidade", () => {
    expect(citiesScreen).toContain("loadCityCustomersDb(answer, list)");
    expect(citiesScreen).toMatch(/requests,\s+list,\s+customers,\s+\)/);
  });
});

describe("Etapa 113: o banco de teste", () => {
  it("só acrescenta duas funções, e só o dono usa", () => {
    expect(migration).not.toMatch(
      /create table|alter table|drop |insert into|update public|delete from/i,
    );
    for (const name of ["city_address_texts", "city_customer_counts"]) {
      expect(migration).toContain(`create or replace function private.${name}(`);
      expect(migration).toContain(`create or replace function public.${name}(`);
    }
    expect(migration.match(/if not private\.is_dono\(\) then\s+raise exception/g)).toHaveLength(2);
    expect(migration.match(/security definer\s+set search_path = ''/g)).toHaveLength(2);
    expect(migration.match(/security invoker\s+set search_path = ''/g)).toHaveLength(2);
    expect(migration).toContain(
      "revoke all on function private.city_customer_counts(text[], integer[]) from public, anon, authenticated;",
    );
    // The count gives numbers by city only: no address, name or client leaves the banco.
    expect(migration).toContain("returns table (city_code integer, customers integer)");
    expect(migration).toContain("count(distinct a.user_id)::integer");
  });

  it("o teste do banco confere quem pode contar e que o dono não lê endereço nenhum", () => {
    expect(dbTest).toContain("Etapa 113");
    expect(dbTest).toContain("dono: não lê os endereços dos clientes direto");
    expect(dbTest).toMatch(/city_customer_counts\(array\['Cambé - PR'\], array\[4103701\]\)/);
  });
});
