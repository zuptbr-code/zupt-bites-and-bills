/**
 * Plano de polimento, Etapas T3 e T4 (27/12/2026): what each screen shows while the banco answers
 * (the app opened from zero or by a link), in place of "Carregando…". Only the drawing: the title
 * of the screen, the back button or the menu below, and light blocks in the place of the content.
 * The screens with their own drawing (Início, Buscar, the store, the item, the bag, the order and
 * Pedidos) are not here.
 */
export type Sketch =
  | { kind: "tela"; title: string | null; back: boolean; nav: "perfil" | null }
  | { kind: "entrar"; title: string; subtitle: string; compact: boolean }
  | { kind: "painel"; title: string | null; tab: PanelTab | null }
  | { kind: "zupt"; title: string | null }
  | { kind: "entregador"; title: string | null; tab: CourierTab; back: boolean };

export type PanelTab = "pedidos" | "itens" | "vendas" | "dados";
export type CourierTab = "entregas" | "ganhos" | "lojas" | "conta";

const screens: [RegExp, string | null][] = [
  [/^\/pagamento$/, "Como vai pagar?"],
  [/^\/enderecos$/, "Onde entregar?"],
  [/^\/enderecos\/novo$/, "Novo endereço"],
  [/^\/enderecos\/[^/]+$/, "Editar endereço"],
  [/^\/perfil\/editar$/, "Editar perfil"],
  [/^\/avisos$/, "Avisos"],
  [/^\/favoritos$/, "Lojas favoritas"],
  [/^\/ajuda$/, "Ajuda"],
  [/^\/termos$/, "Termos de uso"],
  [/^\/privacidade$/, "Política de privacidade"],
  [/^\/rachar$/, "Rachar a conta"],
  [/^\/pedido\/[^/]+\/avaliar$/, "Avaliar pedido"],
  [/^\/pedido\/[^/]+\/problema$/, "Tive um problema"],
  // The order summary and the chat: the number or the store come with the screen.
  [/^\/pedido\/[^/]+\/resumo$/, null],
  [/^\/pedido\/[^/]+\/conversa$/, null],
];

const signIns: [RegExp, string, string, boolean][] = [
  [/^\/entrar$/, "Entre para pedir", "A sua sacola continua guardada.", false],
  [/^\/criar-conta$/, "Crie a sua conta", "Leva menos de um minuto.", true],
  [/^\/esqueci-senha$/, "Esqueceu a senha?", "Informe o e-mail da sua conta.", false],
  [/^\/painel\/entrar$/, "Painel da loja", "Receba pedidos e cuide da sua loja no Zupz.", false],
  [/^\/painel\/criar-conta$/, "Crie a sua conta de loja", "Depois, cadastre a sua loja.", true],
  [
    /^\/entregador\/entrar$/,
    "App do entregador",
    "Pegue as entregas das lojas onde você trabalha.",
    false,
  ],
  [
    /^\/entregador\/criar-conta$/,
    "Crie a sua conta de entregador",
    "Pegue as entregas das lojas onde você trabalha.",
    true,
  ],
  [/^\/admin\/entrar$/, "Painel da Zupz", "Entre com a conta do dono da Zupz.", false],
];

// The Painel da loja: the four screens of the menu, and the screens with Voltar.
const panelTabs: [RegExp, PanelTab][] = [
  [/^\/painel\/[^/]+$/, "pedidos"],
  [/^\/painel\/[^/]+\/itens$/, "itens"],
  [/^\/painel\/[^/]+\/vendas$/, "vendas"],
  [/^\/painel\/[^/]+\/dados$/, "dados"],
];
const panelScreens: [RegExp, string | null][] = [
  [/^\/painel$/, "Suas lojas"],
  [/^\/painel\/conta$/, "Minha conta"],
  [/^\/painel\/nova$/, null],
  [/^\/painel\/[^/]+\/horario$/, "Horário"],
  [/^\/painel\/[^/]+\/endereco$/, "Endereço e contato"],
  [/^\/painel\/[^/]+\/entrega$/, "Entrega e entregadores"],
  [/^\/painel\/[^/]+\/pagamentos$/, "Formas de pagamento"],
  [/^\/painel\/[^/]+\/impressora$/, "Impressora"],
  [/^\/painel\/[^/]+\/perfil$/, "Perfil da loja"],
  [/^\/painel\/[^/]+\/bloqueados$/, "Clientes bloqueados"],
  [/^\/painel\/[^/]+\/whatsapp$/, "WhatsApp automático"],
  [/^\/painel\/[^/]+\/entregadores$/, "Pagar entregadores"],
  [/^\/painel\/[^/]+\/itens\/[^/]+$/, null],
  [/^\/painel\/[^/]+\/pedido\/.+$/, null],
];
const zuptScreens: [RegExp, string | null][] = [
  [/^\/admin$/, "Visão geral"],
  [/^\/admin\/lojas$/, "Lojas"],
  [/^\/admin\/cidades$/, "Cidades"],
  [/^\/admin\/pedidos$/, "Pedidos"],
  [/^\/admin\/problemas$/, "Problemas"],
  [/^\/admin\/avaliacoes$/, "Avaliações"],
  [/^\/admin\/bloqueados$/, "Bloqueados"],
  [/^\/admin\/configuracoes$/, "Configurações"],
  [/^\/admin\/financeiro$/, "Financeiro"],
  [/^\/admin\/financeiro\/comissoes$/, "Comissões"],
  [/^\/admin\/financeiro\/lancamentos$/, "Lançamentos"],
  [/^\/admin\/lojas\/[^/]+\/cobranca$/, "Cobrança da loja"],
  [/^\/admin\/.+$/, null],
];
const courierScreens: [RegExp, string | null, CourierTab, boolean][] = [
  [/^\/entregador$/, null, "entregas", false],
  [/^\/entregador\/entrega\/.+$/, null, "entregas", true],
  [/^\/entregador\/ganhos$/, "Ganhos", "ganhos", false],
  [/^\/entregador\/ganhos\/.+$/, "Ganhos da loja", "ganhos", true],
  [/^\/entregador\/lojas$/, "Lojas", "lojas", false],
  [/^\/entregador\/lojas\/procurar$/, "Procurar loja", "lojas", true],
  [/^\/entregador\/conta$/, "Conta", "conta", false],
];

/** The drawing of a screen while the banco answers; null where the plain "Carregando…" stays. */
export function sketchOf(pathname: string): Sketch | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  for (const [pattern, title, subtitle, compact] of signIns) {
    if (pattern.test(path)) return { kind: "entrar", title, subtitle, compact };
  }
  for (const [pattern, title] of panelScreens) {
    if (pattern.test(path)) return { kind: "painel", title, tab: null };
  }
  for (const [pattern, tab] of panelTabs) {
    if (pattern.test(path)) return { kind: "painel", title: null, tab };
  }
  for (const [pattern, title] of zuptScreens) {
    if (pattern.test(path)) return { kind: "zupt", title };
  }
  for (const [pattern, title, tab, back] of courierScreens) {
    if (pattern.test(path)) return { kind: "entregador", title, tab, back };
  }
  if (path === "/perfil") return { kind: "tela", title: "Perfil", back: false, nav: "perfil" };
  for (const [pattern, title] of screens) {
    if (pattern.test(path)) return { kind: "tela", title, back: true, nav: null };
  }
  return null;
}
