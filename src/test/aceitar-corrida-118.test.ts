// Etapa 118 do plano do "Aceitar" e "Recusar" no aviso do entregador (docs/plano-aceitar-recusar.md,
// caminho B): as telas. O entregador primeiro aceita a corrida (ou avisa "Não posso agora"), e só
// depois aparece "Peguei o pedido"; a loja vê quem aceitou e quem não pode; o aviso do Android
// ganha "Aceitar" e "Recusar".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import {
  ACCEPTED_BY_OTHER,
  CALLED_OTHER,
  DECLINED_BY_HIM,
  TAKEN_BY_OTHER,
  accept,
  acceptedByHim,
  acceptedByOther,
  canAccept,
  canPickUp,
  courierAccountOf,
  decline,
  declinedByHim,
  goneText,
  pickUp,
  seesDelivery,
  setAvailable,
  signInCourier,
  stillCalling,
  toPickUp,
  type Couriers,
} from "@/lib/courier";
import { orderPatch } from "@/lib/orders-db";
import {
  acceptedLabel,
  acceptedOf,
  callAgain,
  declinedLabels,
  declinedOf,
  type Order,
} from "@/lib/orders";
import { COURIER_ACCOUNT_EMAIL, sampleCourier, sampleCourierState } from "@/lib/sample-data";

const read = (path: string) => readFileSync(path, "utf8");
const signedIn: Couriers = signInCourier(sampleCourierState, COURIER_ACCOUNT_EMAIL);
const me = () => courierAccountOf(signedIn, signedIn.session)!;
const now = new Date(2026, 11, 20, 20, 0);
const julia = { name: "Júlia", phone: "(35) 99734-2210" };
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
const mine = { ...sampleCourier, at: "19:55" };
const hers = { ...julia, at: "19:52" };

describe("Etapa 118: Aceitar a corrida", () => {
  it("quem foi chamado aceita: a corrida fica com ele, com o nome e a hora", () => {
    const ready = order("1100");
    expect(canAccept(signedIn, sampleCatalog, ready, me())).toBe(true);
    const accepted = accept(signedIn, sampleCatalog, ready, me(), now) as Order;
    expect(accepted.status).toBe("pronto");
    expect(accepted.accepted).toEqual({ ...sampleCourier, at: "20:00" });
    expect(acceptedByHim(accepted, me())).toBe(true);
    // O cliente não recebe nada: nada muda além do "aceito".
    expect(orderPatch(ready, accepted)).toEqual({ accepted: { ...sampleCourier, at: "20:00" } });
    // Já aceita por ele: não aceita de novo.
    expect(canAccept(signedIn, sampleCatalog, accepted, me())).toBe(false);
    expect(accept(signedIn, sampleCatalog, accepted, me(), now)).toBeNull();
  });

  it("depois de aceitar, pega o pedido; o cliente recebe Saiu para entrega só aí", () => {
    const accepted = order("1101", { accepted: mine });
    expect(canPickUp(signedIn, sampleCatalog, accepted, me())).toBe(true);
    const taken = pickUp(signedIn, sampleCatalog, accepted, me(), now) as Order;
    expect(taken.status).toBe("saiu");
    expect(taken.courier).toEqual(sampleCourier);
  });

  it("outro entregador aceitou primeiro: some para ele e não dá para aceitar nem pegar", () => {
    const theirs = order("1102", { accepted: hers });
    expect(acceptedByOther(theirs, me())).toBe(true);
    expect(accept(signedIn, sampleCatalog, theirs, me(), now)).toBe(ACCEPTED_BY_OTHER);
    expect(ACCEPTED_BY_OTHER).toBe("Outro entregador já aceitou este pedido.");
    expect(canPickUp(signedIn, sampleCatalog, theirs, me())).toBe(false);
    expect(pickUp(signedIn, sampleCatalog, theirs, me(), now)).toBe(ACCEPTED_BY_OTHER);
    expect(toPickUp(signedIn, sampleCatalog, [theirs], me(), now)).toEqual([]);
    expect(seesDelivery(signedIn, sampleCatalog, theirs, me())).toBe(false);
    expect(goneText(theirs, me(), false)).toBe(ACCEPTED_BY_OTHER);
    // "Já pegou" continua para quem levou o pedido.
    expect(TAKEN_BY_OTHER).toBe("Outro entregador já pegou este pedido.");
  });

  it("Indisponível ou sem ser chamado: não aceita", () => {
    const away = setAvailable(signedIn, false);
    const awayMe = courierAccountOf(away, away.session)!;
    expect(canAccept(away, sampleCatalog, order("1103"), awayMe)).toBe(false);
    expect(accept(signedIn, sampleCatalog, order("1104", { called: julia }), me(), now)).toBe(null);
  });

  it("o que ele aceitou fica em Para pegar, mas o celular para de tocar", () => {
    const accepted = order("1105", { accepted: mine });
    const open = order("1106");
    const list = toPickUp(signedIn, sampleCatalog, [accepted, open], me(), now);
    expect(list.map((one) => one.number)).toEqual(["1105", "1106"]);
    expect(stillCalling(list, me()).map((one) => one.number)).toEqual(["1106"]);
  });
});

describe("Etapa 118: Não posso agora", () => {
  it("ele avisa uma vez; a loja vê; o pedido sai da lista dele", () => {
    const ready = order("1110", { declined: [hers] });
    const declined = decline(signedIn, sampleCatalog, ready, me(), now) as Order;
    expect(declinedOf(declined)).toEqual([hers, { ...sampleCourier, at: "20:00" }]);
    expect(declinedByHim(declined, me())).toBe(true);
    // Só a lista vai para o banco.
    expect(Object.keys(orderPatch(ready, declined))).toEqual(["declined"]);
    // De novo: continua uma vez só.
    const again = decline(signedIn, sampleCatalog, declined, me(), now) as Order;
    expect(declinedOf(again)).toHaveLength(2);
    expect(toPickUp(signedIn, sampleCatalog, [declined], me(), now)).toEqual([]);
    expect(seesDelivery(signedIn, sampleCatalog, declined, me())).toBe(false);
    expect(goneText(declined, me(), true)).toBe(DECLINED_BY_HIM);
    expect(DECLINED_BY_HIM).toBe("Você avisou a loja que não pode agora.");
  });

  it("não dá depois que alguém aceitou, nem sem ser chamado", () => {
    expect(decline(signedIn, sampleCatalog, order("1111", { accepted: hers }), me(), now)).toBe(
      null,
    );
    expect(decline(signedIn, sampleCatalog, order("1112", { accepted: mine }), me(), now)).toBe(
      null,
    );
    expect(decline(signedIn, sampleCatalog, order("1113", { called: julia }), me(), now)).toBe(
      null,
    );
    expect(
      decline(signedIn, sampleCatalog, order("1114", { status: "preparo" }), me(), now),
    ).toBeNull();
  });

  it("aceitar depois do Não posso agora: vale o aceite", () => {
    const declined = order("1115", { declined: [mine] });
    const accepted = accept(signedIn, sampleCatalog, declined, me(), now) as Order;
    // Só o "aceito" vai para o banco (o banco tira ele da lista de quem não pode).
    expect(Object.keys(orderPatch(declined, accepted))).toEqual(["accepted"]);
    expect(declinedByHim(accepted, me())).toBe(false);
    expect(seesDelivery(signedIn, sampleCatalog, accepted, me())).toBe(true);
  });
});

describe("Etapa 118: a loja chama de novo", () => {
  it("quem aceitou e quem não pode começam vazios, e a loja só manda os dois vazios", () => {
    const before = order("1120", { accepted: mine, declined: [hers] });
    const again = callAgain(before, "todos")!;
    expect(acceptedOf(again)).toBeNull();
    expect(declinedOf(again)).toEqual([]);
    expect(orderPatch(before, again)).toEqual({ accepted: null, declined: null });
    const other = callAgain(before, julia)!;
    expect(orderPatch(before, other)).toEqual({ called: julia, accepted: null, declined: null });
  });

  it("ele tinha aceitado e a loja chamou outro: a tela diz isso", () => {
    const called = order("1121", { called: julia });
    expect(seesDelivery(signedIn, sampleCatalog, called, me())).toBe(false);
    expect(goneText(called, me(), true, true)).toBe(CALLED_OTHER);
    expect(CALLED_OTHER).toBe("A loja chamou de novo e este pedido não está mais com você.");
  });
});

describe("Etapa 118: as frases do Painel da loja", () => {
  it("quem aceitou e quem não pode", () => {
    expect(acceptedLabel(order("1130", { accepted: hers }))).toBe(
      "Júlia aceitou às 19:52 e está a caminho",
    );
    expect(acceptedLabel(order("1131"))).toBeNull();
    expect(declinedLabels(order("1132", { declined: [hers, mine] }))).toEqual([
      "Júlia não pode agora (19:52)",
      `${sampleCourier.name} não pode agora (19:55)`,
    ]);
  });

  it("dados estragados no pedido não quebram a tela", () => {
    const broken = order("1133", {
      accepted: { name: "Júlia" } as never,
      declined: [{ name: 1 }, hers] as never,
    });
    expect(acceptedOf(broken)).toBeNull();
    expect(declinedOf(broken)).toEqual([hers]);
    expect(declinedOf(order("1134", { declined: "x" as never }))).toEqual([]);
  });

  it("o Painel mostra as frases e avisa, no Chamar quem?, que a corrida sai de quem aceitou", () => {
    const page = read("src/routes/painel.$slug_.pedido.$numero.tsx");
    expect(page).toContain("{acceptedLabel(order)}");
    expect(page).toContain("declinedLabels(order).map(");
    expect(page).toContain("já aceitou. Chamar de novo tira a corrida de");
  });
});

describe("Etapa 118: as telas do entregador", () => {
  it("o cartão de Para pegar: Aceitar e Não posso agora; depois, Peguei o pedido", () => {
    const page = read("src/routes/entregador.index.tsx");
    expect(page).toContain("mine={acceptedByHim(order, courierAccount)}");
    expect(page).toContain("Você aceitou às {accepted.at}");
    for (const text of ["Aceitar", "Não posso agora", "Peguei o pedido"]) {
      expect(page).toMatch(new RegExp(`>\\s*${text}\\s*</button>`));
    }
  });

  it("a tela do pedido: os mesmos botões e o Aceitar que vem do aviso", () => {
    const page = read("src/routes/entregador.entrega.$numero.tsx");
    expect(page).toContain("validateSearch: z.object({ aceitar: linkText })");
    expect(page).toContain('if (aceitar !== "1" || !ready || !courierAccount');
    expect(page).toContain(
      "canPickUp(courierApp, catalog, order, courierAccount) && acceptedByHim(",
    );
    expect(page).toContain("Não posso agora");
  });

  it("o toque para quando ele aceita", () => {
    const hook = read("src/components/useCourierAlert.ts");
    expect(hook).toContain("stillCalling(toPickUp(courierApp, catalog, orders, courierAccount)");
  });
});

describe("Etapa 118: os botões no aviso (Android)", () => {
  const sw = read("public/sw.js");

  it("o chamado com o Recusar ganha Aceitar e Recusar", () => {
    expect(sw).toContain('{ action: "aceitar", title: "Aceitar" }');
    expect(sw).toContain('{ action: "recusar", title: "Recusar" }');
    expect(sw).toContain("options.data = { url: aviso.url, recusar: aviso.recusar };");
  });

  it("Aceitar abre o pedido com ?aceitar=1; Recusar avisa a loja sem abrir o app", () => {
    expect(sw).toContain('event.action === "aceitar"');
    expect(sw).toContain('"aceitar=1"');
    expect(sw).toContain('body: JSON.stringify({ kind: "recusar", number, user, exp, token })');
    expect(sw).toContain('mode: "no-cors"');
    // Só volta para a função de avisos do Zupz.
    expect(sw).toContain("supabase\\.co\\/functions\\/v1\\/avisos$/");
  });
});
