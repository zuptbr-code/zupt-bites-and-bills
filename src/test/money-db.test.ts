import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { defaultGeneral } from "@/lib/billing";
import {
  commissionRow,
  commissionsOfRows,
  exampleMoneyPayload,
  settingsOfRow,
  settingsRow,
} from "@/lib/money-db";
import { sampleOwnerSettings } from "@/lib/sample-data";

const today = new Date(2026, 11, 21, 12);

describe("Etapa 53: o dinheiro da Zupt no banco", () => {
  it("as configurações do dono e a regra geral vão e voltam iguais", () => {
    const row = settingsRow(sampleOwnerSettings, defaultGeneral);
    expect(row).toMatchObject({ pix_key: "financeiro@zupt.exemplo", due_day: 10 });
    expect(settingsOfRow(row)).toEqual({
      ownerSettings: sampleOwnerSettings,
      billing: defaultGeneral,
    });
  });

  it("cada fechamento é a loja e o mês", () => {
    const row = commissionRow("mercado-sol:2026-11", { informed: "2026-12-01" });
    expect(row).toEqual({
      store_slug: "mercado-sol",
      month: "2026-11",
      informed: "2026-12-01",
      received: null,
    });
    const received = { way: "pix" as const, day: "2026-11-08", due: "2026-11-10" };
    expect(
      commissionsOfRows([
        row,
        { store_slug: "cantina-da-nona", month: "2026-10", informed: null, received },
        // Desfazer recebimento sem aviso: nothing left of that closing.
        { store_slug: "brasa-do-bairro", month: "2026-10", informed: null, received: null },
      ]),
    ).toEqual({
      "mercado-sol:2026-11": { informed: "2026-12-01" },
      "cantina-da-nona:2026-10": { received },
    });
  });

  it("os dados de teste levam as configurações, os fechamentos e os lançamentos de hoje", () => {
    const payload = exampleMoneyPayload(today);
    expect(payload.settings.pix_key).toBe(sampleOwnerSettings.pixKey);
    expect(payload.commissions.some((row) => row.informed === "2026-12-01")).toBe(true);
    expect(payload.commissions.some((row) => row.received?.way === "pix")).toBe(true);
    expect(payload.entries).toHaveLength(9);
  });

  it("a loja e o dono veem os fechamentos; só o dono faz lançamentos", () => {
    const sql = readFileSync("supabase/migrations/20261222020000_dinheiro.sql", "utf8");
    expect(sql).toContain("create table public.owner_settings");
    expect(sql).toContain("create table public.commission_records");
    expect(sql).toContain("create table public.ledger_entries");
    expect(sql).toContain("public.owns_store(store_slug) or public.is_dono()");
    expect(sql).toContain("perform public.seed_test_money(p_money)");
  });
});
