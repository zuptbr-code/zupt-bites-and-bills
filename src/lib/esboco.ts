/**
 * Plano de polimento, Etapa T3 (27/12/2026): what each screen shows while the banco answers
 * (the app opened from zero or by a link), in place of "Carregando…". Only the drawing: the title
 * of the screen, the back button or the menu below, and light blocks in the place of the content.
 * The screens with their own drawing (Início, Buscar, the store, the item, the bag, the order and
 * Pedidos) are not here.
 */
export type Sketch =
  | { kind: "tela"; title: string | null; back: boolean; nav: "perfil" | null }
  | { kind: "entrar"; title: string; subtitle: string; compact: boolean };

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
  [/^\/painel\/entrar$/, "Painel da loja", "Receba pedidos e cuide da sua loja no Zupt.", false],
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
  [/^\/admin\/entrar$/, "Painel da Zupt", "Entre com a conta do dono da Zupt.", false],
];

/** The drawing of a screen while the banco answers; null where the plain "Carregando…" stays. */
export function sketchOf(pathname: string): Sketch | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  for (const [pattern, title, subtitle, compact] of signIns) {
    if (pattern.test(path)) return { kind: "entrar", title, subtitle, compact };
  }
  if (path === "/perfil") return { kind: "tela", title: "Perfil", back: false, nav: "perfil" };
  for (const [pattern, title] of screens) {
    if (pattern.test(path)) return { kind: "tela", title, back: true, nav: null };
  }
  return null;
}
