import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { StoreSummary } from "@/components/StoreSummary";
import type { Store } from "@/lib/sample-data";
import { storeSummary } from "@/lib/store-summary";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Shape = Pick<
  Store,
  "minutes" | "deliveryCents" | "minOrderCents" | "payments" | "districtFees"
>;
const base: Shape = {
  minutes: 35,
  deliveryCents: 500,
  minOrderCents: 2000,
  payments: { cartao: true, dinheiro: true },
};
const withDistricts: Shape = {
  ...base,
  districtFees: [
    { district: "São Geraldo", cents: 790 },
    { district: "Jardim Novo", cents: 650 },
  ],
};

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

// Polimento 12 (7.46): the four tiles of Sobre a loja and "Taxa por bairro".
describe("resumo da loja (Polimento 12)", () => {
  it("os quatro valores, como na página da loja", () => {
    expect(storeSummary(base, undefined)).toEqual({
      minutes: "35 min",
      fee: "R$ 5,00",
      minimum: "R$ 20,00",
      payments: "Pix, cartão e dinheiro",
      districts: [],
    });
  });

  it("entrega grátis, sem pedido mínimo e só Pix", () => {
    const summary = storeSummary(
      { ...base, deliveryCents: 0, minOrderCents: 0, payments: { cartao: false, dinheiro: false } },
      undefined,
    );
    expect([summary.fee, summary.minimum, summary.payments]).toEqual(["Grátis", "Livre", "Pix"]);
    expect(
      storeSummary({ ...base, payments: { cartao: false, dinheiro: true } }, undefined).payments,
    ).toBe("Pix e dinheiro");
  });

  it("taxa por bairro: cada bairro com a sua taxa e os outros bairros com a taxa da loja", () => {
    expect(storeSummary(withDistricts, undefined).districts).toEqual([
      { district: "São Geraldo", fee: "R$ 7,90", mine: false },
      { district: "Jardim Novo", fee: "R$ 6,50", mine: false },
      { district: "Outros bairros", fee: "R$ 5,00", mine: false },
    ]);
  });

  it("com o endereço do cliente: a taxa do bairro dele e o bairro marcado", () => {
    const summary = storeSummary(withDistricts, "sao geraldo");
    expect(summary.fee).toBe("R$ 7,90");
    expect(summary.districts.filter((row) => row.mine).map((row) => row.district)).toEqual([
      "São Geraldo",
    ]);
    const other = storeSummary(withDistricts, "Centro");
    expect(other.fee).toBe("R$ 5,00");
    expect(other.districts.filter((row) => row.mine).map((row) => row.district)).toEqual([
      "Outros bairros",
    ]);
  });

  it("na tela: os quatro quadrinhos, com o nome e o valor", () => {
    const { place, root } = show(<StoreSummary store={base} district={undefined} />);
    const tiles = [...place.querySelectorAll("[data-quadrinho]")].map((tile) => [
      tile.querySelector("dt")?.textContent,
      tile.querySelector("dd")?.textContent,
    ]);
    expect(tiles).toEqual([
      ["Tempo de entrega", "35 min"],
      ["Taxa de entrega", "R$ 5,00"],
      ["Pedido mínimo", "R$ 20,00"],
      ["Pagamento", "Pix, cartão e dinheiro na entrega"],
    ]);
    expect(place.querySelector("button")).toBeNull();
    act(() => root.unmount());
  });

  it("na tela: Taxa por bairro abre e fecha a lista", () => {
    const { place, root } = show(<StoreSummary store={withDistricts} district="Jardim Novo" />);
    const button = place.querySelector("button");
    const list = place.querySelector("ul");
    expect(button?.textContent).toBe("Taxa por bairro");
    expect(button?.getAttribute("aria-expanded")).toBe("false");
    expect(button?.getAttribute("aria-controls")).toBe(list?.id);
    expect(list?.hidden).toBe(true);
    act(() => button?.click());
    expect(button?.getAttribute("aria-expanded")).toBe("true");
    expect(list?.hidden).toBe(false);
    expect([...place.querySelectorAll("li")].map((row) => row.textContent)).toEqual([
      "São GeraldoR$ 7,90",
      "Jardim Novo (seu bairro)R$ 6,50",
      "Outros bairrosR$ 5,00",
    ]);
    expect(place.querySelector("[data-quadrinho='Taxa de entrega'] dd")?.textContent).toBe(
      "R$ 6,50",
    );
    act(() => button?.click());
    expect(list?.hidden).toBe(true);
    act(() => root.unmount());
  });
});
