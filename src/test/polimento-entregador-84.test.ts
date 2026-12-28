// Etapa 84 (plano do polimento do entregador): uma faixa só no topo (P1) e o "Pronto há" em
// rosa a partir de 10 minutos (P8).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { alertStrip, READY_LONG_MINUTES, readyLong, readyMinutes } from "@/lib/courier";

const read = (path: string) => readFileSync(path, "utf8");

describe("P1: uma faixa só no topo", () => {
  it("com pedido pronto, só a faixa do pedido (mesmo sem o som ativado)", () => {
    expect(alertStrip({ banner: true, call: true })).toBe("pedido");
    expect(alertStrip({ banner: false, call: true })).toBe("pedido");
  });
  it("sem pedido, a faixa de ativar o som; sem nada, nenhuma", () => {
    expect(alertStrip({ banner: true, call: false })).toBe("som");
    expect(alertStrip({ banner: false, call: false })).toBeNull();
  });
  it("Entregas e o próprio pedido, sem o Ver; as outras telas, com", () => {
    expect(read("src/routes/entregador.index.tsx")).toContain("<CourierAlerts withView={false} />");
    const delivery = read("src/routes/entregador.entrega.$numero.tsx");
    expect(delivery.match(/<CourierAlerts withView=\{false\} \/>/g)).toHaveLength(2);
    for (const page of ["ganhos", "ganhos_.$loja", "lojas", "lojas_.procurar", "conta"]) {
      const text = read(`src/routes/entregador.${page}.tsx`);
      expect(text).toContain("<CourierAlerts />");
    }
  });
  it("a faixa é uma linha só, com o Ver e o Silenciar lado a lado", () => {
    const frame = read("src/components/Courier.tsx");
    expect(frame).toContain("{withView && (");
    expect(frame).toContain("Toque para ativar o aviso de entrega");
    expect(frame).toContain('Pedido pronto na {store?.name ?? "loja"}');
    expect(frame).not.toContain('className="space-y-3 px-5 pb-3"');
  });
});

describe("P8: Pronto há muito tempo em destaque", () => {
  it("rosa a partir de 10 minutos", () => {
    expect(READY_LONG_MINUTES).toBe(10);
    expect(readyLong(9)).toBe(false);
    expect(readyLong(10)).toBe(true);
    expect(readyLong(25)).toBe(true);
  });
  it("com os minutos de verdade do pedido", () => {
    const order = { day: "2026-12-28", times: { pronto: "19:00" } } as Parameters<
      typeof readyMinutes
    >[0];
    expect(readyLong(readyMinutes(order, new Date(2026, 11, 28, 19, 9)))).toBe(false);
    expect(readyLong(readyMinutes(order, new Date(2026, 11, 28, 19, 10)))).toBe(true);
  });
  it("o cartão usa o rosa do app", () => {
    expect(read("src/routes/entregador.index.tsx")).toContain(
      'readyLong(minutes) ? "bg-primary text-primary-foreground" : "bg-tint-cream text-brand"',
    );
  });
});
