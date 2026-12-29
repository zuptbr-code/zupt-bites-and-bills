// Pedido do dono (28/12/2026, "Sim, pode colocar o botão na tela Suas lojas"): "Sair da conta de
// loja" também em Suas lojas, embaixo de "Cadastrar loja", no celular. O de Minha conta continua,
// e os dois são o mesmo botão (o mesmo desenho e o mesmo caminho para sair).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const panel = readFileSync("src/components/Panel.tsx", "utf8");
const stores = readFileSync("src/routes/painel.index.tsx", "utf8");
const account = readFileSync("src/routes/painel.conta.tsx", "utf8");
const flat = (text: string) => text.replace(/\s+/g, " ");

describe("Sair da conta de loja", () => {
  it("sai primeiro da tela e depois da conta, só do Painel da loja", () => {
    const button = flat(panel.slice(panel.indexOf("export function StoreSignOutButton")));
    expect(button).toContain('void navigate({ to: "/painel/entrar" }).then(storeSignOut);');
    expect(button).toContain("Sair da conta de loja");
    expect(button).toContain('<LogOut className="size-5" strokeWidth={2} />');
    expect(button).toContain("flex h-12 w-fit items-center gap-3");
  });

  it("em Suas lojas, embaixo de Cadastrar loja, no celular", () => {
    const text = flat(stores);
    const add = text.indexOf("Cadastrar loja </Link>");
    const out = text.indexOf('<StoreSignOutButton className="mt-6 md:hidden" />');
    expect(add).toBeGreaterThan(0);
    expect(out).toBeGreaterThan(add);
    // Fora da lista das lojas: aparece também para quem ainda não tem loja.
    expect(out).toBeGreaterThan(text.indexOf("</ul>"));
  });

  it("do tablet para cima, o menu do lado já tem Sair (sem dois botões na mesma tela)", () => {
    expect(panel).toContain('<aside className="fixed inset-y-0 left-0 z-30 hidden w-64 md:block">');
    expect(flat(panel)).toContain('<LogOut className="size-5" strokeWidth={2} /> Sair </button>');
  });

  it("Minha conta continua com o mesmo botão", () => {
    expect(account).toContain("<StoreSignOutButton />");
    expect(account).not.toContain("storeSignOut");
  });
});
