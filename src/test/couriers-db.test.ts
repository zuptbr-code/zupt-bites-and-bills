import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sampleCatalog } from "@/lib/catalog";
import {
  courierChanges,
  courierRows,
  couriersOfRows,
  exampleCouriersPayload,
  noCourierChanges,
} from "@/lib/couriers-db";
import { sampleCourier, sampleCourierAccount, sampleCourierState } from "@/lib/sample-data";

const today = new Date(2026, 11, 21, 12);

describe("Etapa 52: os entregadores no banco", () => {
  it("cada loja guarda a sua lista pelo celular, só com os números", () => {
    const rows = courierRows(sampleCourierState, sampleCatalog);
    const cantina = rows.storeCouriers.filter((row) => row.store_slug === "cantina-da-nona");
    expect(cantina.map((row) => row.name)).toEqual(["Júlia", "Rafael"]);
    expect(cantina[1]).toMatchObject({ phone_digits: "35998123401", position: 1 });
    expect(rows.links).toContainEqual({
      store_slug: "brasa-do-bairro",
      phone_digits: "35998123401",
      phone: sampleCourier.phone,
      state: "vinculado",
    });
  });

  it("só o que mudou vai para o banco", () => {
    const before = courierRows(sampleCourierState, sampleCatalog);
    expect(noCourierChanges(courierChanges(before, before))).toBe(true);
    const after = courierRows(
      {
        ...sampleCourierState,
        links: sampleCourierState.links.filter((link) => link.slug !== "brasa-do-bairro"),
        requests: [{ slug: "mercado-sol", phone: "(35) 91234-5678" }],
      },
      sampleCatalog,
    );
    const changes = courierChanges(before, after);
    expect(changes.deletes.links.map((row) => row.store_slug)).toEqual(["brasa-do-bairro"]);
    expect(changes.upserts.requests).toEqual([
      { store_slug: "mercado-sol", phone_digits: "35912345678", phone: "(35) 91234-5678" },
    ]);
    expect(changes.upserts.links).toEqual([]);
    expect(changes.upserts.storeCouriers).toEqual([]);
  });

  it("volta do banco com a conta deste aparelho e o Disponível dos outros", () => {
    const rows = courierRows(sampleCourierState, sampleCatalog);
    const local = { ...sampleCourierState, session: sampleCourierAccount.email };
    const back = couriersOfRows(
      {
        ...rows,
        profiles: [
          { name: "Rafael", phone: sampleCourier.phone, available: false, screen_on: false },
          { name: "Júlia", phone: "(35) 99734-2210", available: true, screen_on: false },
        ],
      },
      local,
      sampleCatalog,
    );
    expect(back.lists["cantina-da-nona"]).toEqual(sampleCatalog.couriers["cantina-da-nona"]);
    expect(back.couriers.links).toEqual(sampleCourierState.links);
    // The account in use stays as this device has it; the other comes from the banco.
    expect(back.couriers.accounts[0]).toBe(sampleCourierAccount);
    expect(back.couriers.accounts[1]).toMatchObject({ name: "Júlia", available: true });
  });

  it("os dados de teste levam as listas, os vínculos e os pagamentos de hoje", () => {
    const payload = exampleCouriersPayload(today);
    // Etapa C1: one courier more in the farmácia and one in the pet shop.
    expect(payload.storeCouriers).toHaveLength(7);
    expect(payload.links).toHaveLength(2);
    expect(payload.payments.length).toBeGreaterThan(0);
    expect(payload.payments.every((row) => /^\d{11}$/.test(row.phone_digits))).toBe(true);
  });

  it("o banco garante um entregador só e confere o código de entrega", () => {
    const sql = readFileSync("supabase/migrations/20261222010000_entregadores.sql", "utf8");
    expect(sql).toContain("for update");
    expect(sql).toContain("return 'mudou'");
    expect(sql).toContain("return 'codigo'");
    expect(sql).toContain("create table public.courier_payments");
    expect(sql).toContain("undone_at");
  });
});
