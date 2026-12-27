// Etapa 49 (plano do banco, seção 13): the example accounts of the banco de TESTE come from the
// same sample data the app uses. `bun scripts/dados-de-teste.ts` writes them to
// supabase/dados-de-teste.sql, and a test checks that file is up to date.
import { OWNER_EMAIL } from "./admin";
import { sampleCatalog } from "./catalog";
import { catalogRows, type CatalogRows } from "./catalog-db";
import {
  customer,
  sampleAddresses,
  sampleCourierAccount,
  storeAccount,
  type Address,
} from "./sample-data";

/** The test password of the example accounts (decisão G). Only in the banco de teste. */
export const TEST_PASSWORD = "123456";

export type ExampleAccount = {
  email: string;
  name: string;
  phone: string;
  roles: ("cliente" | "loja" | "entregador" | "dono")[];
  addresses: Address[];
  courier: { available: boolean; screenOn: boolean } | null;
};

export function exampleAccounts(): ExampleAccount[] {
  return [
    {
      ...customer,
      roles: ["cliente"],
      addresses: sampleAddresses,
      courier: null,
    },
    { ...storeAccount, roles: ["loja"], addresses: [], courier: null },
    {
      name: sampleCourierAccount.name,
      phone: sampleCourierAccount.phone,
      email: sampleCourierAccount.email,
      roles: ["entregador"],
      addresses: [],
      courier: {
        available: sampleCourierAccount.available,
        screenOn: sampleCourierAccount.screenOn,
      },
    },
    {
      name: "Dono da Zupt",
      phone: "",
      email: OWNER_EMAIL,
      roles: ["dono"],
      addresses: [],
      courier: null,
    },
  ];
}

/** Etapa 50: the example stores and items, as rows of the banco (the printer stays out). */
export function exampleCatalog(): CatalogRows {
  // Polimento 75: the examples have no ingredients for the kitchen.
  const { kitchen: _kitchen, ...rows } = catalogRows(sampleCatalog);
  return rows;
}

function exampleInsert(key: string, value: unknown) {
  const data = JSON.stringify(value, null, 2).replaceAll("'", "''");
  return [
    "insert into public.test_examples (key, data)",
    `values ('${key}', '${data}'::jsonb)`,
    "on conflict (key) do update set data = excluded.data;",
  ];
}

/**
 * The SQL that keeps the examples in the banco de teste (no password in it): the accounts
 * (Etapa 49) and the stores with their items (Etapa 50).
 */
export function seedSql(): string {
  return [
    "-- Gerado por `bun scripts/dados-de-teste.ts` a partir de src/lib/sample-data.ts. Não editar à mão.",
    "-- Os exemplos do banco de TESTE. A função reload_test_data() os recria.",
    "-- As contas de exemplo (Etapa 49).",
    ...exampleInsert("contas", { accounts: exampleAccounts() }),
    "-- As lojas e os itens de exemplo (Etapa 50).",
    ...exampleInsert("catalogo", exampleCatalog()),
    "",
  ].join("\n");
}
