import { describe, expect, it } from "vitest";

import {
  checkDay,
  dayIndex,
  emptyWeek,
  readWeek,
  repeatMonday,
  switchDay,
  todayText,
  weekIsRight,
  type WeekHours,
} from "@/lib/hours";
import { stores } from "@/lib/sample-data";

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
    const brasa = stores.find((store) => store.slug === "brasa-do-bairro")!.hours;
    expect(todayText(brasa, tuesday)).toBe("Hoje: 18:00 às 23:30");
    expect(todayText(brasa, monday)).toBe("Hoje: fechado");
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
