import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { StoreNow } from "@/components/StoreNow";
import { storeNow } from "@/lib/catalog";
import { closesText, type WeekHours } from "@/lib/hours";
import type { Store } from "@/lib/sample-data";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** 23/12/2026 is a Wednesday (index 2, Monday first). */
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute);

/** The same hours on the given days (Monday 0), closed on the others. */
function week(from: string, to: string, days = [0, 1, 2, 3, 4, 5, 6]): WeekHours {
  return Array.from({ length: 7 }, (_, index) =>
    days.includes(index) ? { open: true, from, to } : { open: false, from: "", to: "" },
  );
}

type Shape = Pick<Store, "open" | "openUntil" | "hours" | "status">;
const store = (hours: WeekHours | null, extra: Partial<Shape> = {}): Shape => ({
  open: false,
  hours,
  status: "aprovada",
  ...extra,
});

function show(element: React.ReactElement) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(element));
  return { place, root };
}

afterEach(() => {
  document.body.innerHTML = "";
});

// Polimento 11 (7.45): on Sobre a loja, "Aberta" with "Fecha às 18:00", or "Fechada" with
// "Abre amanhã às 08:00", changing by itself on time.
describe("aberta ou fechada na hora (Polimento 11)", () => {
  it("o texto de fechar: hoje, a mesma noite depois da meia-noite, ou outro dia", () => {
    expect(closesText(at(23, 18), at(23, 10))).toBe("Fecha às 18:00");
    expect(closesText(at(24, 2), at(23, 23))).toBe("Fecha às 02:00");
    expect(closesText(at(24, 0), at(23, 20))).toBe("Fecha às 00:00");
    expect(closesText(at(24, 14), at(23, 16))).toBe("Fecha amanhã às 14:00");
    expect(closesText(at(26, 23, 59), at(23, 10))).toBe("Fecha sábado às 23:59");
  });

  it("aberta pelo horário: diz quando fecha", () => {
    expect(storeNow(store(week("08:00", "18:00")), at(23, 10))).toEqual({
      open: true,
      text: "Fecha às 18:00",
    });
    expect(storeNow(store(week("18:00", "02:00")), at(23, 23))).toEqual({
      open: true,
      text: "Fecha às 02:00",
    });
    // Depois da meia-noite, ainda no horário de ontem.
    expect(storeNow(store(week("18:00", "02:00")), at(24, 1))).toEqual({
      open: true,
      text: "Fecha às 02:00",
    });
  });

  it("fechada pelo horário: diz quando abre", () => {
    const hours = week("08:00", "18:00");
    expect(storeNow(store(hours), at(23, 7))).toEqual({ open: false, text: "Abre hoje às 08:00" });
    expect(storeNow(store(hours), at(23, 18))).toEqual({
      open: false,
      text: "Abre amanhã às 08:00",
    });
    // Sexta à noite, fechada no fim de semana.
    expect(storeNow(store(week("08:00", "18:00", [0, 1, 2, 3, 4])), at(25, 19))).toEqual({
      open: false,
      text: "Abre segunda às 08:00",
    });
  });

  it("muda sozinha na hora: um minuto antes aberta, na hora fechada", () => {
    const hours = store(week("08:00", "18:00"));
    expect(storeNow(hours, at(23, 17, 59)).open).toBe(true);
    expect(storeNow(hours, at(23, 18))).toEqual({ open: false, text: "Abre amanhã às 08:00" });
    expect(storeNow(hours, at(24, 8))).toEqual({ open: true, text: "Fecha às 18:00" });
  });

  it("fechada pela chave até a próxima mudança: abre quando a chave acaba", () => {
    const closed = store(week("08:00", "18:00"), {
      open: false,
      openUntil: at(23, 12).toISOString(),
    });
    expect(storeNow(closed, at(23, 10))).toEqual({ open: false, text: "Abre hoje às 12:00" });
  });

  it("sem horário salvo ou fora do ar: só Aberta ou Fechada, sem hora", () => {
    expect(storeNow(store(null, { open: true }), at(23, 10))).toEqual({ open: true, text: null });
    expect(storeNow(store(null), at(23, 10))).toEqual({ open: false, text: null });
    expect(storeNow(store(week("08:00", "18:00"), { status: "aguardando" }), at(23, 10))).toEqual({
      open: false,
      text: null,
    });
  });

  it("na tela: o selo com a bolinha verde e quando fecha; fechada, quando abre", () => {
    const hours = store(week("08:00", "18:00"));
    const { place, root } = show(<StoreNow store={hours} now={at(23, 10)} ready />);
    const row = () => place.querySelector("[data-agora]");
    expect(row()?.getAttribute("data-agora")).toBe("aberta");
    expect(row()?.querySelector("[data-bolinha-pulsando]")).not.toBeNull();
    expect(
      row()?.querySelector("[data-bolinha-pulsando]")?.parentElement?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(row()?.textContent).toBe("Aberta. Fecha às 18:00");
    act(() => root.render(<StoreNow store={hours} now={at(23, 18)} ready />));
    expect(row()?.getAttribute("data-agora")).toBe("fechada");
    expect(row()?.querySelector("[data-bolinha-pulsando]")).toBeNull();
    expect(row()?.textContent).toBe("Fechada. Abre amanhã às 08:00");
    act(() => root.render(<StoreNow store={store(null, { open: true })} now={at(23, 10)} ready />));
    expect(row()?.textContent).toBe("Aberta");
    act(() => root.unmount());
  });

  it("antes de o app ler a hora do aparelho: só o desenho do selo, sem hora", () => {
    const { place, root } = show(
      <StoreNow store={store(week("08:00", "18:00"))} now={at(23, 10)} ready={false} />,
    );
    expect(place.querySelector("[data-agora]")).toBeNull();
    expect(place.querySelector("[data-agora-esperando]")?.getAttribute("aria-hidden")).toBe("true");
    expect(place.textContent).toBe("");
    act(() => root.unmount());
  });
});
