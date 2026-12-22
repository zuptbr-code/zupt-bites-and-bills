import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const found = vi.hoisted(() => ({ codes: [] as unknown[] | null }));
vi.mock("@/lib/auth", () => ({ phoneCodesForOwner: vi.fn(async () => found.codes) }));

import { OwnerCodes } from "@/components/OwnerCodes";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function show() {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  await act(async () => root.render(<OwnerCodes />));
  return { place, root };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("os códigos no Painel da Zupt (Etapa F4)", () => {
  it("sem código, não aparece nada", async () => {
    found.codes = [];
    const { place, root } = await show();
    expect(place.textContent).toBe("");
    act(() => root.unmount());
  });

  it("cada código com o nome, o celular e Mandar pelo WhatsApp", async () => {
    found.codes = [
      { phone: "5535977770001", code: "222222", name: "Ana", createdAt: "2026-12-22T15:00:00Z" },
      { phone: "5535977770002", code: "333333", name: "", createdAt: "2026-12-22T15:01:00Z" },
    ];
    const { place, root } = await show();
    expect(place.textContent).toContain("Códigos do celular");
    expect(place.textContent).toContain("Ana");
    expect(place.textContent).toContain("(35) 97777-0001");
    expect(place.textContent).toContain("(35) 97777-0002");
    // The code itself is not on the screen: it goes only inside the WhatsApp message.
    expect(place.textContent).not.toContain("222222");
    const links = [...place.querySelectorAll("a")];
    expect(links.map((link) => link.textContent)).toEqual([
      "Mandar pelo WhatsApp",
      "Mandar pelo WhatsApp",
    ]);
    expect(links[0]?.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5535977770001\?text=/);
    act(() => root.unmount());
  });

  it("sem internet, a lista fica como estava", async () => {
    found.codes = null;
    const { place, root } = await show();
    expect(place.textContent).toBe("");
    act(() => root.unmount());
  });
});
