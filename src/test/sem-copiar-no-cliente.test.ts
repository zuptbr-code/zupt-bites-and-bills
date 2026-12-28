// Plano de polimento, Etapa T12 (docs/plano-polimento.md; pedido do dono em 27/12/2026: "Isso que
// eu não queria"): no app do cliente, segurar o dedo num texto não marca nem abre o "Copiar".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { areaHome } from "@/lib/areas";

const css = readFileSync("src/styles.css", "utf8");
const root = readFileSync("src/routes/__root.tsx", "utf8");
const read = (path: string) => readFileSync(path, "utf8");

describe("Etapa T12: os textos do app do cliente sem o Copiar", () => {
  it("o texto não marca, e os campos de escrever e o que pode copiar continuam", () => {
    expect(css).toMatch(
      /\[data-sem-copiar\] body \{\s*-webkit-user-select: none;\s*user-select: none;\s*-webkit-touch-callout: none;\s*\}/,
    );
    expect(css).toMatch(
      /\[data-sem-copiar\] :is\(input, textarea, select, \[contenteditable\]:not\(\[contenteditable="false"\]\)\),\s*\[data-sem-copiar\] \[data-pode-copiar\],\s*\[data-sem-copiar\] \[data-pode-copiar\] \* \{\s*-webkit-user-select: text;\s*user-select: text;\s*-webkit-touch-callout: default;\s*\}/,
    );
  });

  it("só no app do cliente: o Painel da loja, o entregador e o Painel da Zupt não mudam", () => {
    expect(root).toContain('areaHome(state.location.pathname) === "/"');
    expect(root).toContain(
      'document.documentElement.toggleAttribute("data-sem-copiar", customerArea)',
    );
    expect(areaHome("/loja/brasa-do-bairro")).toBe("/");
    expect(areaHome("/pedido/1042")).toBe("/");
    expect(areaHome("/painel/brasa-do-bairro")).toBe("/painel");
    expect(areaHome("/entregador")).toBe("/entregador");
    expect(areaHome("/admin/lojas")).toBe("/admin");
  });

  it("a marcação só começa onde pode copiar (o toque duplo não pula para o endereço)", () => {
    expect(root).toMatch(/document\.addEventListener\("selectstart", onSelectStart\)/);
    expect(root).toMatch(/if \(!element\?\.closest\(CAN_COPY\)\) event\.preventDefault\(\);/);
    expect(root).toContain("[data-pode-copiar]");
  });

  it("o número do pedido e o endereço continuam podendo ser copiados", () => {
    const order = read("src/routes/pedido.$numero.tsx");
    expect(order.match(/Pedido <span data-pode-copiar="">\{numero\}<\/span>/g)).toHaveLength(2);
    expect(order).toMatch(/<p data-pode-copiar="" className="text-\[15px\]">\s*\{storeAddressLine/);
    expect(read("src/routes/sacola.tsx")).toMatch(
      /<p data-pode-copiar="" className="text-base font-semibold">\s*\{storeAddressLine\(store\.address\)/,
    );
    expect(read("src/routes/loja.$slug_.sobre.tsx")).toContain(
      '<span data-pode-copiar="">{address}</span>',
    );
  });

  it("o pinçar para aumentar continua", () => {
    const head = read("src/routes/__root.tsx") + read("src/lib/head.ts");
    expect(head).not.toMatch(/user-scalable=no|maximum-scale=1(\D|$)/);
  });
});
