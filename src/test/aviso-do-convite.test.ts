import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { inviteNotice } from "@/lib/courier";

// Polimento 62 (7.104): no app do entregador, o convite diz para quem ele entrega.
describe("Aviso no convite da loja, no app do entregador (Polimento 62)", () => {
  it("diz que ele entrega para a loja que o convidou, e não para a Zupt", () => {
    expect(inviteNotice("Cantina da Nona")).toBe(
      "Você entrega para a loja Cantina da Nona, que te convidou, e não para a Zupt.",
    );
  });

  it("aparece só no cartão do convite, junto do Aceitar", () => {
    const screen = readFileSync("src/routes/entregador.lojas.tsx", "utf8");
    const invite = screen.slice(
      screen.indexOf("function InviteCard("),
      screen.indexOf("function LinkedCard("),
    );
    expect(invite).toContain("notice={{ id: noticeId, text: inviteNotice(store.name) }}");
    expect(invite).toContain("aria-describedby={noticeId}");
    expect(screen.match(/inviteNotice\(/g)).toHaveLength(1);
    expect(screen).toContain('data-aviso-convite=""');
  });
});
