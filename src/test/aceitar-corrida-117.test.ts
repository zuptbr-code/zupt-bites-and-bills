// Etapa 117 do plano do "Aceitar" e "Recusar" no aviso do entregador (docs/plano-aceitar-recusar.md,
// caminho B; o dono aprovou em 02/01/2027: "Pode fazer o caminho B, aceitar a corrida"): o banco
// guarda quem aceitou a corrida e quem não pode, e o chamado de cada entregador leva o "Recusar"
// dele. O banco de teste roda supabase/tests/aceitar-corrida.sql; aqui, as regras da função de
// avisos e o que a mudança do banco tem que ter.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  courierAviso,
  courierCallAviso,
  declineTicket,
  declineToken,
  DECLINE_MINUTES,
  validTicket,
} from "../../supabase/functions/avisos/entregador";

const read = (path: string) => readFileSync(path, "utf8");
const SECRET = "segredo-de-teste-117";
const USER = "7f9c2b1e-3d4a-4b5c-8d6e-0f1a2b3c4d5e";
const NOW = Date.UTC(2027, 0, 2, 15, 0);

describe("Etapa 117: a senha do Recusar no aviso", () => {
  it("vale para o pedido e a conta do aviso, por uma hora", async () => {
    const ticket = await declineTicket(SECRET, 1090, USER, NOW);
    expect(ticket.exp).toBe(NOW + DECLINE_MINUTES * 60_000);
    expect(DECLINE_MINUTES).toBe(60);
    expect(await validTicket(SECRET, ticket, NOW)).toEqual({ number: 1090, user: USER });
    expect(await validTicket(SECRET, ticket, ticket.exp)).toEqual({ number: 1090, user: USER });
  });

  it("não vale depois da hora, nem para outro pedido, outra conta ou outra senha", async () => {
    const ticket = await declineTicket(SECRET, 1090, USER, NOW);
    expect(await validTicket(SECRET, ticket, ticket.exp + 1)).toBeNull();
    expect(await validTicket(SECRET, { ...ticket, number: 1091 }, NOW)).toBeNull();
    expect(
      await validTicket(SECRET, { ...ticket, user: "00000000-0000-4000-8000-000000000000" }, NOW),
    ).toBeNull();
    expect(await validTicket("outro-segredo", ticket, NOW)).toBeNull();
    expect(await validTicket(SECRET, { ...ticket, token: `${ticket.token}x` }, NOW)).toBeNull();
    // Uma hora que vai longe demais também não vale (ninguém estica a senha).
    const far = NOW + 2 * DECLINE_MINUTES * 60_000;
    const stretched = { ...ticket, exp: far, token: await declineToken(SECRET, 1090, USER, far) };
    expect(await validTicket(SECRET, stretched, NOW)).toBeNull();
  });

  it("sem segredo ou com a entrada estragada, nada vale", async () => {
    const ticket = await declineTicket(SECRET, 1090, USER, NOW);
    expect(await validTicket(undefined, ticket, NOW)).toBeNull();
    expect(await validTicket("", ticket, NOW)).toBeNull();
    expect(await validTicket(SECRET, null, NOW)).toBeNull();
    expect(await validTicket(SECRET, { ...ticket, number: "1090" }, NOW)).toBeNull();
    expect(await validTicket(SECRET, { ...ticket, user: "rafael" }, NOW)).toBeNull();
    expect(await validTicket(SECRET, { ...ticket, exp: "1" }, NOW)).toBeNull();
  });

  it("o chamado de cada entregador leva o Recusar dele", async () => {
    const ticket = await declineTicket(SECRET, 1090, USER, NOW);
    const aviso = courierAviso({ number: 1090 }, "Curto Burguer");
    const url = "https://exemplo.supabase.co/functions/v1/avisos";
    expect(courierCallAviso(aviso, url, ticket)).toEqual({
      title: "Pedido pronto",
      body: "Pedido 1090 na Curto Burguer",
      url: "/entregador/entrega/1090",
      tag: "zupt-entregador-1090",
      recusar: { url, ...ticket },
    });
  });
});

describe("Etapa 117: a função de avisos", () => {
  const fn = read("supabase/functions/avisos/index.ts");

  it("o Recusar vem antes do que precisa de entrada e do que só o banco pede", () => {
    const recusar = fn.indexOf('if (kind === "recusar")');
    expect(recusar).toBeGreaterThan(0);
    expect(recusar).toBeLessThan(fn.indexOf('if (kind === "teste" || kind === "chamar-de-novo")'));
    expect(fn).toContain('const ticket = await validTicket(Deno.env.get("AVISOS_SEGREDO"), body);');
    expect(fn).toContain('if (!ticket) return json({ error: "senha" }, 401);');
    expect(fn).toContain('db.rpc("decline_by_push"');
  });

  it("cada entregador recebe o próprio Recusar; sem o segredo, o chamado de antes", () => {
    expect(fn).toContain('.select("endpoint, keys, user_id")');
    expect(fn).toContain(
      "courierCallAviso(aviso, AVISOS_URL, await declineTicket(secret, order.number, user))",
    );
    expect(fn).toContain(": aviso;");
  });
});

describe("Etapa 117: a mudança do banco", () => {
  const sql = read("supabase/migrations/20270102150000_aceitar_a_corrida.sql");

  it("nenhuma tabela muda e nenhum dado muda", () => {
    // Fora do corpo das funções: o que roda uma vez quando a mudança é aplicada.
    const once = sql.replace(/\$([A-Za-z_]*)\$[\s\S]*?\$\1\$/g, "").replace(/--[^\n]*/g, "");
    expect(once).not.toMatch(/\b(create|alter|drop) table\b/i);
    expect(once).not.toMatch(/\b(insert|delete|update)\b/i);
  });

  it("a corrida aceita some para os outros entregadores e não pode ser pega por eles", () => {
    expect(sql).toContain("-- Etapa 117: outro entregador já aceitou a corrida.");
    expect(sql).toContain(
      "if p_actor = 'entregador' and next_status = 'saiu'\n       and private.digits(o.data -> 'accepted' ->> 'phone') not in ('', mine) then\n      return 'mudou';",
    );
  });

  it("o nome, o celular e a hora vêm do banco", () => {
    expect(sql).toContain("from public.courier_profiles c where c.user_id = auth.uid();");
    expect(sql).toContain("'at', to_char(now_br, 'HH24:MI')");
  });

  it("chamar de novo começa de novo, e a loja só limpa", () => {
    expect(sql).toContain(
      "if patch ? 'called' then\n      patch := patch || '{\"accepted\": null, \"declined\": null}'::jsonb;",
    );
    expect(sql).toContain("-- A loja só limpa os dois, quando chama de novo.");
  });

  it("o Recusar pelo aviso só a função de avisos usa", () => {
    expect(sql).toContain(
      "revoke all on function public.decline_by_push(integer, uuid) from public, anon, authenticated;",
    );
    expect(sql).toContain(
      "grant execute on function public.decline_by_push(integer, uuid) to service_role;",
    );
  });

  it("o teste do banco de teste cobre os casos do plano", () => {
    const test = read("supabase/tests/aceitar-corrida.sql");
    for (const name of [
      "aceitar: o primeiro aceita",
      "outro entregador: a corrida aceita some",
      "outro entregador: não pega a aceita",
      "quem aceitou pega o pedido",
      "sem aceitar, Peguei o pedido continua",
      "não posso agora: ele uma vez só, com o nome da conta",
      "indisponível: não aceita",
      "loja: chama de novo os mesmos e limpa",
      "ao ficar pronto, ninguém aceitou",
      "recusar pelo aviso: o app não usa",
      "recusar pelo aviso: quem não foi chamado",
    ]) {
      expect(test).toContain(name);
    }
    expect(
      test
        .trimStart()
        .split("\n")
        .find((line) => !line.startsWith("--")),
    ).toBe("begin;");
  });
});
