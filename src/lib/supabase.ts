import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { bancoUrl, currentBanco, sessionKeyOf } from "./bancos";

/**
 * Ligação do app com o banco do Zupt (Etapa 48).
 *
 * - Etapa F1 da finalização: os dois bancos (de teste e de verdade) ficam em `src/lib/bancos.ts`
 *   e são escolhidos pelo endereço aberto. Até o banco de verdade ficar pronto, todos usam o de
 *   teste ("zupt-teste", da organização "zupt", em São Paulo).
 * - O endereço e a chave pública (publishable) não são segredo: podem ficar no app.
 * - A chave secreta NUNCA entra no app nem no GitHub (plano do banco, seção 2).
 * - O Lovable não liga nem muda este banco (decisão do dono, 21/12/2026).
 */

/** As quatro áreas guardam cada uma a sua entrada (regra F14). */
export type SupabaseArea = "cliente" | "loja" | "entregador" | "dono";

const clients = new Map<SupabaseArea, SupabaseClient>();

/** Um cliente do banco por área, cada um com a sua própria sessão guardada. */
export function supabaseFor(area: SupabaseArea): SupabaseClient {
  const existing = clients.get(area);
  if (existing) return existing;
  const banco = currentBanco();
  const client = createClient(bancoUrl(banco), banco.publishableKey, {
    auth: {
      storageKey: sessionKeyOf(banco, area),
      persistSession: true,
      autoRefreshToken: true,
      // Só a tela "Esqueci a senha" lê o link do e-mail (recoveryClient).
      detectSessionInUrl: false,
    },
  });
  clients.set(area, client);
  return client;
}

/**
 * "Esqueci a senha" (Etapa 49): o link do e-mail abre a tela com uma entrada só para trocar a
 * senha. Ela não fica guardada e não mexe na entrada de nenhuma área.
 */
export function recoveryClient(): SupabaseClient {
  const banco = currentBanco();
  return createClient(bancoUrl(banco), banco.publishableKey, {
    auth: {
      storageKey: sessionKeyOf(banco, "senha"),
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: true,
    },
  });
}
