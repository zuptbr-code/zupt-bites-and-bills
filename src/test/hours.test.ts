import { describe, expect, it } from "vitest";

import {
  checkDay,
  nextHoursChange,
  openByHours,
  whenText,
  dayIndex,
  emptyWeek,
  readWeek,
  repeatMonday,
  switchDay,
  todayText,
  weekIsRight,
  type WeekHours,
} from "@/lib/hours";
import {
  sampleCatalog,
  saveStoreHours,
  setStoreOpen,
  storeNextChange,
  storeOpenNow,
  withHours,
  getStore,
} from "@/lib/catalog";
import { stores, type Store } from "@/lib/sample-data";

// 22/12/2026 is a Tuesday; 21/12 a Monday; 27/12 a Sunday.
const monday = new Date(2026, 11, 21, 10, 0);
const tuesday = new Date(2026, 11, 22, 10, 0);
const sunday = new Date(2026, 11, 27, 10, 0);

describe("horário da loja (seção 8)", () => {
  it("a semana começa na segunda", () => {
    expect(dayIndex(monday)).toBe(0);
    expect(dayIndex(tuesday)).toBe(1);
    expect(dayIndex(sunday)).toBe(6);
  });

  it("ligar um dia vazio começa em 08:00 e 18:00; desligar guarda as horas", () => {
    const on = switchDay({ open: false, from: "", to: "" }, true);
    expect(on).toEqual({ open: true, from: "08:00", to: "18:00" });
    expect(switchDay({ open: false, from: "10:00", to: "14:00" }, true)).toEqual({
      open: true,
      from: "10:00",
      to: "14:00",
    });
    expect(switchDay(on, false)).toEqual({ open: false, from: "08:00", to: "18:00" });
  });

  it("Repetir em todos os dias copia a segunda (aberta ou fechada)", () => {
    const week = emptyWeek();
    week[0] = { open: true, from: "07:00", to: "21:00" };
    expect(repeatMonday(week).every((day) => day.open && day.from === "07:00")).toBe(true);
    const closed = repeatMonday([
      { open: false, from: "", to: "" },
      ...repeatMonday(week).slice(1),
    ]);
    expect(closed.every((day) => !day.open)).toBe(true);
  });

  it("confere as horas; fechar depois da meia-noite vale, horas iguais não", () => {
    expect(checkDay({ open: false, from: "", to: "" })).toBeNull();
    expect(checkDay({ open: true, from: "", to: "18:00" })).toBe(
      "Digite a hora de abrir e a de fechar.",
    );
    expect(checkDay({ open: true, from: "25:00", to: "18:00" })).toBe(
      "Digite a hora de abrir e a de fechar.",
    );
    expect(checkDay({ open: true, from: "18:00", to: "18:00" })).toBe(
      "A hora de fechar precisa ser diferente da de abrir.",
    );
    expect(checkDay({ open: true, from: "18:00", to: "02:00" })).toBeNull();
  });

  it("Hoje: horas, fechado, ou nada sem horário salvo", () => {
    const brasa = stores.find((store) => store.slug === "brasa-do-bairro")!.hours!;
    expect(todayText(brasa, tuesday)).toBe("Hoje: 18:00 às 23:30");
    // Etapa 44: in the examples the Brasa opens every day, Monday too.
    expect(todayText(brasa, monday)).toBe("Hoje: 18:00 às 23:30");
    const mondayOff: WeekHours = [{ open: false, from: "", to: "" }, ...brasa.slice(1)];
    expect(todayText(mondayOff, monday)).toBe("Hoje: fechado");
    expect(todayText(null, monday)).toBeNull();
  });

  it("lojas de exemplo com o horário da seção 8", () => {
    const hours = (slug: string) => stores.find((store) => store.slug === slug)!.hours!;
    expect(todayText(hours("cantina-da-nona"), sunday)).toBe("Hoje: 11:00 às 23:00");
    expect(todayText(hours("mercado-sol"), monday)).toBe("Hoje: 07:00 às 21:00");
    expect(todayText(hours("mercado-sol"), sunday)).toBe("Hoje: 08:00 às 13:00");
    expect(stores.every((store) => store.hours && weekIsRight(store.hours))).toBe(true);
  });

  it("horário guardado com defeito é lido como sem horário", () => {
    const week: WeekHours = emptyWeek();
    expect(readWeek(week)).toEqual(week);
    expect(readWeek(week.slice(1))).toBeNull();
    expect(readWeek("segunda")).toBeNull();
    expect(readWeek([{ open: true, from: "9h", to: "" }, ...week.slice(1)])).toBeNull();
  });
});

describe("abrir e fechar pelo horário (Etapa 36)", () => {
  const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes);
  // Monday closed; the other days 18:00 às 23:30 (like the Brasa do Bairro).
  const brasa: WeekHours = [
    { open: false, from: "", to: "" },
    ...Array.from({ length: 6 }, () => ({ open: true, from: "18:00", to: "23:30" })),
  ];
  // Every day 18:00 às 02:00 (after midnight).
  const late: WeekHours = Array.from({ length: 7 }, () => ({
    open: true,
    from: "18:00",
    to: "02:00",
  }));

  it("abre na hora de abrir e fecha na hora de fechar", () => {
    expect(openByHours(brasa, at(22, 17, 59))).toBe(false);
    expect(openByHours(brasa, at(22, 18, 0))).toBe(true);
    expect(openByHours(brasa, at(22, 23, 29))).toBe(true);
    expect(openByHours(brasa, at(22, 23, 30))).toBe(false);
    // Monday is closed.
    expect(openByHours(brasa, at(21, 19, 0))).toBe(false);
  });

  it("o horário depois da meia-noite continua no dia seguinte", () => {
    expect(openByHours(late, at(22, 1, 59))).toBe(true);
    expect(openByHours(late, at(22, 2, 0))).toBe(false);
    expect(nextHoursChange(late, at(22, 1, 0))).toEqual(at(22, 2, 0));
  });

  it("a próxima mudança e o texto do dia", () => {
    expect(nextHoursChange(brasa, at(22, 10, 0))).toEqual(at(22, 18, 0));
    expect(nextHoursChange(brasa, at(22, 19, 0))).toEqual(at(22, 23, 30));
    // Sunday night: Monday is closed, it opens again on Tuesday.
    expect(nextHoursChange(brasa, at(27, 23, 45))).toEqual(at(29, 18, 0));
    expect(whenText(at(22, 18, 0), at(22, 10, 0))).toBe("às 18:00");
    expect(whenText(at(23, 18, 0), at(22, 23, 45))).toBe("amanhã às 18:00");
    expect(whenText(at(29, 18, 0), at(27, 23, 45))).toBe("terça às 18:00");
    expect(nextHoursChange(emptyWeek(), at(22, 10, 0))).toBeNull();
  });

  const store = (over: Partial<Store> = {}): Store => ({
    ...getStore("brasa-do-bairro", sampleCatalog)!,
    hours: brasa,
    open: false,
    status: "aprovada",
    ...over,
  });

  it("a loja aprovada com horário segue o horário", () => {
    expect(storeOpenNow(store(), at(22, 19, 0))).toBe(true);
    expect(storeOpenNow(store({ open: true }), at(22, 10, 0))).toBe(false);
    expect(storeNextChange(store(), at(22, 19, 0))).toEqual(at(22, 23, 30));
    expect(storeNextChange(store(), at(22, 10, 0))).toEqual(at(22, 18, 0));
  });

  it("sem horário ou sem aprovação, só o botão", () => {
    expect(storeOpenNow(store({ hours: null, open: true }), at(22, 3, 0))).toBe(true);
    expect(storeOpenNow(store({ hours: emptyWeek(), open: false }), at(22, 19, 0))).toBe(false);
    expect(storeOpenNow(store({ status: "suspensa", open: false }), at(22, 19, 0))).toBe(false);
    expect(storeNextChange(store({ hours: null }), at(22, 19, 0))).toBeNull();
  });

  const catalogWith = (one: Store) => ({
    ...sampleCatalog,
    stores: sampleCatalog.stores.map((s) => (s.slug === one.slug ? one : s)),
  });
  const brasaOf = (catalog: typeof sampleCatalog) => getStore("brasa-do-bairro", catalog)!;

  it("fechar no meio do horário vale até a próxima mudança (a próxima abertura)", () => {
    const closed = setStoreOpen(catalogWith(store()), "brasa-do-bairro", false, at(22, 20, 0));
    expect(brasaOf(closed).openUntil).toBe(at(22, 23, 30).toISOString());
    expect(storeOpenNow(brasaOf(closed), at(22, 21, 0))).toBe(false);
    // After 23:30 the hours count again: closed until Wednesday 18:00.
    expect(storeOpenNow(brasaOf(closed), at(23, 17, 59))).toBe(false);
    expect(storeOpenNow(brasaOf(closed), at(23, 18, 0))).toBe(true);
    expect(storeNextChange(brasaOf(closed), at(22, 21, 0))).toEqual(at(23, 18, 0));
  });

  it("abrir antes da hora vale até a hora de abrir e depois segue o horário", () => {
    const opened = setStoreOpen(catalogWith(store()), "brasa-do-bairro", true, at(22, 10, 0));
    expect(storeOpenNow(brasaOf(opened), at(22, 10, 5))).toBe(true);
    expect(storeOpenNow(brasaOf(opened), at(22, 19, 0))).toBe(true);
    expect(storeNextChange(brasaOf(opened), at(22, 10, 5))).toEqual(at(22, 23, 30));
    expect(
      withHours(opened, at(22, 23, 45)).stores.find((s) => s.slug === "brasa-do-bairro")?.open,
    ).toBe(false);
  });

  it("salvar um horário novo tira o efeito do botão", () => {
    const closed = setStoreOpen(catalogWith(store()), "brasa-do-bairro", false, at(22, 20, 0));
    const saved = saveStoreHours(closed, "brasa-do-bairro", brasa)!;
    expect(brasaOf(saved).openUntil).toBeUndefined();
    expect(storeOpenNow(brasaOf(saved), at(22, 20, 1))).toBe(true);
  });

  it("sem horário, o botão não guarda até quando", () => {
    const opened = setStoreOpen(
      catalogWith(store({ hours: null })),
      "brasa-do-bairro",
      true,
      at(22, 3, 0),
    );
    expect(brasaOf(opened).open).toBe(true);
    expect(brasaOf(opened).openUntil).toBeUndefined();
  });
});
