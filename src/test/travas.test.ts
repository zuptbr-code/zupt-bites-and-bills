import { describe, expect, it } from "vitest";
import { isProblemPhoto, PROBLEM_PHOTO } from "@/lib/catalog-db";
import { withHiddenRatings, type OrderRow } from "@/lib/orders-db";

const row: OrderRow = {
  number: 1001,
  customer_id: null,
  status: "entregue",
  data: { ratings: { "loja-entregador": { stars: 5 } } },
};

describe("travas do banco (Etapa 55)", () => {
  it("a avaliação do entregador para a loja volta para o pedido de quem pode ver", () => {
    const back = withHiddenRatings(row, [
      { number: 1001, kind: "entregador-loja", rating: { stars: 2 } },
      { number: 1002, kind: "entregador-loja", rating: { stars: 4 } },
    ]);
    expect(back.data["ratings"]).toEqual({
      "loja-entregador": { stars: 5 },
      "entregador-loja": { stars: 2 },
    });
  });

  it("sem avaliação guardada à parte, o pedido fica como está", () => {
    expect(withHiddenRatings(row, [])).toBe(row);
  });

  it("a foto do problema guardada fechada é reconhecida; as antigas, não", () => {
    expect(isProblemPhoto(`${PROBLEM_PHOTO}1001/abc.jpg`)).toBe(true);
    expect(isProblemPhoto("https://exemplo/foto.jpg")).toBe(false);
  });
});
