// Etapa 93 do plano do domínio (docs/plano-dominio.md), pedida pelo dono em 29/12/2026 ("Sim, pode
// começar a Etapa 93"; o logo: "Sim, pode seguir com os dois z com o risco rosa"): o nome que as
// pessoas veem é Zupz. Os nomes de dentro (chaves guardadas no celular, bancos, endereços e o
// e-mail de contato) continuam "zupt", de propósito.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

import { ZuptLogo } from "@/components/ZuptLogo";
import { DATA_CONTACT } from "@/lib/account";
import { backupFileName } from "@/lib/copia";
import { csvName, entriesCsvName } from "@/lib/finance";
import { ZUPT_LINK_IMAGE } from "@/lib/head";

const read = (path: string) => readFileSync(path, "utf8");

/** "Zupt" sozinho, sem ser o começo de um nome de dentro como ZuptLogo. */
const OLD_NAME = /Zupt(?![A-Za-z])/;

/**
 * Os arquivos que não são texto de tela: os dados de exemplo do banco de teste (o nome da conta de
 * dono de exemplo fica como está no banco: nenhum dado muda nesta etapa).
 */
const NOT_SCREEN_TEXT = new Set(["src/lib/test-seed.ts", "src/routeTree.gen.ts"]);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "test" ? [] : sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !NOT_SCREEN_TEXT.has(path) ? [path] : [];
  });
}

/** Every piece of text of a file (strings, templates and the text of the JSX), without comments. */
function textsOf(path: string, code = read(path)) {
  const kind = path.endsWith("x")
    ? ts.ScriptKind.TSX
    : path.endsWith(".js")
      ? ts.ScriptKind.JS
      : ts.ScriptKind.TS;
  const file = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true, kind);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    const isImportPath =
      ts.isImportDeclaration(node.parent ?? node) &&
      node === (node.parent as ts.ImportDeclaration).moduleSpecifier;
    if (
      !isImportPath &&
      (ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node) ||
        ts.isJsxText(node))
    ) {
      found.push(node.getText(file));
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

describe("Etapa 93: o nome Zupz", () => {
  it("nenhum texto das telas diz Zupt", () => {
    const files = sourceFiles("src");
    expect(files.length).toBeGreaterThan(100);
    const left = files.flatMap((path) =>
      textsOf(path)
        .filter((text) => OLD_NAME.test(text))
        .map((text) => `${path}: ${text.slice(0, 80)}`),
    );
    expect(left).toEqual([]);
  });

  it("o app instalado se chama Zupz e Zupz Entregador", () => {
    const app = JSON.parse(read("public/manifest.webmanifest"));
    const courier = JSON.parse(read("public/entregador.webmanifest"));
    expect([app.name, app.short_name]).toEqual(["Zupz", "Zupz"]);
    expect([courier.name, courier.short_name]).toEqual(["Zupz Entregador", "Zupz Entregador"]);
    const root = read("src/routes/__root.tsx");
    expect(root).toContain('content: courier ? "Zupz Entregador" : "Zupz"');
  });

  it("o aviso do celular sem título usa Zupz", () => {
    const worker = read("public/sw.js");
    expect(textsOf("public/sw.js", worker).filter((text) => OLD_NAME.test(text))).toEqual([]);
    expect(worker).toContain('aviso.title || "Zupz"');
  });

  it("o logo escreve zupz: o mesmo tamanho, e os dois z com o risco rosa", () => {
    const svg = renderToStaticMarkup(createElement(ZuptLogo));
    expect(svg).toContain('aria-label="Zupz"');
    expect(svg).toContain('viewBox="-12 -26 314 130"');
    expect(svg.match(/stroke="#FF6FA8"/g)).toHaveLength(2);
    expect(svg).toContain('d="M52 10L10 62"');
    expect(svg).toContain('d="M290 10L248 62"');
    // o "t" saiu
    expect(svg).not.toContain("M268 -14");
  });

  it("a foto do link é a nova, num arquivo novo, para o WhatsApp não usar a antiga guardada", () => {
    expect(ZUPT_LINK_IMAGE.url.endsWith("/zupz-link.png")).toBe(true);
    expect(ZUPT_LINK_IMAGE.alt).toBe("Zupz: delivery de comida, mercado, farmácia e pet");
    expect(existsSync("public/zupt-link.png")).toBe(false);
    const png = readFileSync("public/zupz-link.png");
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  it("os arquivos que o dono baixa começam com zupz", () => {
    const day = new Date(2026, 11, 29, 10, 0);
    expect(backupFileName(day)).toBe("zupz-copia-2026-12-29.json");
    expect(csvName("pedidos", day)).toBe("zupz-pedidos-2026-12-29.csv");
    expect(csvName("comissoes", day)).toBe("zupz-comissoes-2026-12-29.csv");
    expect(entriesCsvName("2026-12")).toBe("zupz-lancamentos-2026-12.csv");
  });

  it("os nomes de dentro continuam zupt, de propósito", () => {
    // o e-mail de contato é um Gmail: não troca de nome (seção 3 do plano do domínio)
    expect(DATA_CONTACT).toBe("Equipe Zupz — zupt.br@gmail.com");
    // trocar o que fica guardado no celular tiraria todo mundo da conta e esvaziaria as sacolas
    expect(read("src/lib/storage.ts")).toContain('"zupt:estado"');
    expect(read("src/lib/bancos.ts")).toContain('"zupt:verdade"');
    expect(read("src/lib/install-banner.ts")).toContain('"zupt:convite-baixar"');
    // o nome da conta de dono de exemplo no banco de teste é dado do banco: não muda
    expect(read("src/lib/test-seed.ts")).toContain('name: "Dono da Zupt"');
  });
});
