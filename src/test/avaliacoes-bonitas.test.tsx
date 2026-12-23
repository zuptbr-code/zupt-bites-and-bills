import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { NoReviews, ReviewCards, ReviewsSummary } from "@/components/StoreReviews";
import {
  initialOf,
  REVIEWS_FIRST,
  REVIEWS_MORE,
  reviewsShown,
  reviewsSummary,
  starsFill,
} from "@/lib/reviews";
import type { StoreComment } from "@/lib/sales";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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

const comments = (count: number): StoreComment[] =>
  Array.from({ length: count }, (_, index) => ({
    stars: (index % 5) + 1,
    name: index === 0 ? "ágata" : `Cliente${index}`,
    date: "23 de dezembro",
    comment: `Comentário ${index + 1}`,
  }));

// Polimento 10 (7.44): a summary with the big rating and the stars, each comment in a card, and
// "Ver mais avaliações".
describe("avaliações mais bonitas (Polimento 10)", () => {
  it("mostra 3 comentários e mais 10 a cada toque em Ver mais", () => {
    expect([REVIEWS_FIRST, REVIEWS_MORE]).toEqual([3, 10]);
    expect(reviewsShown(0, 0)).toBe(0);
    expect(reviewsShown(2, 0)).toBe(2);
    expect(reviewsShown(20, 0)).toBe(3);
    expect(reviewsShown(20, 1)).toBe(13);
    expect(reviewsShown(20, 2)).toBe(20);
  });

  it("as estrelas da nota enchem até a nota; loja nova não tem estrelas", () => {
    expect(starsFill("4,9")).toBe(98);
    expect(starsFill("4,5")).toBe(90);
    expect(starsFill("5,0")).toBe(100);
    expect(starsFill("Nova")).toBeNull();
    expect(starsFill("")).toBeNull();
  });

  it("a letra do círculo é a primeira do nome", () => {
    expect(initialOf("Fernanda")).toBe("F");
    expect(initialOf("  ágata")).toBe("Á");
    expect(initialOf("")).toBe("C");
  });

  it("o resumo: a nota grande a partir de 5 avaliações; antes, Nova no Zupt", () => {
    expect(reviewsSummary({ rating: "4,9", reviews: 217 })).toEqual({
      kind: "nota",
      rating: "4,9",
      fill: 98,
      count: "217 avaliações",
    });
    expect(reviewsSummary({ rating: "Nova", reviews: 1 })).toEqual({
      kind: "nova",
      count: "1 avaliação",
      note: "A nota aparece depois de 5 avaliações.",
    });
    expect(reviewsSummary({ rating: "Nova", reviews: 0 })).toMatchObject({
      count: "Ainda sem avaliações",
    });
  });

  it("na tela: a nota grande com as estrelas, ou Nova no Zupt", () => {
    const { place, root } = show(<ReviewsSummary store={{ rating: "4,5", reviews: 12 }} />);
    expect(place.querySelector("[data-resumo-nota]")?.textContent).toBe("Nota 4,5");
    expect(place.querySelector("[data-resumo-contagem]")?.textContent).toBe("12 avaliações");
    const fill = place.querySelector<HTMLElement>("[data-estrelas-cheias]");
    expect(fill?.style.width).toBe("90%");
    act(() => root.render(<ReviewsSummary store={{ rating: "Nova", reviews: 1 }} />));
    expect(place.textContent).toContain("Nova no Zupt");
    expect(place.textContent).toContain("1 avaliação");
    expect(place.textContent).toContain("A nota aparece depois de 5 avaliações.");
    expect(place.querySelector("[data-estrelas-cheias]")).toBeNull();
    act(() => root.unmount());
  });

  it("cada comentário num cartão, e Ver mais avaliações mostra o resto", () => {
    const { place, root } = show(<ReviewCards comments={comments(15)} />);
    const cards = () => [...place.querySelectorAll("[data-avaliacao]")];
    const button = () =>
      [...place.querySelectorAll("button")].find((one) => one.textContent?.startsWith("Ver mais"));
    expect(cards()).toHaveLength(3);
    const first = cards()[0] as Element;
    expect(first.querySelector("[data-nome]")?.textContent).toBe("ágata");
    expect(first.textContent).toContain("Á");
    expect(first.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("1 de 5 estrelas");
    expect(first.querySelector("[data-comentario]")?.textContent).toBe("Comentário 1");
    expect(button()?.textContent).toBe("Ver mais avaliações (12)");
    act(() => button()?.click());
    expect(cards()).toHaveLength(13);
    expect(button()?.textContent).toBe("Ver mais avaliações (2)");
    act(() => button()?.click());
    expect(cards()).toHaveLength(15);
    expect(button()).toBeUndefined();
    act(() => root.unmount());
  });

  it("sem comentários: a frase de sempre", () => {
    const { place, root } = show(<NoReviews />);
    expect(place.textContent).toBe("Ainda sem comentários no app.");
    act(() => root.unmount());
  });
});
