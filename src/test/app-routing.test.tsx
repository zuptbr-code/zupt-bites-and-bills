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
    expect(id("/painel/brasa-do-bairro/pagamentos")).toBe("/painel/$slug_/pagamentos");
    expect(id("/painel/brasa-do-bairro/impressora")).toBe("/painel/$slug_/impressora");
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

  it("matches Sobre a loja of Etapa 11 (not taken for an item)", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const id = (path: string) => router.matchRoutes(path).at(-1)?.routeId;

    expect(id("/loja/brasa-do-bairro/sobre")).toBe("/loja/$slug_/sobre");
    expect(id("/loja/brasa-do-bairro/brasa-classico")).toBe("/loja/$slug_/$itemId");
    expect(id("/loja/brasa-do-bairro?previa=painel")).toBe("/loja/$slug");
  });

  it("matches the Painel da Zupt screens of Etapa 12", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const id = (path: string) => router.matchRoutes(path).at(-1)?.routeId;

    expect(id("/admin")).toBe("/admin/");
    expect(id("/admin/lojas")).toBe("/admin/lojas");
    expect(id("/admin/lojas/brasa-do-bairro")).toBe("/admin/lojas_/$loja");
    // Lojas opens at "Aguardando aprovação" from Início; anything else falls back to Todas.
    const search = (filtro: string) =>
      router.matchRoutes("/admin/lojas", { filtro }).at(-1)?.search as { filtro?: string };
    expect(search("aguardando").filtro).toBe("aguardando");
    expect(search("outra").filtro).toBeUndefined();
  });

  it("matches the Painel da Zupt screens of Etapa 13", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const id = (path: string) => router.matchRoutes(path).at(-1)?.routeId;

    expect(id("/admin/pedidos")).toBe("/admin/pedidos");
    expect(id("/admin/pedidos/1042")).toBe("/admin/pedidos_/$numero");
    expect(id("/admin/problemas")).toBe("/admin/problemas");
    const search = (path: string, value: Record<string, string>) =>
      router.matchRoutes(path, value).at(-1)?.search as { filtro?: string; de?: string };
    expect(search("/admin/pedidos", { filtro: "com-problema" }).filtro).toBe("com-problema");
    expect(search("/admin/pedidos", { filtro: "outra" }).filtro).toBeUndefined();
    expect(search("/admin/problemas", { filtro: "respondidos" }).filtro).toBe("respondidos");
    expect(search("/admin/pedidos/1042", { de: "problemas" }).de).toBe("problemas");
  });

  it("matches Termos de uso and Política de privacidade of Etapa 14", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = (path: string, search: Record<string, string> = {}) =>
      router.matchRoutes(path, search).at(-1);

    expect(match("/termos")?.routeId).toBe("/termos");
    expect(match("/privacidade")?.routeId).toBe("/privacidade");
    expect((match("/termos", { de: "criar-conta" })?.search as { de?: string }).de).toBe(
      "criar-conta",
    );
    expect((match("/privacidade", { de: "outra" })?.search as { de?: string }).de).toBeUndefined();
    expect((match("/entrar", { conta: "excluida" })?.search as { conta?: string }).conta).toBe(
      "excluida",
    );
  });

  it("matches the store profile screens of Etapa 10", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const id = (path: string) => router.matchRoutes(path).at(-1)?.routeId;

    expect(id("/painel/brasa-do-bairro/perfil")).toBe("/painel/$slug_/perfil");
    expect(id("/painel/brasa-do-bairro/endereco")).toBe("/painel/$slug_/endereco");
    expect(id("/painel/brasa-do-bairro/horario")).toBe("/painel/$slug_/horario");
    expect(id("/painel/brasa-do-bairro/entrega")).toBe("/painel/$slug_/entrega");
  });

  it("matches the sign-in screens of the three areas (Etapa 16)", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = (path: string, search?: Record<string, string>) =>
      router.matchRoutes(path, search).at(-1);

    expect(match("/painel/entrar")?.routeId).toBe("/painel/entrar");
    expect(match("/painel/criar-conta")?.routeId).toBe("/painel/criar-conta");
    expect(match("/painel/conta")?.routeId).toBe("/painel/conta");
    expect(match("/admin/entrar")?.routeId).toBe("/admin/entrar");
    expect((match("/esqueci-senha", { de: "loja" })?.search as { de?: string }).de).toBe("loja");
    expect((match("/termos", { de: "criar-conta-loja" })?.search as { de?: string }).de).toBe(
      "criar-conta-loja",
    );
  });

  it("matches the screens of the courier app (Etapa 26)", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = (path: string, search?: Record<string, string>) =>
      router.matchRoutes(path, search).at(-1);
    expect(match("/entregador")?.routeId).toBe("/entregador/");
    expect(match("/entregador/lojas/procurar")?.routeId).toBe("/entregador/lojas_/procurar");
    expect(match("/entregador/entrega/1043")?.routeId).toBe("/entregador/entrega/$numero");
    // Etapa 29: Ganhos, Ganhos da loja and Pagar entregadores.
    expect(match("/entregador/ganhos")?.routeId).toBe("/entregador/ganhos");
    expect(match("/entregador/ganhos/cantina-da-nona")?.routeId).toBe("/entregador/ganhos_/$loja");
    expect(match("/painel/brasa-do-bairro/entregadores")?.routeId).toBe(
      "/painel/$slug_/entregadores",
    );
    expect(
      (match("/entregador/ganhos", { periodo: "7-dias" })?.search as { periodo?: string }).periodo,
    ).toBe("7-dias");
    expect((match("/entregador", { aba: "comigo" })?.search as { aba?: string }).aba).toBe(
      "comigo",
    );
    expect(
      (match("/entregador/entrar", { volta: "/entregador/conta" })?.search as { volta?: string })
        .volta,
    ).toBe("/entregador/conta");
    expect((match("/esqueci-senha", { de: "entregador" })?.search as { de?: string }).de).toBe(
      "entregador",
    );
    for (const de of ["criar-conta-entregador", "conta-entregador"]) {
      expect((match("/privacidade", { de })?.search as { de?: string }).de).toBe(de);
    }
  });

  it("matches the Financeiro of Etapa 19, with its period in the address", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = (search?: Record<string, string>) =>
      router.matchRoutes("/admin/financeiro", search).at(-1);
    expect(match()?.routeId).toBe("/admin/financeiro");
    const chosen = match({ periodo: "datas", de: "2026-12-01", ate: "2026-12-10" })?.search;
    expect(chosen).toEqual({ periodo: "datas", de: "2026-12-01", ate: "2026-12-10" });
    expect(match({ periodo: "tudo", de: "ontem" })?.search).toEqual({});
  });

  it("matches Comissões and Configurações of Etapa 20", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = (path: string, search?: Record<string, string>) =>
      router.matchRoutes(path, search).at(-1);
    expect(match("/admin/financeiro/comissoes")?.routeId).toBe("/admin/financeiro_/comissoes");
    expect(
      match("/admin/financeiro/comissoes", { filtro: "vencidas", loja: "mercado-sol" })?.search,
    ).toEqual({ filtro: "vencidas", loja: "mercado-sol" });
    expect(match("/admin/financeiro/comissoes", { filtro: "vencida" })?.search).toEqual({});
    expect(match("/admin/configuracoes")?.routeId).toBe("/admin/configuracoes");
  });

  it("matches Avaliações of Etapa 30, with the filter in the address", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = (path: string, search?: Record<string, string>) =>
      router.matchRoutes(path, search).at(-1);
    expect(match("/admin/avaliacoes")?.routeId).toBe("/admin/avaliacoes");
    expect(match("/admin/avaliacoes", { filtro: "tiradas" })?.search).toEqual({
      filtro: "tiradas",
    });
    expect(match("/admin/avaliacoes", { filtro: "nada" })?.search).toEqual({});
    expect(match("/admin/pedidos/1031", { de: "avaliacoes" })?.search).toEqual({
      de: "avaliacoes",
    });
  });

  it("matches Lançamentos of Etapa 21, with the month in the address", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const match = (search?: Record<string, string>) =>
      router.matchRoutes("/admin/financeiro/lancamentos", search).at(-1);
    expect(match()?.routeId).toBe("/admin/financeiro_/lancamentos");
    expect(match({ mes: "2026-11", filtro: "saidas" })?.search).toEqual({
      mes: "2026-11",
      filtro: "saidas",
    });
    expect(match({ mes: "2026-13", filtro: "nada" })?.search).toEqual({});
  });

  it("opens every one of the 62 screens of the plan so far (seções 5, 14 and 15)", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const screens = [
      "/",
      "/buscar",
      "/loja/brasa-do-bairro",
      "/loja/brasa-do-bairro/brasa-classico",
      "/sacola",
      "/pagamento",
      "/enderecos",
      "/enderecos/casa",
      "/pedido/1042",
      "/pedido/1042/resumo",
      "/pedido/1042/avaliar",
      "/pedido/1042/problema",
      "/pedidos",
      "/perfil",
      "/avisos",
      "/ajuda",
      "/entrar",
      "/criar-conta",
      "/esqueci-senha",
      "/perfil/editar",
      "/favoritos",
      "/rachar",
      "/pedido/1042/conversa",
      "/painel",
      "/painel/nova",
      "/painel/brasa-do-bairro",
      "/painel/brasa-do-bairro/pedido/1042",
      "/painel/brasa-do-bairro/pedido/1042/conversa",
      "/painel/brasa-do-bairro/itens",
      "/painel/brasa-do-bairro/itens/novo",
      "/painel/brasa-do-bairro/dados",
      "/painel/brasa-do-bairro/vendas",
      "/loja/brasa-do-bairro/sobre",
      "/termos",
      "/privacidade",
      "/painel/brasa-do-bairro/perfil",
      "/painel/brasa-do-bairro/endereco",
      "/painel/brasa-do-bairro/horario",
      "/painel/brasa-do-bairro/entrega",
      "/admin",
      "/admin/lojas",
      "/admin/lojas/brasa-do-bairro",
      "/admin/pedidos",
      "/admin/pedidos/1042",
      "/admin/problemas",
      "/painel/entrar",
      "/painel/criar-conta",
      "/painel/conta",
      "/admin/entrar",
      "/admin/financeiro",
      "/admin/financeiro/comissoes",
      "/admin/configuracoes",
      "/admin/financeiro/lancamentos",
      "/painel/brasa-do-bairro/pagamentos",
      "/painel/brasa-do-bairro/impressora",
      "/entregador/entrar",
      "/entregador/criar-conta",
      "/entregador",
      "/entregador/lojas",
      "/entregador/lojas/procurar",
      "/entregador/conta",
      "/entregador/entrega/1043",
      "/entregador/ganhos",
      "/entregador/ganhos/brasa-do-bairro",
      "/painel/brasa-do-bairro/entregadores",
      "/admin/avaliacoes",
    ];
    expect(screens).toHaveLength(66);
    const ids = screens.map((path) => router.matchRoutes(path).at(-1)?.routeId);
    expect(ids.filter((id) => !id || id === "__root__")).toEqual([]);
    expect(new Set(ids).size).toBe(66);
  });
});
