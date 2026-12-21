// Etapa 49 (plano do banco, seção 13): the example accounts of the banco de TESTE come from the
// same sample data the app uses. `bun scripts/dados-de-teste.ts` writes them to
// supabase/dados-de-teste.sql, and a test checks that file is up to date.
import { OWNER_EMAIL } from "./admin";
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

/** The SQL that keeps the example accounts in the banco de teste (no password in it). */
export function seedSql(): string {
  const data = JSON.stringify({ accounts: exampleAccounts() }, null, 2).replaceAll("'", "''");
  return [
    "-- Gerado por `bun scripts/dados-de-teste.ts` a partir de src/lib/sample-data.ts. Não editar à mão.",
    "-- As contas de exemplo do banco de TESTE (Etapa 49). A função reload_test_data() as recria.",
    "insert into public.test_examples (key, data)",
    `values ('contas', '${data}'::jsonb)`,
    "on conflict (key) do update set data = excluded.data;",
    "",
  ].join("\n");
}
