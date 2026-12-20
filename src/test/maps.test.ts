import { describe, expect, it } from "vitest";

import {
  courierHello,
  mapAddress,
  mapLink,
  orderMapAddress,
  storeMapAddress,
  whatsappLink,
} from "@/lib/maps";
import { getStore, sampleCatalog } from "@/lib/catalog";

const casa = {
  street: "Rua das Flores",
  number: "120",
  complement: "casa 2",
  district: "Centro",
  city: "Pouso Alegre",
  reference: "perto da praça",
};

describe("Abrir no mapa e WhatsApp (Etapa 28, seção 15.8)", () => {
  it("o endereço do mapa leva rua, número, bairro, cidade e Brasil (sem complemento)", () => {
    expect(mapAddress(casa)).toBe("Rua das Flores, 120, Centro, Pouso Alegre, Brasil");
    expect(orderMapAddress({ address: "Rua das Flores, 120, casa 2", place: casa })).toBe(
      "Rua das Flores, 120, Centro, Pouso Alegre, Brasil",
    );
    // An order placed before Etapa 28 keeps only its line.
    expect(orderMapAddress({ address: "Rua das Flores, 120" })).toBe("Rua das Flores, 120, Brasil");
    const brasa = getStore("brasa-do-bairro", sampleCatalog)!;
    expect(storeMapAddress(brasa.address)).toMatch(/, Centro, Pouso Alegre, Brasil$/);
    expect(storeMapAddress(null)).toBeNull();
  });

  it("Google Maps e Waze abrem com o endereço e a rota", () => {
    const address = "Rua das Flores, 120, Centro, Pouso Alegre, Brasil";
    expect(mapLink("google", address)).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=Rua%20das%20Flores%2C%20120%2C%20Centro%2C%20Pouso%20Alegre%2C%20Brasil&dir_action=navigate",
    );
    expect(mapLink("waze", address)).toBe(
      "https://waze.com/ul?q=Rua%20das%20Flores%2C%20120%2C%20Centro%2C%20Pouso%20Alegre%2C%20Brasil&navigate=yes",
    );
  });

  it("WhatsApp com o celular do cliente e a mensagem pronta", () => {
    const text = courierHello("Rafael", "Brasa do Bairro");
    expect(text).toBe("Olá! Sou o Rafael, entregador do seu pedido da Brasa do Bairro.");
    expect(whatsappLink("(35) 90000-0000", text)).toBe(
      `https://wa.me/5535900000000?text=${encodeURIComponent(text)}`,
    );
  });
});
