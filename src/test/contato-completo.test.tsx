import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OpenMapLink, StoreContactButtons } from "@/components/StoreContact";
import { placeLink, storeHello, storeMapAddress, whatsappLink } from "@/lib/maps";
import type { StoreAddress } from "@/lib/sample-data";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const address: StoreAddress = {
  street: "Rua dos Ipês",
  number: "210",
  complement: "Loja 2",
  district: "Jardim Novo",
  city: "Pouso Alegre",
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

// Polimento 13 (7.47): "WhatsApp" next to "Ligar" and "Abrir no mapa" on Sobre a loja.
describe("contato completo (Polimento 13)", () => {
  it("o mapa: um link comum do Google Maps com o endereço, sem chave", () => {
    const place = storeMapAddress(address);
    expect(place).toBe("Rua dos Ipês, 210, Jardim Novo, Pouso Alegre, Brasil");
    expect(placeLink(place ?? "")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Rua%20dos%20Ip%C3%AAs%2C%20210%2C%20Jardim%20Novo%2C%20Pouso%20Alegre%2C%20Brasil",
    );
    expect(placeLink("x")).not.toMatch(/key=/);
  });

  it("o WhatsApp da loja, com a mensagem pronta", () => {
    expect(storeHello("Brasa do Bairro")).toBe("Olá! Vi a Brasa do Bairro no Zupt.");
    expect(whatsappLink("(35) 99801-1020", storeHello("Brasa do Bairro"))).toBe(
      "https://wa.me/5535998011020?text=Ol%C3%A1!%20Vi%20a%20Brasa%20do%20Bairro%20no%20Zupt.",
    );
  });

  it("na tela: Abrir no mapa embaixo do endereço; sem endereço, nada", () => {
    const { place, root } = show(<OpenMapLink address={address} />);
    const link = place.querySelector("a");
    expect(link?.textContent).toBe("Abrir no mapa");
    expect(link?.getAttribute("href")).toBe(placeLink(storeMapAddress(address) ?? ""));
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    act(() => root.render(<OpenMapLink address={null} />));
    expect(place.innerHTML).toBe("");
    act(() => root.unmount());
  });

  it("na tela: Ligar e WhatsApp lado a lado", () => {
    const onCall = vi.fn();
    const { place, root } = show(
      <StoreContactButtons
        store={{ name: "Brasa do Bairro", phone: "(35) 99801-1020" }}
        onCall={onCall}
      />,
    );
    const call = place.querySelector("button");
    const whatsapp = place.querySelector("a");
    expect(place.querySelector("[data-contato]")?.className).toContain("grid-cols-2");
    expect(call?.textContent).toBe("Ligar");
    expect(call?.getAttribute("aria-label")).toBe("Ligar para a loja");
    expect(whatsapp?.textContent).toBe("WhatsApp");
    expect(whatsapp?.getAttribute("aria-label")).toBe("Chamar a loja no WhatsApp");
    expect(whatsapp?.getAttribute("href")).toBe(
      whatsappLink("(35) 99801-1020", "Olá! Vi a Brasa do Bairro no Zupt."),
    );
    expect(whatsapp?.getAttribute("target")).toBe("_blank");
    act(() => call?.click());
    expect(onCall).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
  });

  it("celular incompleto: só Ligar para a loja; sem celular, nada", () => {
    const { place, root } = show(
      <StoreContactButtons
        store={{ name: "Loja", phone: "3534210000" }}
        onCall={() => undefined}
      />,
    );
    expect(place.querySelector("a")).toBeNull();
    expect(place.querySelector("button")?.textContent).toBe("Ligar para a loja");
    act(() =>
      root.render(
        <StoreContactButtons store={{ name: "Loja", phone: "" }} onCall={() => undefined} />,
      ),
    );
    expect(place.innerHTML).toBe("");
    act(() => root.unmount());
  });
});
