// Escreve supabase/dados-de-teste.sql com as contas de exemplo do banco de teste (Etapa 49).
import { writeFileSync } from "node:fs";

import { seedSql } from "../src/lib/test-seed";

writeFileSync(new URL("../supabase/dados-de-teste.sql", import.meta.url), seedSql());
console.log("supabase/dados-de-teste.sql atualizado.");
