import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mapLink, storeMapAddress } from "@/lib/maps";

// Polimento 71: no pedido de retirada, "Como chegar" abre o mapa com o caminho até a loja.
const page = readFileSync("src/routes/pedido.$numero.tsx", "utf8");

describe("Polimento 71: Como chegar na loja", () => {
  it("o link leva ao caminho até a loja no Google Maps, sem chave", () => {
    const place = storeMapAddress({
      street: "Rua dos Ipês",
      number: "210",
      complement: "",
      district: "Jardim Novo",
      city: "Pouso Alegre",
    } as never);
    expect(place).toBe("Rua dos Ipês, 210, Jardim Novo, Pouso Alegre, Brasil");
    const link = mapLink("google", place ?? "");
    expect(link).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/);
    expect(link).not.toMatch(/key=/);
  });

  it("só no pedido de retirada, e só com o endereço da loja", () => {
    expect(page).toContain(
      "const storeMap = pickup ? storeMapAddress(store?.address ?? null) : null;",
    );
    expect(page).toMatch(/\{storeMap && \(\s*<a\s+data-como-chegar=""/);
    expect(page).toContain('href={mapLink("google", storeMap)}');
    expect(page).toContain('rel="noopener noreferrer"');
    expect(page).toMatch(/Como chegar\s*<\/a>/);
  });
});
