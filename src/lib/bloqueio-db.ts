// Polimento 64: the blocks of the store in the banco (table public.customer_blocks); from
// Polimento 65, also the blocks of the Zupt at every store (table public.zupt_blocks).
import type { BlockReason, BlockScope } from "./bloqueio";
import { supabaseFor } from "./supabase";

export type CustomerBlock = {
  id: number;
  phone: string;
  customerName: string;
  reason: BlockReason;
  note: string;
  blockedAt: string;
};

type BlockRow = {
  id: number;
  phone: string;
  customer_name: string;
  reason: string;
  note: string;
  blocked_at: string;
};

function blockOf(row: BlockRow): CustomerBlock {
  return {
    id: row.id,
    phone: row.phone,
    customerName: row.customer_name,
    reason: row.reason as BlockReason,
    note: row.note,
    blockedAt: row.blocked_at,
  };
}

/**
 * Blocks the customer of the order: at its store ("loja") or, by the Zupt, at every store
 * ("zupt", Polimento 65). "sem-celular": the customer has no confirmed phone to block.
 */
export async function blockCustomerDb(
  orderNumber: string,
  reason: BlockReason,
  note: string,
  scope: BlockScope = "loja",
): Promise<"ok" | "sem-celular" | "erro"> {
  const area = scope === "zupt" ? "dono" : "loja";
  const name = scope === "zupt" ? "zupt_block_customer" : "block_customer";
  const { error } = await supabaseFor(area).rpc(name, {
    p_number: Number(orderNumber),
    p_reason: reason,
    p_note: note.trim(),
  });
  if (!error) return "ok";
  // A customer with no confirmed phone (only the examples of the test banco) cannot be blocked.
  return /sem celular confirmado/.test(error.message) ? "sem-celular" : "erro";
}

/** Unblocks; the line stays in the banco with the day it was unblocked. */
export async function unblockCustomerDb(id: number, scope: BlockScope = "loja") {
  const area = scope === "zupt" ? "dono" : "loja";
  const name = scope === "zupt" ? "zupt_unblock_customer" : "unblock_customer";
  const { data, error } = await supabaseFor(area).rpc(name, { p_id: id });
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
  return (data as BlockRow[]).map(blockOf);
}

/** Polimento 65: the customers the Zupt blocked now, at every store, newest first. */
export async function zuptBlocksDb(): Promise<CustomerBlock[] | null> {
  const { data, error } = await supabaseFor("dono")
    .from("zupt_blocks")
    .select("id, phone, customer_name, reason, note, blocked_at")
    .is("unblocked_at", null)
    .order("blocked_at", { ascending: false });
  if (error || !data) return null;
  return (data as BlockRow[]).map(blockOf);
}

/**
 * For the bag: who does not let this account order at the store, without the reason: "zupt"
 * (every store, Polimento 65), "loja" (only this one, Polimento 64) or null (also when unsure).
 */
export async function storeRefusesMeDb(slug: string): Promise<BlockScope | null> {
  const { data, error } = await supabaseFor("cliente").rpc("my_block", { p_slug: slug });
  return !error && (data === "loja" || data === "zupt") ? data : null;
}
