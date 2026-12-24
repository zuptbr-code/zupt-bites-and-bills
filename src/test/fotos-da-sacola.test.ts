import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 28 (7.63): as fotos da sacola como as da loja.
describe("As fotos da sacola (Polimento 28)", () => {
  const bag = readFileSync("src/routes/sacola.tsx", "utf8");

  it("ficam num quadro: brilho enquanto chegam, entrada suave e o Z se não abrirem", () => {
    expect(bag).toContain('frame="size-[62px] shrink-0 rounded-[14px]"');
    expect(bag).toContain('className="object-cover"');
    expect(bag).toContain("data-foto-da-sacola");
  });

  it("o tamanho e os cantos continuam os de antes", () => {
    expect(bag).toContain("width={62}");
    expect(bag).toContain("height={62}");
    expect(bag).not.toContain('className="size-[62px] rounded-[14px] object-cover"');
  });
});
