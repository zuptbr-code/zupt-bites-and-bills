import { describe, expect, it } from "vitest";

import { OWNER_EMAIL_TAKEN, STORE_EMAIL_TAKEN_SIGN_UP } from "@/lib/account";
import { OWNER_EMAIL } from "@/lib/admin";
import {
  couriersOf,
  getStore,
  sampleCatalog,
  saveStore,
  storeFormOf,
  type Catalog,
} from "@/lib/catalog";
import {
  CANCELLED_BY_STORE,
  DELIVERY_NOT_FOUND,
  INVITED_LABEL,
  COURIER_PHONE_TAKEN,
  NO_COURIER_ACCOUNT,
  TAKEN_BY_OTHER,
  WRONG_CODE,
  acceptInvite,
  arrive,
  customerView,
  deliver,
  availableCouriersOf,
  calledOrder,
  canPickUp,
  chargeText,
  earnCents,
  isAvailableNow,
  pickUp,
  readyMinutes,
  seesDelivery,
  setAvailable,
  setScreenOn,
  toPickUp,
  wasCalled,
  withMe,
  approveRequest,
  cancelRequest,
  cancelledForHim,
  goneText,
  catalogWithSampleCourier,
  courierAccountErrors,
  courierAccountOf,
  courierSignInError,
  courierStatus,
  deleteCourier,
  invitesOf,
  leaveStore,
  linkedStoresOf,
  linksAfterStoreSave,
  readCouriers,
  refuseInvite,
  refuseRequest,
  requestLabel,
  requestStore,
  requestsSentOf,
  samePhone,
  saveCourier,
  signInCourier,
  signOutCourier,
  signUpCourier,
  storeRequestsOf,
  cashFromCustomers,
  courierValueCents,
  dayName,
  earningsOf,
  hasSavedPayments,
  markPaid,
  paymentsOf,
  samplePaymentsFor,
  toPayOf,
  toReceiveByStore,
  undoPayment,
  unpaidCents,
  unpaidOf,
  type Couriers,
} from "@/lib/courier";
import { moveOrder, type Order } from "@/lib/orders";
import {
  sampleOrdersFor,
  COURIER_ACCOUNT_EMAIL,
  sampleCourier,
  sampleCourierState,
  sampleCourierStores,
} from "@/lib/sample-data";

const shows = () => true;
const signedIn: Couriers = signInCourier(sampleCourierState, COURIER_ACCOUNT_EMAIL);
const rafael = () => courierAccountOf(signedIn, signedIn.session)!;
const slugs = (stores: { slug: string }[]) => stores.map((store) => store.slug);
const ana = { name: "Ana", phone: "(35) 97777-0000", email: "ana@exemplo.com" };

describe("conta de entregador (seção 15.8)", () => {
  it("o app do entregador começa fora da conta, com o Rafael de exemplo", () => {
    expect(sampleCourierState.session).toBeNull();
    expect(sampleCourierState.accounts).toEqual([
      {
        name: "Rafael",
        phone: "(35) 99812-3401",
        email: COURIER_ACCOUNT_EMAIL,
        available: true,
        screenOn: false,
      },
    ]);
  });

  it("Entrar: só um e-mail com conta de entregador; o do dono não entra", () => {
    expect(courierSignInError(sampleCourierState, COURIER_ACCOUNT_EMAIL)).toBeNull();
    expect(courierSignInError(sampleCourierState, " Entregador@Exemplo.com ")).toBeNull();
    expect(courierSignInError(sampleCourierState, "marina@exemplo.com")).toBe(NO_COURIER_ACCOUNT);
    expect(courierSignInError(sampleCourierState, OWNER_EMAIL)).toBe(OWNER_EMAIL_TAKEN);
    expect(courierSignInError(sampleCourierState, "sem-arroba")).toMatch(/e-mail válido/);
    expect(signedIn.session).toBe(COURIER_ACCOUNT_EMAIL);
    expect(signInCourier(sampleCourierState, "outro@exemplo.com")).toBe(sampleCourierState);
  });

  it("Criar conta: um e-mail e um celular só têm uma conta; o e-mail do dono não entra", () => {
    expect(courierAccountErrors(ana, sampleCourierState)).toEqual({});
    expect(
      courierAccountErrors({ ...ana, email: COURIER_ACCOUNT_EMAIL }, sampleCourierState).email,
    ).toBe(STORE_EMAIL_TAKEN_SIGN_UP);
    expect(courierAccountErrors({ ...ana, phone: "35998123401" }, sampleCourierState).phone).toBe(
      COURIER_PHONE_TAKEN,
    );
    expect(courierAccountErrors({ ...ana, email: OWNER_EMAIL }, sampleCourierState).email).toBe(
      OWNER_EMAIL_TAKEN,
    );
    expect(courierAccountErrors({ ...ana, phone: "3599" }, sampleCourierState).phone).toMatch(
      /11 números/,
    );
    const created = signUpCourier(sampleCourierState, { ...ana, phone: "35977770000" })!;
    expect(created.session).toBe("ana@exemplo.com");
    expect(courierAccountOf(created, created.session)).toEqual({
      ...ana,
      available: true,
      screenOn: false,
    });
    expect(signUpCourier(sampleCourierState, { ...ana, email: COURIER_ACCOUNT_EMAIL })).toBeNull();
  });

  it("Sair sai só do app do entregador", () => {
    expect(signOutCourier(signedIn)).toEqual({ ...signedIn, session: null });
  });

  it("Conta: a própria conta não conta como repetida; Salvar mantém os vínculos", () => {
    expect(courierAccountErrors(rafael(), signedIn, rafael())).toEqual({});
    const saved = saveCourier(signedIn, sampleCatalog, {
      name: "Rafael Souza",
      phone: "35911112222",
      email: "rafa@exemplo.com",
    })!;
    const account = courierAccountOf(saved.couriers, saved.couriers.session)!;
    expect(account).toMatchObject({ name: "Rafael Souza", phone: "(35) 91111-2222" });
    expect(slugs(linkedStoresOf(saved.couriers, saved.catalog, account))).toEqual([
      "brasa-do-bairro",
      "cantina-da-nona",
    ]);
    expect(couriersOf("brasa-do-bairro", saved.catalog)).toEqual([
      { name: "Rafael Souza", phone: "(35) 91111-2222" },
    ]);
    // The invite of the Mercado Sol was for the old phone.
    expect(invitesOf(saved.couriers, saved.catalog, account)).toEqual([]);
    expect(saveCourier(signedIn, sampleCatalog, { ...ana, email: OWNER_EMAIL })).toBeNull();
  });

  it("Excluir minha conta tira a conta, os vínculos, os convites e os pedidos", () => {
    // Etapa 37: a store with his phone in the list is an invite, so the request goes to a
    // Brasa do Bairro without him in the list.
    const noList = {
      ...sampleCatalog,
      couriers: { ...sampleCatalog.couriers, "brasa-do-bairro": [] },
    };
    const asked = requestStore({ ...signedIn, links: [] }, noList, "brasa-do-bairro", shows)!;
    const deleted = deleteCourier(asked);
    expect(deleted).toEqual({
      accounts: [],
      session: null,
      links: [],
      requests: [],
      payments: [],
    });
    // The stores keep the name in their lists, now "Sem app".
    expect(couriersOf("brasa-do-bairro", sampleCatalog)).toEqual([sampleCourier]);
    expect(courierStatus(deleted, "brasa-do-bairro", sampleCourier.phone)).toBe("Sem app");
  });
});

describe("vínculo com as lojas (seção 15.8)", () => {
  it("o elo é o celular, só os números", () => {
    expect(samePhone("(35) 99812-3401", "35998123401")).toBe(true);
    expect(samePhone("", "")).toBe(false);
  });

  it("o Rafael começa nas duas lojas, com convite do Mercado Sol; Júlia e Carlos sem app", () => {
    expect(couriersOf("cantina-da-nona", sampleCatalog).map((c) => c.name)).toEqual([
      "Júlia",
      "Rafael",
    ]);
    expect(slugs(linkedStoresOf(signedIn, sampleCatalog, rafael()))).toEqual([
      "brasa-do-bairro",
      "cantina-da-nona",
    ]);
    expect(slugs(invitesOf(signedIn, sampleCatalog, rafael()))).toEqual(["mercado-sol"]);
    expect(courierStatus(signedIn, "brasa-do-bairro", sampleCourier.phone)).toBe("No app");
    expect(courierStatus(signedIn, "mercado-sol", sampleCourier.phone)).toBe("Convite enviado");
    expect(courierStatus(signedIn, "cantina-da-nona", "(35) 99734-2210")).toBe("Sem app");
    expect(courierStatus(signedIn, "mercado-sol", "(35) 99655-7788")).toBe("Sem app");
  });

  it("Aceitar o convite vincula; Recusar tira o convite e a loja vê Sem app", () => {
    const accepted = acceptInvite(signedIn, sampleCatalog, "mercado-sol")!;
    expect(courierStatus(accepted.couriers, "mercado-sol", sampleCourier.phone)).toBe("No app");
    expect(invitesOf(accepted.couriers, accepted.catalog, rafael())).toEqual([]);
    expect(slugs(linkedStoresOf(accepted.couriers, accepted.catalog, rafael()))).toContain(
      "mercado-sol",
    );
    const refused = refuseInvite(signedIn, sampleCatalog, "mercado-sol")!;
    expect(courierStatus(refused, "mercado-sol", sampleCourier.phone)).toBe("Sem app");
    expect(invitesOf(refused, sampleCatalog, rafael())).toEqual([]);
    // Only a real invite can be answered.
    expect(acceptInvite(signedIn, sampleCatalog, "brasa-do-bairro")).toBeNull();
    expect(refuseInvite(sampleCourierState, sampleCatalog, "mercado-sol")).toBeNull();
  });

  it("um convite aparece quando a conta é criada com o celular que a loja já tinha", () => {
    const created = signUpCourier(sampleCourierState, {
      name: "Júlia",
      phone: "35997342210",
      email: "julia@exemplo.com",
    })!;
    const julia = courierAccountOf(created, created.session)!;
    expect(slugs(invitesOf(created, sampleCatalog, julia))).toEqual(["cantina-da-nona"]);
    expect(courierStatus(created, "cantina-da-nona", "(35) 99734-2210")).toBe("Convite enviado");
  });

  it("Sair da loja desfaz o vínculo e tira o entregador da lista da loja", () => {
    const left = leaveStore(signedIn, sampleCatalog, "cantina-da-nona")!;
    expect(couriersOf("cantina-da-nona", left.catalog).map((c) => c.name)).toEqual(["Júlia"]);
    expect(slugs(linkedStoresOf(left.couriers, left.catalog, rafael()))).toEqual([
      "brasa-do-bairro",
    ]);
    expect(leaveStore(signedIn, sampleCatalog, "mercado-sol")).toBeNull();
  });

  it("Procurar loja: a loja que já convidou mostra o convite, não Pedir para entregar (Etapa 37)", () => {
    expect(INVITED_LABEL).toBe("Esta loja já te convidou");
    expect(requestLabel(signedIn, sampleCatalog, rafael(), "mercado-sol")).toBe(INVITED_LABEL);
    expect(requestStore(signedIn, sampleCatalog, "mercado-sol", shows)).toBeNull();
    // Accepted: he works there.
    const accepted = acceptInvite(signedIn, sampleCatalog, "mercado-sol")!;
    expect(requestLabel(accepted.couriers, accepted.catalog, rafael(), "mercado-sol")).toBe(
      "Você já trabalha aqui",
    );
    // Refused: Pedir para entregar comes back.
    const refused = refuseInvite(signedIn, sampleCatalog, "mercado-sol")!;
    expect(requestLabel(refused, sampleCatalog, rafael(), "mercado-sol")).toBeNull();
    expect(requestStore(refused, sampleCatalog, "mercado-sol", shows)).not.toBeNull();
  });

  it("Pedir para entregar, Cancelar pedido, Aprovar e Recusar", () => {
    const free = leaveStore(signedIn, sampleCatalog, "cantina-da-nona")!;
    expect(requestLabel(free.couriers, free.catalog, rafael(), "brasa-do-bairro")).toBe(
      "Você já trabalha aqui",
    );
    expect(requestStore(free.couriers, free.catalog, "brasa-do-bairro", shows)).toBeNull();
    expect(requestStore(free.couriers, free.catalog, "cantina-da-nona", () => false)).toBeNull();
    const asked = requestStore(free.couriers, free.catalog, "cantina-da-nona", shows)!;
    expect(requestLabel(asked, free.catalog, rafael(), "cantina-da-nona")).toBe("Pedido enviado");
    expect(requestStore(asked, free.catalog, "cantina-da-nona", shows)).toBeNull();
    expect(slugs(requestsSentOf(asked, free.catalog, rafael()))).toEqual(["cantina-da-nona"]);
    expect(storeRequestsOf(asked, "cantina-da-nona")).toEqual([sampleCourier]);

    expect(cancelRequest(asked, "cantina-da-nona")!.requests).toEqual([]);
    expect(cancelRequest(free.couriers, "cantina-da-nona")).toBeNull();

    const refused = refuseRequest(asked, "cantina-da-nona", sampleCourier.phone)!;
    expect(refused.requests).toEqual([]);
    // Refused: it can be sent again.
    expect(requestStore(refused, free.catalog, "cantina-da-nona", shows)).not.toBeNull();

    const approved = approveRequest(asked, free.catalog, "cantina-da-nona", "35998123401")!;
    expect(approved.couriers.requests).toEqual([]);
    expect(couriersOf("cantina-da-nona", approved.catalog)).toEqual([
      { name: "Júlia", phone: "(35) 99734-2210" },
      sampleCourier,
    ]);
    expect(courierStatus(approved.couriers, "cantina-da-nona", sampleCourier.phone)).toBe("No app");
    expect(
      approveRequest(free.couriers, free.catalog, "cantina-da-nona", "35998123401"),
    ).toBeNull();
  });

  it("Remover na loja desfaz o vínculo; adicionar de novo manda outro convite", () => {
    const list = couriersOf("cantina-da-nona", sampleCatalog).filter((c) => c.name !== "Rafael");
    const removed = linksAfterStoreSave(signedIn, "cantina-da-nona", list);
    expect(slugs(linkedStoresOf(removed, sampleCatalog, rafael()))).toEqual(["brasa-do-bairro"]);
    const store = getStore("cantina-da-nona", sampleCatalog)!;
    const saved = saveStore(sampleCatalog, "cantina-da-nona", storeFormOf(store), list)!;
    expect(invitesOf(removed, saved, rafael())).toEqual([
      expect.objectContaining({ slug: "mercado-sol" }),
    ]);
    const again = saveStore(saved, "cantina-da-nona", storeFormOf(store), [
      ...list,
      { name: "Rafa", phone: "35998123401" },
    ])!;
    expect(courierStatus(removed, "cantina-da-nona", "35998123401")).toBe("Convite enviado");
    expect(slugs(invitesOf(removed, again, rafael()))).toEqual(["cantina-da-nona", "mercado-sol"]);
  });
});

describe("guardado no aparelho", () => {
  it("lê o que foi guardado e deixa de fora o que está estragado", () => {
    const saved = JSON.parse(JSON.stringify(signedIn)) as unknown;
    expect(readCouriers(saved, sampleCatalog)).toEqual(signedIn);
    expect(readCouriers(undefined, sampleCatalog)).toBeNull();
    expect(
      readCouriers(
        {
          accounts: [
            sampleCourierState.accounts[0],
            { ...ana, phone: "(35) 99812-3401" },
            { name: "", phone: "35977770000", email: "x@exemplo.com" },
          ],
          session: "ninguem@exemplo.com",
          links: [{ slug: "loja-que-nao-existe", phone: "1", state: "vinculado" }],
          requests: [{ slug: "mercado-sol" }],
        },
        sampleCatalog,
      ),
    ).toEqual({ ...sampleCourierState, links: [], requests: [] });
  });

  it("quem usava o app antes da Etapa 26 ganha o Rafael nas listas das lojas de exemplo", () => {
    const before: Catalog = {
      ...sampleCatalog,
      couriers: {
        "brasa-do-bairro": [sampleCourier],
        "cantina-da-nona": [{ name: "Júlia", phone: "(35) 99734-2210" }],
        "mercado-sol": [],
      },
    };
    const after = catalogWithSampleCourier(before, sampleCourier, sampleCourierStores);
    expect(after.couriers).toEqual({
      "brasa-do-bairro": [sampleCourier],
      "cantina-da-nona": [{ name: "Júlia", phone: "(35) 99734-2210" }, sampleCourier],
      "mercado-sol": [sampleCourier],
    });
  });
});

describe("Entregas e Peguei o pedido (Etapa 27, seção 15.8)", () => {
  const now = new Date(2026, 11, 20, 20, 0);
  const order = (number: string, extra: Partial<Order> = {}): Order => ({
    number,
    storeSlug: "brasa-do-bairro",
    date: "Hoje",
    day: "2026-12-20",
    status: "pronto",
    times: { aguardando: "19:30", pronto: "19:50" },
    arrival: "20:10",
    lines: [],
    itemCount: 1,
    itemsCents: 3680,
    deliveryCents: 490,
    totalCents: 4170,
    address: "Rua das Flores, 120",
    payment: { method: "dinheiro", cashCents: 5000 },
    deliveryCode: "1234",
    courier: null,
    refusalReason: null,
    rating: null,
    problem: null,
    called: "todos",
    ...extra,
  });
  const julia = { name: "Júlia", phone: "(35) 99734-2210" };

  it("Chamar quem? lista os vinculados e Disponíveis; Indisponível some", () => {
    expect(availableCouriersOf(signedIn, sampleCatalog, "brasa-do-bairro")).toEqual([
      sampleCourier,
    ]);
    // Mercado Sol only invited him: not linked yet.
    expect(availableCouriersOf(signedIn, sampleCatalog, "mercado-sol")).toEqual([]);
    const away = setAvailable(signedIn, false);
    expect(availableCouriersOf(away, sampleCatalog, "brasa-do-bairro")).toEqual([]);
    expect(isAvailableNow(signedIn, sampleCatalog, "brasa-do-bairro", sampleCourier.phone)).toBe(
      true,
    );
    expect(isAvailableNow(away, sampleCatalog, "brasa-do-bairro", sampleCourier.phone)).toBe(false);
    expect(courierAccountOf(away, away.session)?.available).toBe(false);
  });

  it("Para pegar: chamado (todos ou ele), loja vinculada, Disponível; o pronto há mais tempo primeiro", () => {
    const orders = [
      order("1050", { times: { pronto: "19:55" } }),
      order("1051", { times: { pronto: "19:40" }, called: sampleCourier }),
      order("1052", { called: julia }),
      order("1053", { called: "ninguem" }),
      order("1054", { status: "preparando" }),
      order("1055", { storeSlug: "mercado-sol" }),
    ];
    expect(toPickUp(signedIn, sampleCatalog, orders, rafael()).map((o) => o.number)).toEqual([
      "1051",
      "1050",
    ]);
    const away = setAvailable(signedIn, false);
    expect(toPickUp(away, sampleCatalog, orders, courierAccountOf(away, away.session)!)).toEqual(
      [],
    );
    expect(wasCalled(order("1"), rafael())).toBe(true);
    expect(wasCalled(order("1", { called: julia }), rafael())).toBe(false);
  });

  it("Comigo: Saiu para entrega ou Chegou com o celular dele, também Indisponível", () => {
    const orders = [
      order("1060", { status: "saiu", courier: sampleCourier }),
      order("1061", { status: "chegou", courier: { ...sampleCourier, phone: "35998123401" } }),
      order("1062", { status: "saiu", courier: julia }),
      order("1063", { status: "entregue", courier: sampleCourier }),
    ];
    expect(withMe(orders, rafael()).map((o) => o.number)).toEqual(["1060", "1061"]);
  });

  it("a loja cancelou: some de Para pegar e Comigo e a entrega avisa (Etapa 33)", () => {
    const mine = moveOrder(
      order("1080", { status: "saiu", courier: sampleCourier }),
      "cancelado",
      "loja",
      now,
      {
        reason: "Cliente não atendeu",
      },
    )!;
    const called = moveOrder(order("1081"), "cancelado", "loja", now, {
      reason: "Acabou um item",
    })!;
    expect(withMe([mine], rafael())).toEqual([]);
    expect(toPickUp(signedIn, sampleCatalog, [called], rafael())).toEqual([]);
    expect(cancelledForHim(mine, rafael())).toBe(true);
    expect(cancelledForHim(called, rafael())).toBe(true);
    expect(cancelledForHim({ ...called, called: julia }, rafael())).toBe(false);
    // The customer cancelled before the store accepted: no courier saw it.
    expect(cancelledForHim({ ...order("1082"), status: "cancelado" }, rafael())).toBe(false);
    expect(CANCELLED_BY_STORE).toBe("A loja cancelou este pedido.");
  });

  it("Acerto A2: o pedido que estava na tela para ele pegar e sumiu foi com outro entregador", () => {
    const me = rafael();
    // On his screen to take, then the banco hides it (another courier took it): no order at all.
    // Etapa 117: since the corrida is accepted first, it went to a courier who accepted it.
    expect(goneText(undefined, me, true)).toBe("Outro entregador já aceitou este pedido.");
    expect(TAKEN_BY_OTHER).toBe("Outro entregador já pegou este pedido.");
    // A link of an order that was never on his screen stays "Entrega não encontrada".
    expect(goneText(undefined, me, false)).toBe(DELIVERY_NOT_FOUND);
    expect(DELIVERY_NOT_FOUND).toBe("Entrega não encontrada");
    // Still seen (example data): with another courier, he was called.
    const other = order("1090", { status: "saiu", courier: julia });
    expect(goneText(other, me, false)).toBe(TAKEN_BY_OTHER);
    expect(goneText({ ...other, called: julia }, me, false)).toBe(DELIVERY_NOT_FOUND);
    // Cancelled by the store comes first, even when it was on his screen.
    const cancelled = moveOrder(order("1091"), "cancelado", "loja", now, {
      reason: "Acabou um item",
    })!;
    expect(goneText(cancelled, me, true)).toBe(CANCELLED_BY_STORE);
    expect(goneText(cancelled, me, false)).toBe(CANCELLED_BY_STORE);
  });

  it("Peguei o pedido: quem pega primeiro leva", () => {
    const ready = order("1070");
    const taken = pickUp(signedIn, sampleCatalog, ready, rafael(), now);
    expect(typeof taken).toBe("object");
    const mine = taken as Order;
    expect(mine.status).toBe("saiu");
    expect(mine.courier).toEqual(sampleCourier);
    expect(mine.picked).toBe(true);
    expect(mine.times.saiu).toBe("20:00");
    // Another courier took it first.
    const other = moveOrder(ready, "saiu", "entregador", now, { courier: julia })!;
    expect(pickUp(signedIn, sampleCatalog, other, rafael(), now)).toBe(TAKEN_BY_OTHER);
    expect(TAKEN_BY_OTHER).toBe("Outro entregador já pegou este pedido.");
    // Not called, or Indisponível: nothing happens.
    expect(pickUp(signedIn, sampleCatalog, order("1071", { called: julia }), rafael(), now)).toBe(
      null,
    );
    const away = setAvailable(signedIn, false);
    expect(canPickUp(away, sampleCatalog, ready, courierAccountOf(away, away.session)!)).toBe(
      false,
    );
  });

  it("Entrega: vê o que pode pegar e o que está com ele; o resto é Entrega não encontrada", () => {
    expect(seesDelivery(signedIn, sampleCatalog, order("1"), rafael())).toBe(true);
    expect(seesDelivery(signedIn, sampleCatalog, order("1", { called: julia }), rafael())).toBe(
      false,
    );
    const withHim = order("2", { status: "saiu", courier: sampleCourier });
    expect(seesDelivery(signedIn, sampleCatalog, withHim, rafael())).toBe(true);
    const withJulia = order("3", { status: "saiu", courier: julia });
    expect(seesDelivery(signedIn, sampleCatalog, withJulia, rafael())).toBe(false);
  });

  it("cartão: Você ganha, a cobrança com troco e Pronto há N min", () => {
    expect(earnCents(order("1"))).toBe(490);
    // Free delivery: the store's value per delivery comes in Etapa 29.
    expect(earnCents(order("1", { deliveryCents: 0 }))).toBeNull();
    expect(chargeText(order("1"))).toBe(
      "Dinheiro na entrega · cobrar R$ 41,70 e levar R$ 8,30 de troco",
    );
    expect(chargeText(order("1", { payment: { method: "pix", cashCents: null } }))).toBe(
      "Pix na entrega · cobrar R$ 41,70",
    );
    expect(readyMinutes(order("1"), now)).toBe(10);
    expect(readyMinutes(order("1", { times: { pronto: "20:00" } }), now)).toBe(1);
  });

  it("faixa de chamado: o mais novo que não foi silenciado", () => {
    const list = [order("1080"), order("1081")];
    expect(calledOrder(list, [])?.number).toBe("1081");
    expect(calledOrder(list, ["1081"])?.number).toBe("1080");
    expect(calledOrder(list, ["1080", "1081"])).toBeNull();
  });

  it("Disponível e Manter a tela ligada ficam guardados na conta", () => {
    const changed = setScreenOn(setAvailable(signedIn, false), true);
    const account = courierAccountOf(changed, changed.session)!;
    expect([account.available, account.screenOn]).toEqual([false, true]);
    const read = readCouriers(changed, sampleCatalog)!;
    expect(courierAccountOf(read, read.session)).toEqual(account);
    // Saved before Etapa 27: Disponível on and the screen as usual.
    const old = readCouriers(
      { ...sampleCourierState, accounts: [{ ...sampleCourier, email: COURIER_ACCOUNT_EMAIL }] },
      sampleCatalog,
    )!;
    expect(old.accounts[0]).toMatchObject({ available: true, screenOn: false });
  });
});

describe("Entrega na rua (Etapa 28, seção 15.8)", () => {
  const now = new Date(2026, 11, 20, 20, 0);
  const base: Order = {
    number: "1090",
    storeSlug: "brasa-do-bairro",
    date: "Hoje",
    day: "2026-12-20",
    status: "saiu",
    times: { aguardando: "19:30", saiu: "19:50" },
    arrival: "20:10",
    lines: [],
    itemCount: 1,
    itemsCents: 3680,
    deliveryCents: 490,
    totalCents: 4170,
    address: "Rua das Flores, 120",
    payment: { method: "pix", cashCents: null },
    deliveryCode: "1234",
    courier: sampleCourier,
    refusalReason: null,
    rating: null,
    problem: null,
  };
  const julia = { name: "Júlia", phone: "(35) 99734-2210" };

  it("o que ele vê do cliente: antes de pegar, com ele e depois de entregue", () => {
    expect(customerView({ ...base, status: "pronto", courier: null }, rafael())).toBe("antes");
    expect(customerView(base, rafael())).toBe("durante");
    expect(customerView({ ...base, status: "chegou" }, rafael())).toBe("durante");
    expect(customerView({ ...base, status: "entregue" }, rafael())).toBe("depois");
    expect(customerView({ ...base, courier: julia }, rafael())).toBe("antes");
  });

  it("Cheguei: só em Saiu para entrega com ele; o cliente recebe '[nome] chegou'", () => {
    const arrived = arrive(base, rafael(), now)!;
    expect(arrived.status).toBe("chegou");
    expect(arrived.times.chegou).toBe("20:00");
    expect(arrive({ ...base, courier: julia }, rafael(), now)).toBeNull();
    expect(arrive({ ...base, status: "chegou" }, rafael(), now)).toBeNull();
  });

  it("Confirmar entrega: código certo entrega; errado não", () => {
    const arrived = { ...base, status: "chegou" as const };
    expect(deliver(arrived, rafael(), "1234", now)?.status).toBe("entregue");
    expect(deliver(arrived, rafael(), "9999", now)).toBeNull();
    expect(deliver(base, rafael(), "1234", now)).toBeNull();
    expect(deliver({ ...arrived, courier: julia }, rafael(), "1234", now)).toBeNull();
    expect(WRONG_CODE).toBe("O código não confere.");
  });
});

describe("Ganhos e pagamentos (Etapa 29, seção 15.8)", () => {
  const now = new Date(2026, 11, 20, 20, 0);
  const julia = { name: "Júlia", phone: "(35) 99734-2210" };
  const order = (number: string, extra: Partial<Order> = {}): Order => ({
    number,
    storeSlug: "brasa-do-bairro",
    date: "Hoje",
    day: "2026-12-20",
    status: "entregue",
    times: { aguardando: "19:30" },
    arrival: "20:10",
    lines: [],
    itemCount: 1,
    itemsCents: 3680,
    deliveryCents: 490,
    totalCents: 4170,
    address: "Rua das Flores, 120",
    payment: { method: "pix", cashCents: null },
    deliveryCode: "1234",
    courier: sampleCourier,
    courierCents: 490,
    refusalReason: null,
    rating: null,
    problem: null,
    ...extra,
  });
  const orders = [
    order("2001", { day: "2026-12-14" }),
    order("2002"),
    order("2003", {
      storeSlug: "cantina-da-nona",
      deliveryCents: 0,
      totalCents: 3680,
      courierCents: 500,
      payment: { method: "dinheiro", cashCents: 5000 },
    }),
    order("2004", { courier: julia }),
    order("2005", { status: "chegou" }),
  ];
  const empty: Couriers = { ...signedIn, payments: [] };

  it("valor da entrega: a taxa, ou o valor por entrega da loja com entrega grátis", () => {
    expect(courierValueCents({ deliveryCents: 490 }, getStore("brasa-do-bairro"))).toBe(490);
    expect(courierValueCents({ deliveryCents: 0 }, getStore("cantina-da-nona"))).toBe(500);
    expect(courierValueCents({ deliveryCents: 0 }, undefined)).toBe(0);
    expect(earnCents({ deliveryCents: 0 }, getStore("cantina-da-nona"))).toBe(500);
    expect(earnCents({ deliveryCents: 0 }, { courierCents: 0 })).toBeNull();
    // Congelado quando sai: depois a loja muda o valor, e a entrega continua com o de antes.
    expect(earnCents({ deliveryCents: 0, courierCents: 500 }, { courierCents: 800 })).toBe(500);
  });

  it("o valor fica congelado no pedido quando ele sai para entrega", () => {
    const ready = order("2010", {
      storeSlug: "cantina-da-nona",
      status: "pronto",
      deliveryCents: 0,
      courier: null,
      called: "todos",
    });
    delete ready.courierCents;
    const taken = pickUp(signedIn, sampleCatalog, ready, rafael(), now);
    expect(taken).toMatchObject({ status: "saiu", courierCents: 500 });
    const byStore = moveOrder({ ...ready }, "saiu", "loja", now, { courier: julia })!;
    expect(byStore.courierCents).toBe(0);
    const withValue = moveOrder({ ...ready }, "saiu", "loja", now, {
      courier: julia,
      courierCents: 500,
    })!;
    expect(withValue.courierCents).toBe(500);
  });

  it("a receber: só as entregas dele, Entregue, que não estão em nenhum pagamento", () => {
    expect(
      unpaidOf(orders, [], "brasa-do-bairro", sampleCourier.phone).map((o) => o.number),
    ).toEqual(["2001", "2002"]);
    expect(unpaidCents(orders, [], sampleCatalog, "brasa-do-bairro", sampleCourier.phone)).toBe(
      980,
    );
    expect(unpaidCents(orders, [], sampleCatalog, "cantina-da-nona", sampleCourier.phone)).toBe(
      500,
    );
    expect(toReceiveByStore(orders, [], sampleCatalog, sampleCourier.phone)).toEqual([
      { slug: "brasa-do-bairro", name: "Brasa do Bairro", cents: 980 },
      { slug: "cantina-da-nona", name: "Cantina da Nona", cents: 500 },
    ]);
  });

  it("Pagar entregadores: falta pagar, Marcar como pago e Desfazer pagamento", () => {
    const list = toPayOf(orders, [], sampleCatalog, "brasa-do-bairro");
    expect(list.map((one) => [one.courier.name, one.orders.length, one.cents, one.since])).toEqual([
      ["Rafael", 2, 980, "2026-12-14"],
      ["Júlia", 1, 490, "2026-12-20"],
    ]);
    const paid = markPaid(
      empty,
      orders,
      sampleCatalog,
      "brasa-do-bairro",
      sampleCourier.phone,
      "pix",
      now,
    )!;
    expect(paid.payments).toEqual([
      {
        id: "pag-1",
        slug: "brasa-do-bairro",
        courier: sampleCourier,
        orders: ["2001", "2002"],
        cents: 980,
        way: "pix",
        day: "2026-12-20",
      },
    ]);
    expect(
      unpaidCents(orders, paid.payments, sampleCatalog, "brasa-do-bairro", sampleCourier.phone),
    ).toBe(0);
    // Nada mais para pagar ao Rafael: não cria outro pagamento.
    expect(
      markPaid(
        paid,
        orders,
        sampleCatalog,
        "brasa-do-bairro",
        sampleCourier.phone,
        "dinheiro",
        now,
      ),
    ).toBeNull();
    // Um pagamento por loja: a Cantina continua faltando pagar.
    expect(
      unpaidCents(orders, paid.payments, sampleCatalog, "cantina-da-nona", sampleCourier.phone),
    ).toBe(500);
    const both = markPaid(
      paid,
      orders,
      sampleCatalog,
      "brasa-do-bairro",
      julia.phone,
      "dinheiro",
      now,
    )!;
    expect(both.payments.map((one) => [one.id, one.way, one.cents])).toEqual([
      ["pag-1", "pix", 980],
      ["pag-2", "dinheiro", 490],
    ]);
    expect(paymentsOf(both.payments, "brasa-do-bairro").map((one) => one.id)).toEqual([
      "pag-2",
      "pag-1",
    ]);
    const undone = undoPayment(both, "pag-1")!;
    expect(undone.payments.map((one) => one.id)).toEqual(["pag-2"]);
    expect(
      unpaidCents(orders, undone.payments, sampleCatalog, "brasa-do-bairro", sampleCourier.phone),
    ).toBe(980);
    expect(undoPayment(undone, "pag-1")).toBeNull();
    // O próximo número não repete um que ainda existe.
    const again = markPaid(
      undone,
      orders,
      sampleCatalog,
      "brasa-do-bairro",
      sampleCourier.phone,
      "pix",
      now,
    )!;
    expect(again.payments.map((one) => one.id)).toEqual(["pag-2", "pag-3"]);
  });

  it("entregador removido da lista da loja continua em Pagar entregadores", () => {
    const catalog: Catalog = {
      ...sampleCatalog,
      couriers: { ...sampleCatalog.couriers, "brasa-do-bairro": [] },
    };
    expect(toPayOf(orders, [], catalog, "brasa-do-bairro").map((one) => one.courier.name)).toEqual([
      "Rafael",
      "Júlia",
    ]);
  });

  it("Ganhos: períodos, Recebido dos pagamentos do período e A receber de tudo", () => {
    const paid = markPaid(
      empty,
      orders,
      sampleCatalog,
      "brasa-do-bairro",
      sampleCourier.phone,
      "pix",
      now,
    )!;
    const today = earningsOf(
      orders,
      paid.payments,
      sampleCatalog,
      sampleCourier.phone,
      "hoje",
      now,
    );
    expect(today).toMatchObject({
      earnedCents: 990,
      deliveries: 2,
      receivedCents: 980,
      toReceiveCents: 500,
    });
    expect(today.stores.map((one) => [one.slug, one.deliveries, one.earnedCents])).toEqual([
      ["cantina-da-nona", 1, 500],
      ["brasa-do-bairro", 1, 490],
    ]);
    const week = earningsOf(
      orders,
      paid.payments,
      sampleCatalog,
      sampleCourier.phone,
      "7-dias",
      now,
    );
    expect(week).toMatchObject({ earnedCents: 1480, deliveries: 3 });
    const before = earningsOf(orders, [], sampleCatalog, sampleCourier.phone, "mes-passado", now);
    expect(before).toMatchObject({ earnedCents: 0, deliveries: 0, toReceiveCents: 1480 });
  });

  it("dinheiro de clientes: só hoje, só Dinheiro na entrega, só lembrete", () => {
    expect(cashFromCustomers(orders, sampleCourier.phone, now)).toBe(3680);
    expect(cashFromCustomers(orders, sampleCourier.phone, new Date(2026, 11, 21))).toBe(0);
    expect(cashFromCustomers(orders, julia.phone, now)).toBe(0);
    expect(dayName("2026-12-20", now)).toBe("Hoje");
    expect(dayName("2026-12-14", now)).toBe("14 de dezembro");
  });

  it("pagamentos de exemplo: toda segunda-feira, por Pix, a semana anterior", () => {
    const today = new Date(2026, 11, 20, 12, 0);
    const sample = sampleOrdersFor(today);
    const payments = samplePaymentsFor(sample, sampleCatalog, today);
    expect(payments.length).toBeGreaterThan(0);
    const numbers = payments.flatMap((one) => one.orders);
    expect(new Set(numbers).size).toBe(numbers.length);
    for (const payment of payments) {
      const [year = 0, month = 1, day = 1] = payment.day.split("-").map(Number);
      expect(new Date(year, month - 1, day).getDay()).toBe(1);
      expect(payment.way).toBe("pix");
      expect(payment.day <= "2026-12-14").toBe(true);
    }
    // As entregas desta semana (14 a 20) faltam pagar.
    const thisWeek = sample.filter(
      (one) => one.status === "entregue" && one.courier && one.day >= "2026-12-14",
    );
    expect(thisWeek.length).toBeGreaterThan(0);
    expect(thisWeek.every((one) => !numbers.includes(one.number))).toBe(true);
    // A Cantina da Nona tem entrega grátis e paga R$ 5,00 por entrega.
    const cantina = payments.find((one) => one.slug === "cantina-da-nona")!;
    expect(cantina.cents).toBe(cantina.orders.length * 500);
  });

  it("os pagamentos ficam guardados no aparelho; os estragados ficam de fora", () => {
    const paid = markPaid(
      empty,
      orders,
      sampleCatalog,
      "brasa-do-bairro",
      sampleCourier.phone,
      "pix",
      now,
    )!;
    const saved = JSON.parse(JSON.stringify(paid)) as unknown;
    expect(readCouriers(saved, sampleCatalog)).toEqual(paid);
    expect(hasSavedPayments(saved)).toBe(true);
    expect(hasSavedPayments({ accounts: [] })).toBe(false);
    const damaged = {
      ...paid,
      payments: [
        ...paid.payments,
        { ...paid.payments[0], id: "pag-9", way: "cheque" },
        { ...paid.payments[0], id: "pag-10", cents: -5 },
        { ...paid.payments[0], id: "pag-11", slug: "loja-que-nao-existe" },
        { ...paid.payments[0] },
      ],
    };
    expect(readCouriers(damaged, sampleCatalog)?.payments).toEqual(paid.payments);
    // Excluir minha conta: as entregas e os pagamentos continuam com as lojas.
    expect(deleteCourier(paid).payments).toEqual(paid.payments);
  });
});
