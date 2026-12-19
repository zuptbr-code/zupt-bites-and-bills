import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches the account screens of Etapa 3", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/perfil/editar").at(-1)?.routeId).toBe("/perfil_/editar");
    expect(router.matchRoutes("/favoritos").at(-1)?.routeId).toBe("/favoritos");
    expect(router.matchRoutes("/entrar").at(-1)?.routeId).toBe("/entrar");
  });

  it("matches the split bill screen of Etapa 4", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    expect(router.matchRoutes("/rachar").at(-1)?.routeId).toBe("/rachar");
  });

  it("matches the store panel screens of Etapa 5", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const id = (path: string) => router.matchRoutes(path).at(-1)?.routeId;

    expect(id("/painel/nova")).toBe("/painel/nova");
    expect(id("/painel/brasa-do-bairro/itens")).toBe("/painel/$slug_/itens");
    expect(id("/painel/brasa-do-bairro/itens/novo")).toBe("/painel/$slug_/itens_/$item");
    expect(id("/painel/brasa-do-bairro/dados")).toBe("/painel/$slug_/dados");
  });

  it("matches the conversation and sales screens of Etapa 6", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const id = (path: string) => router.matchRoutes(path).at(-1)?.routeId;

    expect(id("/pedido/1042/conversa")).toBe("/pedido/$numero_/conversa");
    expect(id("/painel/brasa-do-bairro/pedido/1042/conversa")).toBe(
      "/painel/$slug_/pedido/$numero_/conversa",
    );
    expect(id("/painel/brasa-do-bairro/vendas")).toBe("/painel/$slug_/vendas");
  });
});
