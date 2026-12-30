// Etapa 109 do plano final: o site pede ao navegador que outro site não mostre o Zupz dentro dele.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FRAME_PROTECTION, withFrameProtection } from "@/lib/protecao-do-site";

const entry = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@tanstack/react-start/server-entry", () => ({ default: entry }));

const page = () =>
  new Response("<html><body>Zupz</body></html>", {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  entry.fetch.mockReset();
});

describe("Etapa 109: a regra", () => {
  it("pede que só o próprio Zupz mostre o site numa moldura e não muda mais nada", async () => {
    const res = withFrameProtection(page());
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(res.headers.get("content-security-policy")).toBe("frame-ancestors 'self'");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await res.text()).toBe("<html><body>Zupz</body></html>");
  });

  it("é só o pedido da moldura: nada que barre captcha, Google, fotos, fontes ou mapa", () => {
    expect(FRAME_PROTECTION).toEqual({
      "X-Frame-Options": "SAMEORIGIN",
      "Content-Security-Policy": "frame-ancestors 'self'",
    });
    const res = withFrameProtection(page());
    const names = [...res.headers.keys()];
    expect(names.sort()).toEqual(["content-security-policy", "content-type", "x-frame-options"]);
    // O "só por https" já vem da Vercel e do Lovable: aqui ele não é repetido.
    expect(res.headers.get("strict-transport-security")).toBeNull();
  });

  it("mantém um cabeçalho que a resposta já tem", () => {
    const own = new Response("x", {
      headers: { "Content-Security-Policy": "frame-ancestors 'none'" },
    });
    const res = withFrameProtection(own);
    expect(res.headers.get("content-security-policy")).toBe("frame-ancestors 'none'");
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });

  it("uma resposta que não pode ser mudada (um redirecionamento) sai copiada, com o mesmo destino", async () => {
    const original = Response.redirect("https://zupz.com.br/entrar", 302);
    expect(() => original.headers.set("x-teste", "1")).toThrow();
    const res = withFrameProtection(original);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("https://zupz.com.br/entrar");
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(res.headers.get("content-security-policy")).toBe("frame-ancestors 'self'");
  });

  it("uma resposta sem corpo continua sem corpo", async () => {
    const res = withFrameProtection(new Response(null, { status: 304 }));
    expect(res.status).toBe(304);
    expect(res.body).toBeNull();
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });
});

describe("Etapa 109: o servidor do app", () => {
  it("no site montado para publicar, as páginas saem com a proteção", async () => {
    vi.stubEnv("DEV", false);
    entry.fetch.mockResolvedValueOnce(page());
    const server = (await import("@/server")).default;
    const res = await server.fetch(new Request("https://zupz.com.br/"), {}, {});
    expect(res.status).toBe(200);
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(res.headers.get("content-security-policy")).toBe("frame-ancestors 'self'");
    expect(await res.text()).toContain("Zupz");
  });

  it("a página de erro também sai com a proteção", async () => {
    vi.stubEnv("DEV", false);
    vi.spyOn(console, "error").mockImplementation(() => {});
    entry.fetch.mockRejectedValueOnce(new Error("quebrou"));
    const server = (await import("@/server")).default;
    const res = await server.fetch(new Request("https://zupz.com.br/"), {}, {});
    expect(res.status).toBe(500);
    expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(res.headers.get("x-frame-options")).toBe("SAMEORIGIN");
  });

  it("no servidor de desenvolvimento (a prévia do Lovable, dentro do editor) sai como antes", async () => {
    vi.stubEnv("DEV", true);
    entry.fetch.mockResolvedValueOnce(page());
    const server = (await import("@/server")).default;
    const res = await server.fetch(new Request("http://127.0.0.1:8091/"), {}, {});
    expect(res.headers.get("x-frame-options")).toBeNull();
    expect(res.headers.get("content-security-policy")).toBeNull();
  });

  it("o app não usa moldura nenhuma: o 'self' não barra nada do próprio Zupz", () => {
    const dir = path.resolve(__dirname, "..");
    const files = ["routes", "components", "lib"].flatMap((sub) =>
      readdirRecursive(path.join(dir, sub)),
    );
    const withFrame = files.filter((file) => /<iframe|createElement\(["']iframe/.test(read(file)));
    expect(withFrame).toEqual([]);
  });
});

function read(file: string) {
  return readFileSync(file, "utf8");
}

function readdirRecursive(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return readdirRecursive(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}
