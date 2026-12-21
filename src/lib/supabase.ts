import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Ligação do app com o banco do Zupt (Etapa 48).
 *
 * - Projeto "zupt-teste", da organização "zupt", em São Paulo. É o banco de TESTE:
 *   até a segurança (Etapas 55 a 59), só o dono usa, com dados de teste.
 * - O endereço e a chave pública (publishable) não são segredo: podem ficar no app.
 * - A chave secreta NUNCA entra no app nem no GitHub (plano do banco, seção 2).
 * - O Lovable não liga nem muda este banco (decisão do dono, 21/12/2026).
 *
 * Etapa 49: as contas. Etapa 50: as lojas, os cardápios, as favoritas e as fotos das lojas.
 * O resto continua no aparelho até a sua etapa.
 */
export const SUPABASE_PROJECT = "ajgludnzgjplxvoaltom";
export const SUPABASE_URL = `https://${SUPABASE_PROJECT}.supabase.co`;
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_vlCSwQvqVNLyiHuzUeMwSw_X4Bje4Bj";

/** As quatro áreas guardam cada uma a sua entrada (regra F14). */
export type SupabaseArea = "cliente" | "loja" | "entregador" | "dono";

const clients = new Map<SupabaseArea, SupabaseClient>();

/** Um cliente do banco por área, cada um com a sua própria sessão guardada. */
export function supabaseFor(area: SupabaseArea): SupabaseClient {
  const existing = clients.get(area);
  if (existing) return existing;
  const client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      storageKey: `zupt:sessao:${area}`,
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
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      storageKey: "zupt:sessao:senha",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: true,
    },
  });
}
