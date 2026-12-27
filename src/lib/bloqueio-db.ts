// Polimento 64: the blocks of the store in the banco (table public.customer_blocks).
import type { BlockReason } from "./bloqueio";
import { supabaseFor } from "./supabase";

export type CustomerBlock = {
  id: number;
  phone: string;
  customerName: string;
  reason: BlockReason;
  note: string;
  blockedAt: string;
};

/** Blocks the customer of the order, at its store. False when the banco says no. */
export async function blockCustomerDb(orderNumber: string, reason: BlockReason, note: string) {
  const { error } = await supabaseFor("loja").rpc("block_customer", {
    p_number: Number(orderNumber),
    p_reason: reason,
    p_note: note.trim(),
  });
  return !error;
}

/** Unblocks; the line stays in the banco with the day it was unblocked. */
export async function unblockCustomerDb(id: number) {
  const { data, error } = await supabaseFor("loja").rpc("unblock_customer", { p_id: id });
  return !error && data === true;
}

/** The customers blocked now at the store, newest first; null when the banco does not answer. */
export async function storeBlocksDb(slug: string): Promise<CustomerBlock[] | null> {
  const { data, error } = await supabaseFor("loja")
    .from("customer_blocks")
    .select("id, phone, customer_name, reason, note, blocked_at")
    .eq("store_slug", slug)
    .is("unblocked_at", null)
    .order("blocked_at", { ascending: false });
  if (error || !data) return null;
  return data.map((row) => ({
    id: row.id as number,
    phone: row.phone as string,
    customerName: row.customer_name as string,
    reason: row.reason as BlockReason,
    note: row.note as string,
    blockedAt: row.blocked_at as string,
  }));
}

/** For the bag: whether the store refuses orders from this account (false when unsure). */
export async function storeRefusesMeDb(slug: string) {
  const { data, error } = await supabaseFor("cliente").rpc("am_i_blocked", { p_slug: slug });
  return !error && data === true;
}
