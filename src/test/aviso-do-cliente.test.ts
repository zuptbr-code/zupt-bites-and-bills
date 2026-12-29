// Etapa 73 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
// etapas 73 a 79 no automático"): o aviso do pedido no celular do cliente, com o app fechado.
// As frases seguem os Avisos do app; o banco avisa a cada etapa (supabase/tests/aviso-do-cliente.sql);
// o mesmo celular pode ter o aviso da loja e o do cliente; o da loja e o do entregador não mudam.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  customerAviso,
  stillAt,
  type CustomerOrder,
} from "../../supabase/functions/avisos/cliente";
import { CUSTOMER_PUSH_TEXT } from "@/lib/aviso-do-cliente";
import { isAppleMobile, subscriptionRow } from "@/lib/push";

const read = (path: string) => readFileSync(path, "utf8");
const order = (status: string, data: CustomerOrder["data"] = {}): CustomerOrder => ({
  number: 1050,
  status,
  data,
});

describe("Etapa 73: as frases do aviso do cliente", () => {
  it("aceito, saiu, chegou e entregue, como nos Avisos do app", () => {
    expect(customerAviso(order("aceito"), "aceito", "Curto Burguer")).toEqual({
      title: "Pedido aceito",
      body: "A Curto Burguer aceitou o pedido 1050",
      url: "/pedido/1050",
    });
    const out = { courier: { name: "Rafa" }, arrival: "20:40" };
    expect(customerAviso(order("saiu", out), "saiu", "Curto Burguer")).toEqual({
      title: "Rafa saiu com o seu pedido",
      body: "Chega às 20:40. O código de entrega está no pedido.",
      url: "/pedido/1050",
    });
    expect(customerAviso(order("saiu"), "saiu", "Curto Burguer")?.title).toBe(
      "O entregador saiu com o seu pedido",
    );
    expect(customerAviso(order("chegou", out), "chegou", "Curto Burguer")?.body).toBe(
      "Diga o código de entrega para receber o pedido.",
    );
    expect(customerAviso(order("entregue"), "entregue", "Curto Burguer")).toEqual({
      title: "Pedido entregue",
      body: "Como foi a Curto Burguer? Toque para dar uma nota.",
      url: "/pedido/1050/avaliar",
    });
  });

  it("na retirada: pronto para buscar e retirado; nunca saiu nem chegou", () => {
    const pickup = { pickup: true };
    expect(customerAviso(order("pronto", pickup), "pronto", "Curto Burguer")?.body).toBe(
      "Pode buscar na Curto Burguer. Diga o código do pedido na loja.",
    );
    expect(customerAviso(order("entregue", pickup), "entregue", "Curto Burguer")?.title).toBe(
      "Pedido retirado",
    );
    expect(customerAviso(order("saiu", pickup), "saiu", "Curto Burguer")).toBeNull();
    expect(customerAviso(order("chegou", pickup), "chegou", "Curto Burguer")).toBeNull();
  });

  it("pronto na entrega e preparando não avisam o cliente", () => {
    expect(customerAviso(order("pronto"), "pronto", "Curto Burguer")).toBeNull();
    expect(customerAviso(order("preparando"), "preparando", "Curto Burguer")).toBeNull();
    expect(customerAviso(order("aguardando"), "aguardando", "Curto Burguer")).toBeNull();
  });

  it("recusado com o motivo da loja; cancelado só quando a loja cancelou", () => {
    expect(customerAviso(order("recusado"), "recusado", "Curto Burguer")?.body).toBe(
      "A Curto Burguer não pôde aceitar o pedido 1050",
    );
    expect(
      customerAviso(order("recusado", { refusalReason: "Fora da área" }), "recusado", "X")?.body,
    ).toBe("Fora da área");
    expect(customerAviso(order("cancelado"), "cancelado", "Curto Burguer")).toBeNull();
    expect(
      customerAviso(
        order("cancelado", { cancelReason: "Acabou o pão" }),
        "cancelado",
        "Curto Burguer",
      ),
    ).toEqual({
      title: "Pedido cancelado",
      body: "Curto Burguer cancelou o pedido 1050: Acabou o pão",
      url: "/pedido/1050",
    });
  });

  it("só manda enquanto o pedido está na etapa (o Aceito do automático ainda vai)", () => {
    expect(stillAt("saiu", "saiu")).toBe(true);
    expect(stillAt("aceito", "preparando")).toBe(true);
    expect(stillAt("saiu", "entregue")).toBe(false);
    expect(stillAt("entregue", "saiu")).toBe(false);
  });

  it("as frases do app estão nos Avisos do app (src/lib/orders.ts)", () => {
    const notices = read("src/lib/orders.ts");
    for (const text of [
      "Pedido aceito",
      "Seu pedido está pronto",
      "saiu com o seu pedido",
      "Diga o código de entrega para receber o pedido.",
      "Pedido retirado",
      "Pedido entregue",
      "Pedido recusado",
      "Pedido cancelado",
    ]) {
      expect(notices).toContain(text);
    }
  });
});

describe("Etapa 73: o celular do cliente", () => {
  it("a linha do aviso guarda a área do cliente", () => {
    expect(
      subscriptionRow({ endpoint: "https://x", keys: { p256dh: "a", auth: "b" } }, "cliente"),
    ).toEqual({ endpoint: "https://x", area: "cliente", keys: { p256dh: "a", auth: "b" } });
  });

  it("iPhone e iPad sem o app na tela de início", () => {
    expect(isAppleMobile("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe(true);
    expect(isAppleMobile("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe(true);
    expect(isAppleMobile("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0)).toBe(false);
    expect(isAppleMobile("Mozilla/5.0 (Linux; Android 14; Pixel 7)")).toBe(false);
  });

  it("uma linha por celular e área; num banco ainda sem a mudança, a loja continua ligando", () => {
    const push = read("src/lib/push.ts");
    expect(push).toContain('onConflict: "endpoint,area"');
    expect(push).toContain('area !== "cliente"');
    expect(push).toContain('.upsert(row, { onConflict: "endpoint" })');
    // Desligar tira só a linha do cliente: o aviso da loja fica.
    expect(push).toMatch(
      /\.delete\(\)\s*\.eq\("endpoint", subscription\.endpoint\)\s*\.eq\("area", area\)/,
    );
  });

  it("o cartão na tela do pedido, a linha no Perfil e a frase na Privacidade", () => {
    expect(read("src/routes/pedido.$numero.tsx")).toContain(
      '<CustomerPushCard numero={numero} active={situation !== "entregue"} />',
    );
    expect(read("src/routes/perfil.tsx")).toContain("<PushRow />");
    // Etapa 95 (plano do aviso do entregador): a frase passou a valer para todos os avisos.
    expect(read("src/routes/privacidade.tsx")).toContain(
      "Se você ligar o aviso no celular, guardamos o endereço de aviso deste celular só para mandar os avisos do Zupz: as mudanças do seu pedido,",
    );
    expect(CUSTOMER_PUSH_TEXT.turnOn).toBe("Ligar aviso");
  });
});

describe("Etapa 73: o banco e a função de avisos", () => {
  const migration = read("supabase/migrations/20261228020000_aviso_do_cliente.sql");
  const fn = read("supabase/functions/avisos/index.ts");

  it("o banco aceita o cliente, com uma linha por celular e área, sem apagar nada", () => {
    expect(migration).toContain("check (area in ('loja', 'entregador', 'cliente'))");
    expect(migration).toContain("primary key (endpoint, area)");
    expect(migration).not.toMatch(/\bdelete\s+from\b|\bdrop\s+table\b|\btruncate\b|\brename\b/i);
  });

  it("o pedido novo e o chamado continuam iguais; o cliente é um aviso a mais", () => {
    expect(migration).toContain("kind := 'novo'");
    expect(migration).toContain("kind := 'chamado'");
    expect(migration).toContain("'kind', 'cliente', 'status', new.status");
    expect(migration).toContain("old.status <> 'aguardando'");
    expect(migration).toContain("zupt.dados_de_teste");
  });

  it("a função manda o do cliente só para os celulares do cliente do pedido", () => {
    expect(fn).toContain('import { customerAviso, stillAt } from "./cliente.ts"');
    expect(fn).toContain('if (kind === "cliente")');
    expect(fn).toMatch(/\.eq\("area", "cliente"\)\s*\.eq\("user_id", order\.customer_id\)/);
    // O da loja e o do entregador: as mesmas frases de antes (o do entregador, desde a Etapa 96
    // do plano do aviso do entregador, em entregador.ts).
    expect(fn).toContain('title: "Pedido novo"');
    expect(read("supabase/functions/avisos/entregador.ts")).toContain('title: "Pedido pronto"');
  });
});
