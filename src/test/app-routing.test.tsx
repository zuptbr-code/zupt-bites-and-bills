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
});
