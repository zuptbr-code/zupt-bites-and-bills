// Etapa 111 (docs/plano-cidades.md): as cidades no banco de teste, a tela Cidades do Painel da
// Zupt, a cidade nas lojas e o aviso do Painel da loja. O app do cliente ainda não muda.
import { describe, expect, it } from "vitest";

import adminSource from "@/components/Admin.tsx?raw";
import panelSource from "@/components/Panel.tsx?raw";
import useCitiesSource from "@/components/useCities.ts?raw";
import { sampleCatalog } from "@/lib/catalog";
import { catalogRows, catalogOfRows, storeRow, storeOfRow } from "@/lib/catalog-db";
import { cityRowsOf, missingTable } from "@/lib/cidades-db";
import { sketchOf } from "@/lib/esboco";
import citiesScreen from "@/routes/admin.cidades.tsx?raw";
import storesScreen from "@/routes/admin.lojas.tsx?raw";
import storeScreen from "@/routes/admin.lojas_.$loja.tsx?raw";
import migration from "../../supabase/migrations/20261231200000_cidades.sql?raw";
import dbTest from "../../supabase/tests/cidades.sql?raw";

const clientScreens = import.meta.glob(
  [
    "../routes/index.tsx",
    "../routes/buscar.tsx",
    "../routes/loja.$slug.tsx",
    "../routes/sacola.tsx",
    "../routes/pedidos.tsx",
    "../routes/pedido.$numero.tsx",
    "../routes/perfil.tsx",
    "../routes/enderecos.*.tsx",
  ],
  { query: "?raw", import: "default", eager: true },
) as Record<string, string>;

describe("Etapa 111: as cidades no banco", () => {
  it("lê as linhas de public.cities e deixa de fora as erradas", () => {
    expect(
      cityRowsOf([
        { code: 4113700, name: "Londrina", uf: "PR", status: "liberada" },
        { code: 3152501, name: "Pouso Alegre", uf: "MG", status: "pausada" },
        { code: 12, name: "Curta", uf: "PR", status: "liberada" },
        { code: 4115200, name: "Maringá", uf: "PR", status: "fechada" },
        { code: 4103701, name: 7, uf: "PR", status: "liberada" },
        null,
      ]),
    ).toEqual([
      { code: 4113700, name: "Londrina", uf: "PR", status: "liberada" },
      { code: 3152501, name: "Pouso Alegre", uf: "MG", status: "pausada" },
    ]);
    expect(cityRowsOf(null)).toEqual([]);
  });

  it("um banco sem a tabela das cidades (o de verdade, até a Etapa 113) não é erro", () => {
    expect(missingTable({ code: "PGRST205", message: "not in the schema cache" })).toBe(true);
    expect(missingTable({ code: "42P01" })).toBe(true);
    expect(missingTable({ code: "42501" })).toBe(false);
    expect(missingTable(null)).toBe(false);
  });

  it("a cidade escolhida vai e volta do banco no endereço da loja, sem coluna nova", () => {
    const store = sampleCatalog.stores[0]!;
    const withCity = {
      ...store,
      address: { ...store.address!, city: "Londrina - PR", cityCode: 4113700 },
    };
    const row = storeRow(withCity, 0);
    expect(row.address).toMatchObject({ city: "Londrina - PR", cityCode: 4113700 });
    expect(storeOfRow(row).address).toMatchObject({ city: "Londrina - PR", cityCode: 4113700 });
    const back = catalogOfRows(
      catalogRows({ ...sampleCatalog, stores: [withCity] }),
      sampleCatalog,
    );
    expect(back.stores[0]?.address?.cityCode).toBe(4113700);
  });

  it("a migração só acrescenta, e cada um só faz o que pode", () => {
    expect(migration).not.toMatch(/\bdrop\s+(table|column|function|policy)\b/i);
    expect(migration).not.toMatch(/\bdelete\s+from\b/i);
    expect(migration).not.toMatch(/\balter\s+table\s+public\.(stores|customer|courier)/i);
    expect(migration).toContain("alter table public.cities enable row level security;");
    expect(migration).toContain("alter table public.city_requests enable row level security;");
    expect(migration).toContain("grant select on table public.cities to anon, authenticated;");
    expect(migration).toContain("grant insert, update on table public.cities to authenticated;");
    expect(migration).not.toMatch(/grant [^;]*delete[^;]* on table public\.cities/i);
    expect(migration).not.toMatch(/grant [^;]* on table public\.city_requests/i);
    // Quem pede o aviso não deixa nome, celular nem e-mail: só o aparelho e a cidade.
    expect(migration).not.toMatch(/city_requests[^;]*(user_id|phone|email|name)/i);
    expect(migration).toMatch(/city_request_counts[\s\S]*private\.is_dono\(\)/);
  });

  it("o teste do banco desfaz tudo no fim e confere cada um", () => {
    expect(dbTest.trimEnd().endsWith("select json_agg(r order by n) as resultado from r;")).toBe(
      true,
    );
    expect(dbTest).not.toMatch(/^\s*commit\s*;/im);
    for (const who of ["dono:", "cliente:", "loja:", "sem conta:"]) expect(dbTest).toContain(who);
  });
});

describe("Etapa 111: as telas", () => {
  it("Cidades aparece no menu do Painel da Zupt só num banco que tem as cidades", () => {
    expect(adminSource).toContain('{ id: "cidades", to: "/admin/cidades", name: "Cidades"');
    expect(adminSource).toMatch(/tab\.id !== "cidades" \|\| Array\.isArray\(cities\)/);
    // Enquanto o banco responde, o esboço da tela já tem o título.
    expect(sketchOf("/admin/cidades")).toEqual({ kind: "zupt", title: "Cidades" });
  });

  it("a tela Cidades libera qualquer cidade do Brasil, pausa e libera de novo, sem apagar", () => {
    expect(citiesScreen).toContain("<CityDialog");
    expect(citiesScreen).toContain('title="Liberar cidade"');
    for (const text of ["Pausar", "Liberar de novo", "Nada é apagado", "Ainda não liberadas"])
      expect(citiesScreen).toContain(text);
    expect(citiesScreen).toContain("As cidades ainda não estão neste banco.");
    expect(citiesScreen).not.toMatch(/\.delete\(/);
  });

  it("Lojas e Loja mostram a cidade, com a marca quando a regra das cidades vale", () => {
    expect(storesScreen).toContain('name: "Cidade"');
    expect(storesScreen).toContain("<CityTagChip");
    expect(storeScreen).toContain("<CityTagChip");
  });

  it("o Painel da loja avisa da cidade não liberada ou pausada, nas 4 abas", () => {
    expect(panelSource).toContain("useStoreCityNotice(store.address)");
    expect(useCitiesSource).toContain('useCityRows("loja")');
  });

  it("o app do cliente ainda não muda (a escolha da cidade é a Etapa 112)", () => {
    const files = Object.entries(clientScreens);
    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const [file, source] of files) {
      expect(source, file).not.toMatch(/cidades|useCity|CityPicker/);
    }
  });
});
