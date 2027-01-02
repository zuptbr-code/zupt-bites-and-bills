// Ajustes do teste no celular da loja só pelo link (docs/plano-so-pelo-link.md), pedidos do dono em
// 02/01/2027 ("Pode fazer os três ajustes sim"):
// (a) no modo da loja, o Início e a Buscar esperam o banco com o desenho da página da loja (sem a
//     setinha e com a barra de baixo sem "Buscar"), e não com o desenho do Início da Zupz;
// (b) no modo da loja, a sacola vazia diz "Escolha os itens da loja e monte o seu pedido.";
// (c) o pedido com retirada, recusado ou cancelado, diz "você só paga na retirada".
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StoreModeSketch } from "@/components/StoreModeSketch";
import {
  STORE_MODE_KEY,
  STORE_MODE_SKETCH,
  readStoreMode,
  storeModeSketchScript,
} from "@/lib/modo-da-loja";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The router's ScriptOnce: on the server, the script in the page; in the app, nothing.
const router = vi.hoisted(() => ({ server: false }));
vi.mock("@tanstack/react-router", () => ({
  ScriptOnce: ({ children }: { children: string }) =>
    router.server ? <script dangerouslySetInnerHTML={{ __html: children }} /> : null,
}));

const read = (path: string) => readFileSync(path, "utf8");
const html = document.documentElement;
const marked = () => html.hasAttribute(STORE_MODE_SKETCH);
const normal = <p data-normal="">O desenho do Início da Zupz</p>;

/** Runs the small script as the phone runs it, with `saved` as the store mode on the phone. */
function runScript(saved: string | null) {
  html.removeAttribute(STORE_MODE_SKETCH);
  if (saved === null) localStorage.removeItem(STORE_MODE_KEY);
  else localStorage.setItem(STORE_MODE_KEY, saved);
  new Function(storeModeSketchScript())();
  return marked();
}

/** The two style rules of the drawings, from styles.css, in the page. */
function addStyles() {
  const css = read("src/styles.css");
  const start = css.indexOf("[data-esboco-modo-da-loja],");
  expect(start).toBeGreaterThan(0);
  const style = document.createElement("style");
  style.textContent = css.slice(start);
  document.head.appendChild(style);
}

const displayOf = (element: Element | null) => (element ? getComputedStyle(element).display : null);

beforeEach(() => {
  localStorage.clear();
  html.removeAttribute(STORE_MODE_SKETCH);
  router.server = false;
});

afterEach(() => {
  document.body.innerHTML = "";
  document.head.innerHTML = "";
  localStorage.clear();
  html.removeAttribute(STORE_MODE_SKETCH);
  vi.restoreAllMocks();
});

describe("(a) o script pequeno: a marca só com um modo da loja guardado no celular", () => {
  it("marca com o endereço de uma loja; sem modo, nada muda", () => {
    expect(runScript("curto-burguer")).toBe(true);
    expect(runScript(" brasa-do-bairro ")).toBe(true);
    expect(runScript(null)).toBe(false);
    expect(runScript("")).toBe(false);
  });

  it("lê o que está guardado do mesmo jeito que as regras do modo", () => {
    for (const saved of [
      "curto-burguer",
      "cantina-da-nona",
      "Curto Burguer",
      "curto_burguer",
      "-curto",
      "curto-",
      "curto--burguer",
      "a".repeat(100),
      "a".repeat(101),
      "<script>",
      "  ",
    ]) {
      expect(runScript(saved), saved).toBe(readStoreMode(saved) !== null);
    }
  });

  it("sem acesso ao que fica guardado no celular, nada muda e nenhum erro aparece", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("sem acesso");
    });
    expect(() => new Function(storeModeSketchScript())()).not.toThrow();
    expect(marked()).toBe(false);
  });
});

describe("(a) o desenho enquanto o Início e a Buscar esperam", () => {
  let root: Root | null = null;

  afterEach(() => {
    act(() => root?.unmount());
    root = null;
  });

  function showInApp() {
    const place = document.createElement("div");
    document.body.appendChild(place);
    root = createRoot(place);
    act(() => root?.render(<StoreModeSketch normal={normal} />));
    return place;
  }

  it("sem o modo da loja no celular, o desenho de sempre", () => {
    const place = showInApp();
    expect(place.querySelector("[data-normal]")).not.toBeNull();
    expect(place.querySelector('[aria-busy="true"]')).toBeNull();
    expect(place.querySelector("script")).toBeNull();
  });

  it("com o modo da loja, o desenho da página da loja: sem setinha e sem Buscar embaixo", () => {
    localStorage.setItem(STORE_MODE_KEY, "curto-burguer");
    const place = showInApp();
    expect(place.querySelector("[data-normal]")).toBeNull();
    const sketch = place.querySelector('[role="status"][aria-busy="true"]');
    expect(sketch?.textContent).toContain("Carregando…");
    expect(place.querySelector(".lucide-arrow-left")).toBeNull();
    // Os botões de cima da página da loja continuam: procurar, compartilhar e favoritar.
    expect(place.querySelector(".lucide-share-2")).not.toBeNull();
    expect(place.querySelector(".lucide-heart")).not.toBeNull();
    const menu = place.querySelector(".fixed.bottom-0");
    expect(menu?.getAttribute("aria-hidden")).toBe("true");
    expect(menu?.className).toContain("grid-cols-3");
    expect(menu?.textContent).toBe("InícioPedidosPerfil");
  });

  it("o desenho da loja aberta pelo link continua o de antes (com a setinha e sem menu)", async () => {
    const { StoreSkeleton } = await import("@/components/StoreSkeleton");
    const place = document.createElement("div");
    document.body.appendChild(place);
    root = createRoot(place);
    act(() => root?.render(<StoreSkeleton store={{ name: "Curto Burguer" }} />));
    expect(place.querySelector(".lucide-arrow-left")).not.toBeNull();
    expect(place.querySelector(".fixed.bottom-0")).toBeNull();
    expect(place.querySelector("h1")?.textContent).toBe("Curto Burguer");
  });
});

describe("(a) a página que vem do servidor, antes de o app rodar", () => {
  let root: Root | null = null;

  afterEach(() => {
    act(() => root?.unmount());
    root = null;
  });

  /** The page as the server sends it; the phone runs the script, which then leaves the page. */
  function pageFromServer(saved: string | null) {
    router.server = true;
    const text = renderToString(<StoreModeSketch normal={normal} />);
    router.server = false;
    const place = document.createElement("div");
    place.innerHTML = text;
    document.body.appendChild(place);
    const script = place.querySelector("script");
    expect(script?.textContent).toBe(storeModeSketchScript());
    if (saved !== null) localStorage.setItem(STORE_MODE_KEY, saved);
    new Function(script?.textContent ?? "")();
    script?.remove();
    return place;
  }

  it("o servidor manda os dois desenhos; com o modo da loja, só o da loja aparece", () => {
    addStyles();
    const place = pageFromServer("curto-burguer");
    expect(marked()).toBe(true);
    expect(displayOf(place.querySelector("[data-esboco-zupz]"))).toBe("none");
    expect(displayOf(place.querySelector("[data-esboco-modo-da-loja]"))).toBe("block");
  });

  it("sem o modo da loja, só o desenho de sempre aparece", () => {
    addStyles();
    const place = pageFromServer(null);
    expect(marked()).toBe(false);
    expect(displayOf(place.querySelector("[data-esboco-zupz]"))).toBe("block");
    expect(displayOf(place.querySelector("[data-esboco-modo-da-loja]"))).toBe("none");
  });

  it("quando o app roda, fica só o desenho certo, sem erro de encaixe, e a marca sai", () => {
    for (const saved of ["curto-burguer", null]) {
      html.removeAttribute(STORE_MODE_SKETCH);
      localStorage.clear();
      const place = pageFromServer(saved);
      const errors: unknown[] = [];
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
      act(() => {
        root = hydrateRoot(place, <StoreModeSketch normal={normal} />, {
          onRecoverableError: (error) => errors.push(error),
        });
      });
      expect(errors).toEqual([]);
      expect(consoleError).not.toHaveBeenCalled();
      consoleError.mockRestore();
      expect(place.querySelector("[data-esboco-zupz]")).toBeNull();
      expect(place.querySelector("[data-esboco-modo-da-loja]")).toBeNull();
      expect(place.querySelector("[data-normal]") !== null).toBe(saved === null);
      expect(place.querySelector(".lucide-arrow-left")).toBeNull();
      expect(marked()).toBe(false);
      act(() => root?.unmount());
      root = null;
      place.remove();
    }
  });
});

describe("(a) no app", () => {
  it("o Início e a Buscar esperam com o desenho que o modo escolhe", () => {
    const provider = read("src/components/AppProvider.tsx");
    expect(provider).toContain(
      "if (homePage) return <StoreModeSketch normal={<HomeSkeleton />} />;",
    );
    expect(provider).toContain(
      "if (searchPage) return <StoreModeSketch normal={<SearchSkeleton />} />;",
    );
  });

  it("a marca do script pode estar na página quando o app roda", () => {
    expect(read("src/routes/__root.tsx")).toContain('<html lang="pt-BR" suppressHydrationWarning>');
  });

  it("sem mudança no banco", () => {
    expect(read("src/components/StoreModeSketch.tsx")).not.toMatch(/supabase|bancos|catalog-db/);
  });
});

describe("(b) e (c) os textos", () => {
  it("(b) a sacola vazia no modo da loja fala dos itens da loja; fora dele, como antes", () => {
    expect(read("src/routes/sacola.tsx")).toMatch(
      /\{mode\s*\?\s*"Escolha os itens da loja e monte o seu pedido\."\s*:\s*"Escolha uma loja e monte o seu pedido\."\}/,
    );
  });

  it("(c) o pedido recusado ou cancelado: com retirada, paga na retirada; com entrega, como antes", () => {
    const order = read("src/routes/pedido.$numero.tsx");
    expect(order).toContain("const pickup = order.pickup === true;");
    expect(order).toMatch(
      /\{pickup\s*\?\s*"Nada foi cobrado: no Zupz você só paga na retirada\."\s*:\s*"Nada foi cobrado: no Zupz você só paga na entrega\."\}/,
    );
    // A mesma palavra da sacola para quem retira.
    expect(read("src/routes/sacola.tsx")).toContain('"Você paga na retirada"');
  });
});
