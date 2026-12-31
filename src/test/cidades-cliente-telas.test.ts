// Etapa 112 (docs/plano-cidades.md): as telas do app do cliente por cidade, a sacola, o endereço,
// o "Parabéns!" da loja, a função do pedido e a mudança no banco de teste.
import { describe, expect, it } from "vitest";

import appSource from "@/components/AppProvider.tsx?raw";
import cityPieces from "@/components/ClientCity.tsx?raw";
import pickerSource from "@/components/CityPicker.tsx?raw";
import storeApprovedSource from "@/components/StoreApproved.tsx?raw";
import storeRowSource from "@/components/StoreRow.tsx?raw";
import cityStoresSource from "@/components/useCityStores.ts?raw";
import { addressCityError, cityLabel } from "@/lib/cidades";
import { celebrationText } from "@/lib/loja-aprovada";
import { bagCityText, placeProblemText } from "@/lib/order-check";
import noticesScreen from "@/routes/avisos.tsx?raw";
import searchScreen from "@/routes/buscar.tsx?raw";
import addressScreen from "@/routes/enderecos.$id.tsx?raw";
import favoritesScreen from "@/routes/favoritos.tsx?raw";
import homeScreen from "@/routes/index.tsx?raw";
import storeScreen from "@/routes/loja.$slug.tsx?raw";
import itemScreen from "@/routes/loja.$slug_.$itemId.tsx?raw";
import aboutScreen from "@/routes/loja.$slug_.sobre.tsx?raw";
import summaryScreen from "@/routes/pedido.$numero_.resumo.tsx?raw";
import ordersScreen from "@/routes/pedidos.tsx?raw";
import bagScreen from "@/routes/sacola.tsx?raw";
import orderFunction from "../../supabase/functions/pedido/index.ts?raw";
import migration from "../../supabase/migrations/20261231210000_cidades_pedido.sql?raw";
import dbTest from "../../supabase/tests/cidades.sql?raw";

const LONDRINA = { code: 4113700, name: "Londrina", uf: "PR" };

describe("Etapa 112: os textos", () => {
  it("a sacola: a loja de cidade não liberada, a entrega em outra cidade e o endereço antigo", () => {
    expect(bagCityText({ kind: "loja" })).toBe(placeProblemText["loja-nao-aprovada"]);
    expect(bagCityText({ kind: "outra-cidade", city: LONDRINA })).toBe(
      "Esta loja não entrega em Londrina - PR.",
    );
    expect(bagCityText({ kind: "sem-cidade" })).toBe(
      "Escolha a cidade do endereço para fazer o pedido.",
    );
  });

  it("o endereço de entrega: a cidade escolhida na lista", () => {
    expect(addressCityError(cityLabel(LONDRINA), LONDRINA.code)).toBeNull();
    expect(addressCityError("Londrina", undefined)).toBe("Escolha a cidade.");
    expect(addressCityError("  ", LONDRINA.code)).toBe("Escolha a cidade.");
  });

  it("o Parabéns da loja segue o aviso da cidade; sem aviso, o texto de antes", () => {
    const notice =
      "A sua cidade ainda não foi liberada no Zupz. Os clientes vão ver a loja quando a cidade for liberada.";
    expect(celebrationText(3)).toBe(
      "Os clientes já podem ver a sua loja e fazer pedidos. Boas vendas!",
    );
    expect(celebrationText(0)).toBe(
      "Agora é só cadastrar os itens com foto e preço. Com o primeiro item, a loja aparece para os clientes.",
    );
    expect(celebrationText(3, null)).toBe(celebrationText(3));
    expect(celebrationText(3, notice)).toBe(notice);
    expect(celebrationText(0, notice)).toBe(
      `Agora é só cadastrar os itens com foto e preço. ${notice}`,
    );
  });

  it("a cidade não liberada, a pausada, a escolha da cidade e o Me avise quando chegar", () => {
    for (const text of [
      "O Zupz ainda não chegou na sua cidade",
      "Me avise quando chegar",
      "Pronto! Vamos avisar quando o Zupz chegar em {name}.",
      "Não deu para pedir o aviso. Confira a internet e tente de novo.",
      "O Zupz está pausado na sua cidade por enquanto.",
      "Em qual cidade você está?",
      "Escolher a cidade",
      "Escolha a cidade do endereço",
    ])
      expect(cityPieces).toContain(text);
  });
});

describe("Etapa 112: as telas do cliente", () => {
  it("Início: só as lojas da cidade, a cidade no alto e o aviso no lugar das lojas", () => {
    expect(homeScreen).toContain("cityStores.shows(store)");
    expect(homeScreen).toContain("cityStores.repeats(order.storeSlug)");
    expect(homeScreen).toContain("<HeaderCity>");
    expect(homeScreen).toMatch(/cityBlocks \? \(\s*<CityBlock \/>/);
    expect(homeScreen).toContain("searching && !cityBlocks");
    // Abrir o Início lê as cidades de novo (uma cidade liberada ou pausada aparece logo).
    expect(homeScreen).toContain("useEffect(() => refreshCities(), [refreshCities]);");
  });

  it("Buscar e Favoritos: só as lojas da cidade, com o mesmo aviso", () => {
    expect(searchScreen).toContain("shows: cityStores.shows");
    expect(searchScreen).toContain("{browsing && cityBlocks && <CityBlock />}");
    expect(favoritesScreen).toContain("cityStores.shows(store)");
    expect(favoritesScreen).toContain("<CityBlock />");
  });

  it("Repetir: só para as lojas da cidade; o pedido continua na lista", () => {
    expect(ordersScreen).toContain("cityStores.repeats(order.storeSlug) && (");
    expect(summaryScreen).toContain("cityStores.repeats(order.storeSlug) && (");
  });

  it("a página da loja, o item e o Sobre abrem enquanto a cidade da loja está liberada (D5)", () => {
    for (const [name, source] of [
      ["loja", storeScreen],
      ["item", itemScreen],
      ["sobre", aboutScreen],
    ] as const) {
      expect(source, name).toContain("useStoreCityOpen(store)");
      expect(source, name).toContain("cityOpen === false");
    }
    // A prévia do lojista abre de qualquer jeito, como antes.
    expect(storeScreen).toContain("(!preview && cityOpen !== true)");
    expect(aboutScreen).toContain("(!preview && cityOpen !== true)");
  });

  it("a taxa por bairro só dentro da cidade da loja, em todo lugar", () => {
    expect(storeScreen).toContain("useFeeDistrict(store)");
    expect(aboutScreen).toContain("useFeeDistrict(store)");
    expect(storeRowSource).toContain("useFeeDistrict(store)");
    expect(cityStoresSource).toContain("feeDistrict(store, address, cities.rows, cities.list)");
    expect(appSource).toContain("feeDistrict(bagStore, address, cities.rows, cities.list)");
    expect(bagScreen).toContain("feeDistrict(store, address, cities.rows, cities.list)");
  });

  it("a sacola: o aviso da cidade, o botão apagado e a escolha da cidade do endereço (D6)", () => {
    expect(bagScreen).toContain("bagCityProblem({");
    expect(bagScreen).toContain("cityProblem !== null");
    expect(bagScreen).toContain("<AddressCityDialog open={pickingCity}");
    expect(bagScreen).toContain("data-outra-cidade");
    expect(bagScreen).toContain("data-cidade-do-endereco");
    // O app confere antes de mandar, com as cidades; o servidor confere de novo.
    expect(appSource).toMatch(
      /placeCheck\(input, catalog, customer, clockNow\(\), \{\s*rows: cities\.rows \?\? \[\],\s*list: cities\.list,\s*\}\)/,
    );
  });

  it("o endereço: a cidade escolhida na lista, com o endereço antigo já escolhido quando bate", () => {
    expect(addressScreen).toContain("<CityField");
    expect(addressScreen).toContain("addressCityError(clean.city, cityCode)");
    expect(addressScreen).toContain("cityFromText(list, oldCity)");
  });

  it("a janela da cidade mostra primeiro as cidades liberadas", () => {
    expect(pickerSource).toContain("first?: readonly City[]");
    expect(cityPieces).toContain("first={liberated}");
  });

  it("o aviso da cidade no sininho abre o Início", () => {
    expect(noticesScreen).toContain('notice.opens === "inicio"');
    expect(appSource).toContain("notices: allNotices");
  });

  it("o Parabéns da loja espera as cidades, para o texto sair certo", () => {
    expect(storeApprovedSource).toContain("useStoreCityNoticeState(store.address)");
    expect(storeApprovedSource).toContain("if (!city.known) return null;");
    expect(storeApprovedSource).toContain("celebrationText(itemCount, city.notice)");
  });
});

describe("Etapa 112: o servidor e o banco de teste", () => {
  it("a função do pedido lê as cidades e confere com a mesma regra do app", () => {
    expect(orderFunction).toContain('server.from("cities").select("code, name, uf, status")');
    expect(orderFunction).toContain("{ rows: cityRows, list: cityList }");
    // O banco sem as cidades (o de verdade, até a Etapa 113): a regra fica desligada, como hoje.
    expect(orderFunction).toContain("cities.error && !missingTable(cities.error)");
  });

  it("a mudança no banco só deixa a função do pedido ler as cidades", () => {
    const sql = migration
      .split("\n")
      .filter((line) => !line.trimStart().startsWith("--") && line.trim() !== "")
      .join("\n");
    expect(sql).toBe("grant select on table public.cities to service_role;");
    expect(dbTest).toContain("servidor:");
    expect(dbTest).toContain("set local role service_role;");
  });
});
