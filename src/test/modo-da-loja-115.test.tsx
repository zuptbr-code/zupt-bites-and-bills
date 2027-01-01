// Etapa 115 (docs/plano-so-pelo-link.md): o modo da loja. Quem abre o link (ou o QR code) de uma
// "Loja só pelo link" vê o Zupz como o app da própria loja: o Início e a Buscar abrem a loja, a
// barra de baixo fica sem "Buscar", a página da loja fica sem a setinha (e com a barra de baixo),
// a sacola vazia e o pedido recusado voltam para a loja, e o Perfil fica sem "Quero vender no
// Zupz" e "Quero fazer entregas" (D6). Começa só pelo link da loja; termina ao abrir outra loja ou
// quando a loja desliga o botão (D7). Fica guardado só no celular.
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sampleCatalog, setStoreLinkAllowed, setStoreLinkOnly, type Catalog } from "@/lib/catalog";
import {
  STORE_MODE_KEY,
  activeStoreMode,
  bottomTabsOf,
  homeOf,
  modeAfterOpening,
  onFirstPage,
  pagePath,
  readStoreMode,
  storeModeEnds,
  storeModeStore,
  storePageBack,
} from "@/lib/modo-da-loja";
import type { Store } from "@/lib/sample-data";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const BRASA = "brasa-do-bairro";
const CANTINA = "cantina-da-nona";

/** The example catalog with the stores given as "Loja só pelo link" (liberated and on). */
function withLinkOnly(...slugs: string[]): Catalog {
  return slugs.reduce(
    (catalog, slug) => setStoreLinkOnly(setStoreLinkAllowed(catalog, slug, true), slug, true),
    sampleCatalog,
  );
}

function storeOf(catalog: Catalog, slug: string): Store {
  const store = catalog.stores.find((one) => one.slug === slug);
  if (!store) throw new Error(`sem a loja ${slug}`);
  return store;
}

const read = (path: string) => readFileSync(path, "utf8");

describe("Etapa 115: as regras do modo da loja", () => {
  it("o valor guardado vale só com o jeito de um endereço de loja", () => {
    expect(readStoreMode(BRASA)).toBe(BRASA);
    expect(readStoreMode(`  ${BRASA}  `)).toBe(BRASA);
    for (const wrong of [
      null,
      undefined,
      "",
      "Brasa",
      "../x",
      "a b",
      "<x>",
      "-a",
      "a-",
      "a".repeat(101),
    ])
      expect(readStoreMode(wrong)).toBeNull();
  });

  it("o endereço da página é lido de um jeito só", () => {
    expect(pagePath("/loja/brasa-do-bairro/")).toBe("/loja/brasa-do-bairro");
    expect(pagePath("/")).toBe("/");
    expect(pagePath("")).toBe("/");
    expect(pagePath("/loja/caf%C3%A9")).toBe("/loja/café");
    expect(pagePath("/loja/%E0%A4%A")).toBe("/loja/%E0%A4%A");
  });

  it("a primeira página da visita: o link aberto, enquanto a pessoa não saiu dela", () => {
    expect(onFirstPage("/loja/brasa-do-bairro", "/loja/brasa-do-bairro", false)).toBe(true);
    expect(onFirstPage("/loja/brasa-do-bairro/", "/loja/brasa-do-bairro", false)).toBe(true);
    expect(onFirstPage("/loja/brasa-do-bairro", "/loja/brasa-do-bairro", true)).toBe(false);
    expect(onFirstPage("/", "/loja/brasa-do-bairro", false)).toBe(false);
    expect(onFirstPage(null, "/loja/brasa-do-bairro", false)).toBe(false);
  });

  it("só a loja só pelo link que os clientes veem faz o modo", () => {
    const on = withLinkOnly(BRASA);
    expect(storeModeStore(storeOf(on, BRASA), on)).toBe(true);
    expect(storeModeStore(storeOf(on, CANTINA), on)).toBe(false);
    const freed = setStoreLinkAllowed(sampleCatalog, BRASA, true);
    expect(storeModeStore(storeOf(freed, BRASA), freed)).toBe(false);
    const paused = { ...storeOf(on, BRASA), status: "suspensa" } as Store;
    expect(storeModeStore(paused, on)).toBe(false);
    const empty = { ...on, items: on.items.filter((item) => item.storeSlug !== BRASA) };
    expect(storeModeStore(storeOf(empty, BRASA), empty)).toBe(false);
    expect(storeModeStore(undefined, on)).toBe(false);
  });

  it("abrir uma loja: a mesma mantém; outra termina (D7) e só começa o dela pelo link", () => {
    expect(modeAfterOpening(BRASA, BRASA, false)).toBe(BRASA);
    expect(modeAfterOpening(BRASA, CANTINA, false)).toBeNull();
    expect(modeAfterOpening(BRASA, CANTINA, true)).toBe(CANTINA);
    expect(modeAfterOpening(null, BRASA, true)).toBe(BRASA);
    expect(modeAfterOpening(null, BRASA, false)).toBeNull();
  });

  it("o modo termina quando a loja desliga o botão ou perde a liberação", () => {
    const on = withLinkOnly(BRASA);
    expect(storeModeEnds(BRASA, on)).toBe(false);
    expect(storeModeEnds(BRASA, setStoreLinkOnly(on, BRASA, false))).toBe(true);
    expect(storeModeEnds(BRASA, setStoreLinkAllowed(on, BRASA, false))).toBe(true);
    expect(storeModeEnds(null, on)).toBe(false);
    // Sem a loja no catálogo não dá para saber: espera, sem apagar.
    expect(storeModeEnds("loja-que-saiu", on)).toBe(false);
  });

  it("o modo vale com a loja ligada, vista pelos clientes e com a cidade não fechada", () => {
    const on = withLinkOnly(BRASA);
    expect(activeStoreMode(BRASA, on, true)).toBe(BRASA);
    expect(activeStoreMode(BRASA, on, undefined)).toBe(BRASA);
    expect(activeStoreMode(BRASA, on, false)).toBeNull();
    expect(activeStoreMode(BRASA, sampleCatalog, true)).toBeNull();
    expect(activeStoreMode("loja-que-saiu", on, true)).toBeNull();
    expect(activeStoreMode(null, on, true)).toBeNull();
  });

  it("para onde vai cada Início e cada Voltar, e a barra de baixo", () => {
    expect(homeOf(null)).toEqual({ to: "/" });
    expect(homeOf(BRASA)).toEqual({ to: "/loja/$slug", slug: BRASA });
    expect(bottomTabsOf(null)).toEqual(["inicio", "buscar", "pedidos", "perfil"]);
    expect(bottomTabsOf(BRASA)).toEqual(["inicio", "pedidos", "perfil"]);
    expect(storePageBack(BRASA, BRASA, false)).toBe(false);
    expect(storePageBack(BRASA, BRASA, true)).toBe(true);
    expect(storePageBack(BRASA, CANTINA, false)).toBe(true);
    expect(storePageBack(null, BRASA, false)).toBe(true);
  });
});

// The device part, with the router, the app and the cities pretended.
const fake = vi.hoisted(() => ({
  pathname: "/",
  catalog: null as unknown,
  cityOpen: true as boolean | undefined,
}));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => string }) =>
    select({ location: { pathname: fake.pathname } }),
  Navigate: () => null,
}));
vi.mock("@/components/AppProvider", () => ({ useApp: () => ({ catalog: fake.catalog }) }));
vi.mock("@/components/useCityStores", () => ({ useStoreCityOpen: () => fake.cityOpen }));

type StoreModeModule = typeof import("@/components/StoreMode");

describe("Etapa 115: o modo da loja no celular", () => {
  let root: Root | null = null;
  let place: HTMLElement;
  let mode: StoreModeModule;

  /** Opens the app on `first` (the link opened), as a page load does. */
  async function openApp(first: string, catalog: Catalog) {
    window.history.replaceState({}, "", first);
    fake.pathname = first.split("?")[0] ?? first;
    fake.catalog = catalog;
    vi.resetModules();
    mode = await import("@/components/StoreMode");
  }

  function StorePage({ store, preview = false }: { store: Store; preview?: boolean }) {
    mode.useStoreOpened(store, preview);
    return null;
  }

  function Shown() {
    return <p data-modo="">{mode.useStoreMode() ?? "zupz"}</p>;
  }

  /** Shows a page (the store page when `store` is given) at `pathname`, with the app frame. */
  function show(pathname: string, store?: Store, preview = false) {
    fake.pathname = pathname;
    // As in the app: the page first, the keeper of the frame after it.
    act(() =>
      root?.render(
        <>
          {store && <StorePage store={store} preview={preview} />}
          <Shown />
          <mode.StoreModeKeeper />
        </>,
      ),
    );
  }

  const shown = () => place.querySelector("[data-modo]")?.textContent;
  const saved = () => localStorage.getItem(STORE_MODE_KEY);

  beforeEach(() => {
    localStorage.clear();
    fake.cityOpen = true;
    place = document.createElement("div");
    document.body.appendChild(place);
    root = createRoot(place);
  });

  afterEach(() => {
    act(() => root?.unmount());
    root = null;
    document.body.innerHTML = "";
    localStorage.clear();
  });

  it("o link da loja ligada começa o modo, guardado no celular", async () => {
    const on = withLinkOnly(BRASA);
    await openApp(`/loja/${BRASA}`, on);
    show(`/loja/${BRASA}`, storeOf(on, BRASA));
    expect(saved()).toBe(BRASA);
    expect(shown()).toBe(BRASA);
    // Ir para Pedidos e voltar pelo "Início": continua no modo.
    show("/pedidos");
    show(`/loja/${BRASA}`, storeOf(on, BRASA));
    expect(shown()).toBe(BRASA);
  });

  it('o link com um "/" no fim ou com coisas depois do "?" também começa', async () => {
    const on = withLinkOnly(BRASA);
    await openApp(`/loja/${BRASA}/?fbclid=abc`, on);
    show(`/loja/${BRASA}`, storeOf(on, BRASA));
    expect(saved()).toBe(BRASA);
  });

  it("o link de uma loja com o botão desligado não começa", async () => {
    await openApp(`/loja/${BRASA}`, sampleCatalog);
    show(`/loja/${BRASA}`, storeOf(sampleCatalog, BRASA));
    expect(saved()).toBeNull();
    expect(shown()).toBe("zupz");
  });

  it("abrir a loja por dentro do app (Favoritos) não começa: só pelo link", async () => {
    const on = withLinkOnly(BRASA);
    await openApp("/", on);
    show("/");
    show("/favoritos");
    show(`/loja/${BRASA}`, storeOf(on, BRASA));
    expect(saved()).toBeNull();
    expect(shown()).toBe("zupz");
  });

  it("voltar para a página do link depois de sair dela não começa de novo", async () => {
    await openApp(`/loja/${BRASA}`, sampleCatalog);
    show(`/loja/${BRASA}`, storeOf(sampleCatalog, BRASA));
    show("/pedidos");
    const on = withLinkOnly(BRASA);
    fake.catalog = on;
    show(`/loja/${BRASA}`, storeOf(on, BRASA));
    expect(saved()).toBeNull();
  });

  it("a loja liga o botão com a página já aberta: não começa (só ao abrir com o botão ligado)", async () => {
    await openApp(`/loja/${BRASA}`, sampleCatalog);
    show(`/loja/${BRASA}`, storeOf(sampleCatalog, BRASA));
    expect(saved()).toBeNull();
    // A loja liga o botão, e o app lê a lista de novo com a página ainda aberta.
    const on = withLinkOnly(BRASA);
    fake.catalog = on;
    show(`/loja/${BRASA}`, storeOf(on, BRASA));
    expect(saved()).toBeNull();
    expect(shown()).toBe("zupz");
  });

  it("abrir outra loja (pelos Favoritos) termina o modo (D7)", async () => {
    const on = withLinkOnly(BRASA);
    await openApp(`/loja/${BRASA}`, on);
    show(`/loja/${BRASA}`, storeOf(on, BRASA));
    show("/favoritos");
    show(`/loja/${CANTINA}`, storeOf(on, CANTINA));
    expect(saved()).toBeNull();
    expect(shown()).toBe("zupz");
  });

  it("o link de outra loja só pelo link troca o modo; o de uma loja normal termina", async () => {
    const both = withLinkOnly(BRASA, CANTINA);
    localStorage.setItem(STORE_MODE_KEY, BRASA);
    await openApp(`/loja/${CANTINA}`, both);
    show(`/loja/${CANTINA}`, storeOf(both, CANTINA));
    expect(saved()).toBe(CANTINA);

    act(() => root?.unmount());
    root = createRoot(place);
    const onlyBrasa = withLinkOnly(BRASA);
    localStorage.setItem(STORE_MODE_KEY, BRASA);
    await openApp(`/loja/${CANTINA}`, onlyBrasa);
    show(`/loja/${CANTINA}`, storeOf(onlyBrasa, CANTINA));
    expect(saved()).toBeNull();
  });

  it("o app instalado (Início) continua no modo; a loja desliga o botão e o modo termina", async () => {
    const on = withLinkOnly(BRASA);
    localStorage.setItem(STORE_MODE_KEY, BRASA);
    await openApp("/", on);
    show("/");
    expect(shown()).toBe(BRASA);
    fake.catalog = setStoreLinkOnly(on, BRASA, false);
    show("/pedidos");
    expect(shown()).toBe("zupz");
    expect(saved()).toBeNull();
  });

  it("a prévia dos painéis não mexe no modo", async () => {
    const on = withLinkOnly(BRASA);
    localStorage.setItem(STORE_MODE_KEY, BRASA);
    await openApp(`/loja/${CANTINA}?previa=painel`, on);
    show(`/loja/${CANTINA}`, storeOf(on, CANTINA), true);
    expect(saved()).toBe(BRASA);
  });

  it("com a cidade da loja fechada o modo não vale, e volta quando ela abre", async () => {
    const on = withLinkOnly(BRASA);
    localStorage.setItem(STORE_MODE_KEY, BRASA);
    await openApp("/pedidos", on);
    fake.cityOpen = false;
    show("/pedidos");
    expect(shown()).toBe("zupz");
    expect(saved()).toBe(BRASA);
    fake.cityOpen = true;
    show("/perfil");
    expect(shown()).toBe(BRASA);
  });

  it("um valor guardado estranho, ou de uma loja que saiu, vale como o Zupz normal", async () => {
    localStorage.setItem(STORE_MODE_KEY, "../x");
    await openApp("/", withLinkOnly(BRASA));
    show("/");
    expect(shown()).toBe("zupz");

    localStorage.setItem(STORE_MODE_KEY, "loja-que-saiu");
    await openApp("/", withLinkOnly(BRASA));
    show("/perfil");
    expect(shown()).toBe("zupz");
    expect(saved()).toBe("loja-que-saiu");
  });
});

describe("Etapa 115: as telas", () => {
  it("a barra de baixo: sem Buscar no modo, e o Início abre a loja", () => {
    const nav = read("src/components/BottomNav.tsx");
    expect(nav).toContain("const mode = useStoreMode();");
    expect(nav).toContain("bottomTabsOf(mode)");
    expect(nav).toContain('mode === null ? "grid-cols-4" : "grid-cols-3"');
    expect(nav).toMatch(/id === "inicio" && mode !== null[\s\S]*?to="\/loja\/\$slug"/);
  });

  it("o Início e a Buscar abrem a loja no modo", () => {
    for (const [path, normal] of [
      ["src/routes/index.tsx", "ZupzHome"],
      ["src/routes/buscar.tsx", "ZupzSearch"],
    ] as const) {
      const text = read(path);
      expect(text).toContain(
        `return mode === null ? <${normal} /> : <ToStoreModeStore slug={mode} />;`,
      );
    }
    const mode = read("src/components/StoreMode.tsx");
    expect(mode).toContain('<Navigate to="/loja/$slug" params={{ slug }} replace />');
  });

  it("a página da loja: começa ou termina o modo, sem setinha e com a barra de baixo no modo", () => {
    const page = read("src/routes/loja.$slug.tsx");
    expect(page).toContain("useStoreOpened(store, preview);");
    expect(page).toContain("const home = !storePageBack(mode, store.slug, preview);");
    expect(page).toContain(
      "{home ? <span /> : <BackLink store={store} from={from} className={roundButton} />}",
    );
    expect(page).toContain(
      "{!home && <BackLink store={store} from={from} className={topBarButton} />}",
    );
    expect(page).toMatch(
      /\{home \? \([\s\S]*?<BottomNav active="inicio">[\s\S]*?data-barra-sacola/,
    );
    // Fora do modo, a barra da sacola continua a de antes.
    expect(page).toContain(
      "fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
    );
  });

  it("a sacola vazia e o pedido recusado ou cancelado voltam para a loja", () => {
    const bag = read("src/routes/sacola.tsx");
    expect(bag).toContain("const mode = useStoreMode();");
    expect(bag).toMatch(
      /\{mode \? \(\s*<Link\s+to="\/loja\/\$slug"\s+params=\{\{ slug: mode \}\}\s+aria-label="Voltar"/,
    );
    // O botão do meio: só "Voltar para a loja", para a loja do modo; fora do modo, como antes.
    expect(bag).toMatch(
      /\{mode \? \(\s*<Link\s+to="\/loja\/\$slug"\s+params=\{\{ slug: mode \}\}\s+data-voltar-para-a-loja=""[\s\S]{0,200}Voltar para a loja\s*<\/Link>\s*\) : emptiedStore \? \(/,
    );
    const order = read("src/routes/pedido.$numero.tsx");
    const inMode = order.slice(
      order.indexOf("{mode ? ("),
      order.lastIndexOf("Escolher outra loja"),
    );
    expect(inMode).toContain("Voltar para a loja");
    expect(inMode).toContain('to="/loja/$slug"');
    expect(inMode).toContain(") : (");
  });

  it("o Perfil fica sem Quero vender no Zupz e Quero fazer entregas no modo (D6)", () => {
    const profile = read("src/routes/perfil.tsx");
    const start = profile.indexOf("{!storeMode && (");
    expect(start).toBeGreaterThan(0);
    const block = profile.slice(start, profile.indexOf("Sair da conta"));
    expect(block).toContain("Quero vender no Zupz");
    expect(block).toContain("Quero fazer entregas");
  });

  it("o quadro do app guarda o modo; o app instalado continua abrindo no Início", () => {
    expect(read("src/routes/__root.tsx")).toMatch(/<StoreApproved \/>[\s\S]*?<StoreModeKeeper \/>/);
    expect(JSON.parse(read("public/manifest.webmanifest")).start_url).toBe("/");
  });

  it("sem mudança no banco: as regras não falam com o banco", () => {
    const rules = read("src/lib/modo-da-loja.ts");
    const device = read("src/components/StoreMode.tsx");
    for (const text of [rules, device]) {
      expect(text).not.toMatch(/supabase|bancos|catalog-db|from\("/);
    }
  });
});
