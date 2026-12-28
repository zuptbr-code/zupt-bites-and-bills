// Etapa 75 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
// etapas 73 a 79 no automático"): o cartaz com o QR code da loja. O QR code é feito no próprio
// aparelho e, lido por um leitor de QR code, abre o link da loja.
import { readFileSync } from "node:fs";
import jsQR from "jsqr";
import { describe, expect, it } from "vitest";

import { storeLink } from "@/lib/catalog";
import { QR_BORDER, qrFileName, qrMatrix, qrPath } from "@/lib/qr";

const read = (path: string) => readFileSync(path, "utf8");

/** Draws the code as a phone camera would see it (black on white, with the border). */
function readBack(matrix: boolean[][], scale = 6) {
  const side = (matrix.length + QR_BORDER * 2) * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  matrix.forEach((row, y) =>
    row.forEach((on, x) => {
      if (!on) return;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const at = (((y + QR_BORDER) * scale + dy) * side + (x + QR_BORDER) * scale + dx) * 4;
          pixels[at] = pixels[at + 1] = pixels[at + 2] = 0;
        }
      }
    }),
  );
  return jsQR(pixels, side, side)?.data;
}

describe("Etapa 75: o QR code da loja", () => {
  it("lido de volta, abre o link da loja", () => {
    for (const slug of ["curto-burguer", "brasa-do-bairro", "padaria-sao-joao-2"]) {
      const link = storeLink("https://zupt-bites-and-bills.lovable.app", slug);
      expect(readBack(qrMatrix(link))).toBe(link);
    }
  });

  it("o desenho tem um retângulo para cada trecho preto", () => {
    expect(qrPath([[true, true, false, true]])).toBe("M0 0h2v1h-2zM3 0h1v1h-1z");
    expect(qrPath([[false], [true]])).toBe("M0 1h1v1h-1z");
    const matrix = qrMatrix("https://zupt-bites-and-bills.lovable.app/loja/curto-burguer");
    expect(matrix.length).toBe(matrix[0]?.length);
    expect(qrPath(matrix)).toMatch(/^M\d/);
  });

  it("o nome da imagem baixada", () => {
    expect(qrFileName("curto-burguer")).toBe("qr-code-curto-burguer.png");
  });
});

describe("Etapa 75: o cartaz nos dois painéis", () => {
  it("Dados da loja abre o cartaz, ao lado do Compartilhar", () => {
    const page = read("src/routes/painel.$slug_.dados.tsx");
    expect(page).toContain('to="/painel/$slug/cartaz"');
    expect(page).toContain("Cartaz com QR code");
  });

  it("a página da loja no Painel da Zupt abre o mesmo cartaz", () => {
    expect(read("src/routes/admin.lojas_.$loja.tsx")).toContain('to="/admin/lojas/$loja/cartaz"');
    expect(read("src/routes/admin.lojas_.$loja_.cartaz.tsx")).toContain("<StorePosterScreen");
    expect(read("src/routes/painel.$slug_.cartaz.tsx")).toContain("<StorePosterScreen");
  });

  it("o cartaz: logo, nome, Peça pelo Zupt, QR code, Aponte a câmera e o link", () => {
    const poster = read("src/components/StorePoster.tsx");
    for (const text of [
      "Peça pelo Zupt",
      "Aponte a câmera do celular",
      "Imprimir",
      "Baixar o QR code",
      "size: A4 portrait",
      "<ZuptLogo",
    ]) {
      expect(poster).toContain(text);
    }
  });

  it("sem site de fora: o QR code é feito no aparelho", () => {
    const qr = read("src/lib/qr.ts");
    expect(qr).toContain('from "uqr"');
    expect(read("src/components/StorePoster.tsx")).not.toMatch(/https?:\/\/(?!www\.w3)/);
  });
});
