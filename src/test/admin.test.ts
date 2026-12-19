import { describe, expect, it } from "vitest";

import {
  OWNER_EMAIL,
  REASON_LENGTH,
  canMoveStatus,
  checkReason,
  isOwner,
  itemCount,
  moveStoreStatus,
  ownerSummary,
  storeFilters,
  storesIn,
  takesOwnerEmail,
} from "@/lib/admin";
import {
  createStore,
  getStore,
  sampleCatalog,
  saveItem,
  setStoreOpen,
  type PlaceForm,
  type StoreForm,
} from "@/lib/catalog";
import { salesOf } from "@/lib/sales";
import { sampleOrders, type StoreStatus } from "@/lib/sample-data";

const statuses: StoreStatus[] = ["aguardando", "aprovada", "nao-aprovada", "suspensa"];

const pizzaria: StoreForm = {
  name: "Pizzaria do Zé",
  kind: "Pizza",
  category: "comida",
  minutes: "45",
  delivery: "500",
  minimum: "",
};
const lugar: PlaceForm = {
  street: "Rua Nova",
  number: "12",
  complement: "",
  district: "Centro",
  city: "Pouso Alegre",
  phone: "35999990000",
};

describe("situação da loja (fonte da verdade, seção 8)", () => {
  it("permite só as mudanças da tabela", () => {
    const allowed = statuses.flatMap((from) =>
      statuses.flatMap((to) =>
        (["dono", "loja"] as const)
          .filter((by) => canMoveStatus(from, to, by))
          .map((by) => `${from}>${to}:${by}`),
      ),
    );
    expect(allowed).toEqual([
      "aguardando>aprovada:dono",
      "aguardando>nao-aprovada:dono",
      "aprovada>suspensa:dono",
      "nao-aprovada>aguardando:loja",
      "suspensa>aprovada:dono",
    ]);
  });

  it("o motivo é obrigatório e tem até 200 letras", () => {
    expect(checkReason("  ")).toBe("Escreva o motivo.");
    expect(checkReason("a".repeat(REASON_LENGTH + 1))).toBe("O motivo pode ter até 200 letras.");
    expect(checkReason("a".repeat(REASON_LENGTH))).toBeNull();
    expect(moveStoreStatus(sampleCatalog, "brasa-do-bairro", "suspensa", "dono", "")).toBeNull();
  });

  it("loja nova espera; o dono aprova; ela abre quando quiser", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar)!;
    expect(getStore(made.slug, made.catalog)?.status).toBe("aguardando");
    expect(moveStoreStatus(made.catalog, made.slug, "aprovada", "loja")).toBeNull();
    const approved = moveStoreStatus(made.catalog, made.slug, "aprovada", "dono")!;
    expect(getStore(made.slug, approved)).toMatchObject({ status: "aprovada", open: false });
    expect(getStore(made.slug, setStoreOpen(approved, made.slug, true))?.open).toBe(true);
  });

  it("não aprovar guarda o motivo; a loja pede nova análise", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar)!;
    const refused = moveStoreStatus(
      made.catalog,
      made.slug,
      "nao-aprovada",
      "dono",
      "  Falta o endereço. ",
    )!;
    expect(getStore(made.slug, refused)).toMatchObject({
      status: "nao-aprovada",
      statusReason: "Falta o endereço.",
    });
    const again = moveStoreStatus(refused, made.slug, "aguardando", "loja")!;
    expect(getStore(made.slug, again)).toMatchObject({ status: "aguardando", statusReason: "" });
  });

  it("suspender fecha na hora; reativar volta para Aprovada, ainda fechada", () => {
    expect(getStore("brasa-do-bairro", sampleCatalog)?.open).toBe(true);
    const suspended = moveStoreStatus(
      sampleCatalog,
      "brasa-do-bairro",
      "suspensa",
      "dono",
      "Atrasos.",
    )!;
    expect(getStore("brasa-do-bairro", suspended)).toMatchObject({
      status: "suspensa",
      statusReason: "Atrasos.",
      open: false,
    });
    const back = moveStoreStatus(suspended, "brasa-do-bairro", "aprovada", "dono")!;
    expect(getStore("brasa-do-bairro", back)).toMatchObject({
      status: "aprovada",
      statusReason: "",
      open: false,
    });
  });

  it("filtros contam as lojas de cada situação, começando em Todas", () => {
    expect(storeFilters[0].id).toBe("todas");
    const made = createStore(sampleCatalog, pizzaria, lugar)!;
    expect(storesIn(made.catalog, "todas")).toHaveLength(4);
    expect(storesIn(made.catalog, "aguardando").map((s) => s.slug)).toEqual([made.slug]);
    expect(storesIn(made.catalog, "aprovada")).toHaveLength(3);
    expect(storesIn(made.catalog, "suspensa")).toHaveLength(0);
  });
});

describe("dono da Zupt (fonte da verdade, seção 8)", () => {
  it("o dono é só quem entra com o e-mail do dono", () => {
    expect(OWNER_EMAIL).toBe("dono@exemplo.com");
    expect(isOwner(true, " Dono@Exemplo.com ")).toBe(true);
    expect(isOwner(false, OWNER_EMAIL)).toBe(false);
    expect(isOwner(true, "marina@exemplo.com")).toBe(false);
  });

  it("ninguém pega o e-mail do dono", () => {
    expect(takesOwnerEmail("dono@exemplo.com")).toBe(true);
    expect(takesOwnerEmail("dono@exemplo.com", "marina@exemplo.com")).toBe(true);
    expect(takesOwnerEmail("dono@exemplo.com", "dono@exemplo.com")).toBe(false);
    expect(takesOwnerEmail("marina@exemplo.com")).toBe(false);
  });

  it("os números do Início batem com Vendas, loja por loja", () => {
    const summary = ownerSummary(sampleCatalog, sampleOrders);
    const slugs = sampleCatalog.stores.map((s) => s.slug);
    const sum = (pick: (one: ReturnType<typeof salesOf>) => number) =>
      slugs.reduce((total, slug) => total + pick(salesOf(sampleOrders, slug)), 0);
    expect(summary.zuptCents).toBe(sum((one) => one.zuptCents));
    expect(summary.itemsCents).toBe(sum((one) => one.itemsCents));
    expect(summary.delivered).toBe(sum((one) => one.orders.length));
    const going = ["aguardando", "aceito", "preparando", "saiu", "chegou"];
    expect(summary.inProgress).toBe(sampleOrders.filter((o) => going.includes(o.status)).length);
    expect(summary.approved).toBe(3);
    expect(summary.waiting).toBe(0);
  });

  it("conta os itens da loja", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar)!;
    expect(itemCount(made.catalog, made.slug)).toBe(0);
    const saved = saveItem(made.catalog, made.slug, null, {
      name: "Pizza calabresa",
      description: "Molho, mussarela e calabresa",
      price: "4590",
      section: "Pizzas",
      photo: "",
      available: true,
    });
    expect(saved && itemCount(saved.catalog, made.slug)).toBe(1);
  });
});
