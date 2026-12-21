import { afterEach, describe, expect, it } from "vitest";

import { moveStoreStatus } from "@/lib/admin";
import {
  OLD_RATE,
  billingOnMove,
  checkRuleForm,
  currentRule,
  defaultGeneral,
  firstChargeMonth,
  inTrial,
  monthlyFor,
  orderCommission,
  rateFor,
  rateFromText,
  rateText,
  readGeneral,
  readStoreBilling,
  ruleFormOf,
  ruleText,
  saveGeneral,
  saveStoreBilling,
  setCurrentGeneral,
  storeBillingFormOf,
  trialChoices,
  trialEnd,
  trialText,
  usesGeneral,
  type GeneralBilling,
  type RuleForm,
} from "@/lib/billing";
import { formatBRL, replaceCart } from "@/lib/cart";
import { getStore, sampleCatalog, setCurrentCatalog } from "@/lib/catalog";
import { closings, commissionEntries, receiveClosing } from "@/lib/finance";
import { newOrder, type Order } from "@/lib/orders";
import { sampleOwnerSettings, type Store } from "@/lib/sample-data";

// Etapa 42 (seção 16.16): porcentagem, mensalidade e teste grátis.
const brasa = getStore("brasa-do-bairro")!;
const at = (day: string) => new Date(`${day}T12:00`);
const form = (change: Partial<RuleForm> = {}): RuleForm => ({
  percentOn: true,
  percent: "8",
  monthlyOn: false,
  monthly: "",
  ...change,
});
// A store waiting for approval, made from the example (the new stores start like this).
const waiting: Store = { ...brasa, slug: "nova", name: "Nova", status: "aguardando" };
const withTrial = (months: 0 | 1 | 2 | 3): GeneralBilling => ({
  ...defaultGeneral,
  trialMonths: months,
});
const approve = (store: Store, day: string, general: GeneralBilling) => ({
  ...store,
  status: "aprovada" as const,
  billing: billingOnMove(store, "aprovada", at(day), general)!,
});

afterEach(() => {
  setCurrentGeneral(defaultGeneral);
  setCurrentCatalog(sampleCatalog);
});

describe("porcentagem por venda", () => {
  it("começa com os 8% de antes, e os pedidos antigos continuam com 8%", () => {
    expect(rateFor(brasa, defaultGeneral, at("2026-12-21"))).toBe(800);
    expect(orderCommission({ itemsCents: 10000 })).toBe(800);
    expect(orderCommission({ itemsCents: 10000, zuptRate: 850 })).toBe(850);
    expect(orderCommission({ itemsCents: 10000, zuptRate: 0 })).toBe(0);
    expect(OLD_RATE).toBe(800);
  });

  it("escreve e lê a porcentagem", () => {
    expect(rateText(800)).toBe("8%");
    expect(rateText(850)).toBe("8,5%");
    expect(rateText(1225)).toBe("12,25%");
    expect(rateFromText("8,5")).toBe(850);
    expect(rateFromText(" 10 % ")).toBe(1000);
    expect(rateFromText("8,555")).toBeNull();
    expect(rateFromText("abc")).toBeNull();
  });

  it("confere os campos", () => {
    expect(checkRuleForm(form())).toEqual({});
    expect(checkRuleForm(form({ percent: "" })).percent).toBe("Digite a porcentagem.");
    expect(checkRuleForm(form({ percent: "0" })).percent).toBe(
      "Digite uma porcentagem de 0,01% a 50%.",
    );
    expect(checkRuleForm(form({ percent: "51" })).percent).toBeDefined();
    expect(checkRuleForm(form({ percentOn: false, percent: "" }))).toEqual({});
    expect(checkRuleForm(form({ monthlyOn: true })).monthly).toBe("Digite o valor da mensalidade.");
  });

  it("mudar a porcentagem vale para os pedidos novos; o pedido guarda a dele", () => {
    const now = at("2026-12-21");
    const general = saveGeneral(defaultGeneral, form({ percent: "10" }), 0, now)!;
    expect(rateFor(brasa, general, now)).toBe(1000);
    setCurrentGeneral(defaultGeneral);
    const cart = replaceCart([{ itemId: "brasa-classico", qty: 1 }]);
    const input = {
      number: "2000",
      cart,
      notes: {},
      address: "Rua A, 1",
      payment: { method: "pix" as const, cashCents: null },
      now,
      code: "1234",
    };
    const before = newOrder(input)!;
    setCurrentGeneral(general);
    const after = newOrder({ ...input, number: "2001" })!;
    expect(before.zuptRate).toBe(800);
    expect(after.zuptRate).toBe(1000);
    expect(orderCommission(before)).toBe(Math.round(before.itemsCents * 0.08));
    expect(orderCommission(after)).toBe(Math.round(after.itemsCents * 0.1));
  });

  it("porcentagem desligada: o pedido não paga porcentagem", () => {
    const now = at("2026-12-21");
    const general = saveGeneral(defaultGeneral, form({ percentOn: false }), 0, now)!;
    expect(rateFor(brasa, general, now)).toBe(0);
  });
});

describe("mensalidade", () => {
  const now = at("2026-12-21");
  const general = saveGeneral(defaultGeneral, form({ monthlyOn: true, monthly: "9900" }), 0, now)!;

  it("vale a partir do mês seguinte", () => {
    expect(monthlyFor(brasa, general, "2026-12", now)).toBe(0);
    expect(monthlyFor(brasa, general, "2027-01", at("2027-01-05"))).toBe(9900);
    // Um mês que ainda não chegou não tem mensalidade.
    expect(monthlyFor(brasa, general, "2027-01", now)).toBe(0);
  });

  it("entra no fechamento do mês, mesmo sem pedidos, com o total", () => {
    const list = closings([], sampleCatalog, {}, sampleOwnerSettings, at("2027-02-15"), general);
    const jan = list.find((one) => one.key === "brasa-do-bairro:2027-01")!;
    expect(jan).toMatchObject({
      delivered: 0,
      commissionCents: 0,
      monthlyCents: 9900,
      totalCents: 9900,
      status: "vencida",
    });
    expect(list.some((one) => one.key === "brasa-do-bairro:2027-02")).toBe(true);
    // A loja que ainda não foi aprovada não paga.
    const stores = sampleCatalog.stores.filter((store) => store.status === "aprovada");
    expect(new Set(list.map((one) => one.storeSlug))).toEqual(
      new Set(stores.map((store) => store.slug)),
    );
  });

  it("recebida, entra nos Lançamentos com o total e o nome certo", () => {
    const date = at("2027-02-15");
    const list = closings([], sampleCatalog, {}, sampleOwnerSettings, date, general);
    const jan = list.find((one) => one.key === "brasa-do-bairro:2027-01")!;
    const records = receiveClosing({}, jan, "pix", date)!;
    const paid = closings([], sampleCatalog, records, sampleOwnerSettings, date, general);
    expect(commissionEntries(paid)).toEqual([
      expect.objectContaining({
        description: "Mensalidade de janeiro de 2027 — Brasa do Bairro",
        cents: 9900,
      }),
    ]);
  });

  it("mensalidade e comissão no mesmo fechamento", () => {
    const order = {
      storeSlug: "brasa-do-bairro",
      status: "entregue",
      day: "2027-01-10",
      itemsCents: 10000,
      zuptRate: 800,
    } as Order;
    const list = closings(
      [order],
      sampleCatalog,
      {},
      sampleOwnerSettings,
      at("2027-02-15"),
      general,
    );
    const jan = list.find((one) => one.key === "brasa-do-bairro:2027-01")!;
    expect(jan).toMatchObject({ commissionCents: 800, monthlyCents: 9900, totalCents: 10700 });
  });

  it("loja suspensa o mês inteiro não paga a mensalidade daquele mês", () => {
    const suspended = {
      ...brasa,
      status: "suspensa" as const,
      billing: billingOnMove(brasa, "suspensa", at("2027-01-20"), general)!,
    };
    expect(monthlyFor(suspended, general, "2027-01", at("2027-03-10"))).toBe(9900);
    expect(monthlyFor(suspended, general, "2027-02", at("2027-03-10"))).toBe(0);
    const back = {
      ...suspended,
      status: "aprovada" as const,
      billing: billingOnMove(suspended, "aprovada", at("2027-03-05"), general)!,
    };
    expect(monthlyFor(back, general, "2027-02", at("2027-03-10"))).toBe(0);
    expect(monthlyFor(back, general, "2027-03", at("2027-03-10"))).toBe(9900);
    // Reativar não dá teste grátis de novo.
    expect(back.billing?.approvedDay).toBeUndefined();
  });
});

describe("teste grátis", () => {
  it("conta do dia da aprovação", () => {
    expect(trialEnd("2026-12-21", 3)).toBe("2027-03-20");
    expect(trialEnd("2026-12-21", 1)).toBe("2027-01-20");
    expect(trialEnd("2026-12-21", 0)).toBe("2026-12-20");
  });

  it("a aprovação guarda o dia e o teste da regra geral", () => {
    const store = approve(waiting, "2026-12-21", withTrial(3));
    expect(store.billing).toMatchObject({ approvedDay: "2026-12-21", trialMonths: 3 });
    expect(inTrial(store, "2027-03-20")).toBe(true);
    expect(inTrial(store, "2027-03-21")).toBe(false);
    expect(trialText(store, defaultGeneral, at("2027-01-10"))).toBe("Teste grátis até 20/03/2027");
    expect(trialText(store, defaultGeneral, at("2027-03-21"))).toBeNull();
  });

  it("antes da aprovação, mostra o teste que a loja vai ganhar", () => {
    expect(trialText(waiting, withTrial(3), at("2026-12-21"))).toBe(
      "Teste grátis de 3 meses, a partir da aprovação",
    );
    expect(trialText(waiting, defaultGeneral, at("2026-12-21"))).toBeNull();
    // A store approved before Etapa 42 does not get the teste of the regra geral.
    expect(trialText(getStore("brasa-do-bairro")!, withTrial(3), at("2026-12-21"))).toBeNull();
  });

  it("no teste, nada de porcentagem nem de mensalidade; depois, o primeiro mês inteiro", () => {
    const general = saveGeneral(
      withTrial(3),
      form({ monthlyOn: true, monthly: "9900" }),
      3,
      at("2026-11-10"),
    )!;
    const store = approve(waiting, "2026-12-21", general);
    expect(rateFor(store, general, at("2027-03-20"))).toBe(0);
    expect(rateFor(store, general, at("2027-03-21"))).toBe(800);
    expect(firstChargeMonth(store)).toBe("2027-04");
    expect(monthlyFor(store, general, "2027-03", at("2027-05-01"))).toBe(0);
    expect(monthlyFor(store, general, "2027-04", at("2027-05-01"))).toBe(9900);
    // Sem teste, aprovada no dia 1: já paga o mês.
    const first = approve(waiting, "2027-01-01", defaultGeneral);
    expect(firstChargeMonth(first)).toBe("2027-01");
    // Sem teste, aprovada no meio do mês: começa no mês seguinte.
    expect(firstChargeMonth(approve(waiting, "2027-01-15", defaultGeneral))).toBe("2027-02");
  });

  it("o dono escolhe o teste antes da aprovação; depois, só um que ainda não acabou", () => {
    expect(trialChoices(waiting, at("2026-12-21"))).toEqual([0, 1, 2, 3]);
    const store = approve(waiting, "2026-12-21", withTrial(2));
    expect(trialChoices(store, at("2026-12-21"))).toEqual([0, 1, 2, 3]);
    expect(trialChoices(store, at("2027-01-25"))).toEqual([2, 3]);
    // A loja aprovada antes da Etapa 42 não tem teste grátis.
    expect(trialChoices(brasa, at("2026-12-21"))).toEqual([0]);
  });

  it("o Painel da Zupt aprova com o teste da regra geral", () => {
    setCurrentGeneral(withTrial(1));
    const catalog = { ...sampleCatalog, stores: [...sampleCatalog.stores, waiting] };
    const next = moveStoreStatus(catalog, "nova", "aprovada", "dono", "", at("2026-12-21"))!;
    expect(getStore("nova", next)?.billing).toMatchObject({
      approvedDay: "2026-12-21",
      trialMonths: 1,
      active: [{ from: "2026-12-21" }],
    });
  });
});

describe("regra própria da loja", () => {
  const now = at("2026-12-21");

  it("usa a regra geral até ganhar uma própria", () => {
    expect(usesGeneral(brasa)).toBe(true);
    const own = saveStoreBilling(
      brasa,
      defaultGeneral,
      { own: true, rule: form({ percent: "5", monthlyOn: true, monthly: "4990" }), trialMonths: 0 },
      now,
    )!;
    const store = { ...brasa, billing: own };
    expect(usesGeneral(store)).toBe(false);
    expect(rateFor(store, defaultGeneral, now)).toBe(500);
    expect(ruleText(currentRule(store, defaultGeneral), formatBRL)).toBe(
      "5% por venda + R$ 49,90 por mês",
    );
    expect(monthlyFor(store, defaultGeneral, "2026-12", now)).toBe(0);
    expect(monthlyFor(store, defaultGeneral, "2027-01", at("2027-01-02"))).toBe(4990);
    // As outras lojas continuam na regra geral.
    expect(rateFor(getStore("cantina-da-nona")!, defaultGeneral, now)).toBe(800);

    const back = saveStoreBilling(
      store,
      defaultGeneral,
      { ...storeBillingFormOf(store, defaultGeneral), own: false },
      at("2027-01-10"),
    )!;
    const general = { ...store, billing: back };
    expect(usesGeneral(general)).toBe(true);
    expect(rateFor(general, defaultGeneral, at("2027-01-10"))).toBe(800);
    // Janeiro continua com a mensalidade própria; a volta vale em fevereiro.
    expect(monthlyFor(general, defaultGeneral, "2027-01", at("2027-02-02"))).toBe(4990);
    expect(monthlyFor(general, defaultGeneral, "2027-02", at("2027-02-02"))).toBe(0);
  });

  it("não salva campo errado nem teste que já passou", () => {
    expect(
      saveStoreBilling(
        brasa,
        defaultGeneral,
        { own: true, rule: form({ percent: "" }), trialMonths: 0 },
        now,
      ),
    ).toBeNull();
    expect(
      saveStoreBilling(brasa, defaultGeneral, { own: false, rule: form(), trialMonths: 2 }, now),
    ).toBeNull();
  });

  it("sem regra própria, nada muda ao salvar", () => {
    const same = saveStoreBilling(
      brasa,
      defaultGeneral,
      storeBillingFormOf(brasa, defaultGeneral),
      now,
    )!;
    expect(same.changes).toEqual([]);
    expect(ruleFormOf(currentRule(brasa, defaultGeneral))).toEqual(form());
  });
});

describe("o que foi guardado", () => {
  it("lê a regra geral e a cobrança da loja, deixando de fora o que está estragado", () => {
    expect(readGeneral(defaultGeneral)).toEqual(defaultGeneral);
    expect(readGeneral({ changes: [{ from: "2027-01", rule: {} }] })).toBeNull();
    expect(readGeneral(null)).toBeNull();
    expect(
      readStoreBilling({
        approvedDay: "2026-12-21",
        trialMonths: 9,
        changes: [
          { from: "2027-01", rule: null },
          { from: "x", rule: null },
        ],
        active: [{ from: "2026-12-21" }, { from: 3 }],
      }),
    ).toEqual({
      approvedDay: "2026-12-21",
      changes: [{ from: "2027-01", rule: null }],
      active: [{ from: "2026-12-21" }],
    });
  });
});
