// Etapa 78 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
// etapas 73 a 79 no automático"): a cópia de segurança no Painel da Zupt.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  BACKUP_DAYS,
  BACKUP_LISTS,
  backupFile,
  backupFileName,
  backupLate,
  backupLateText,
  lastBackupText,
  orderWithoutContacts,
} from "@/lib/copia";

const read = (path: string) => readFileSync(path, "utf8");

const order = {
  number: "1042",
  store_slug: "brasa-do-bairro",
  customer_id: "c1",
  status: "entregue",
  data: {
    number: "1042",
    address: "Rua das Flores, 10",
    place: { street: "Rua das Flores", number: "10", district: "Centro" },
    customer: { name: "Cliente Teste", phone: "35999990000" },
    problem: {
      reason: "Faltou item",
      text: "Faltou a batata",
      photo: "data:image/jpeg;base64,AAAA",
    },
    rating: { stars: 5, comment: "Muito bom" },
    totalCents: 4500,
  },
};

describe("Etapa 78: a cópia de segurança", () => {
  it("as listas do plano: lojas, cardápio, pedidos, entregadores, avaliações e dinheiro", () => {
    const names = BACKUP_LISTS.map((list) => list.name);
    for (const name of [
      "lojas",
      "cardapio",
      "pedidos",
      "entregadores",
      "comissoes",
      "mensalidades",
      "lancamentos",
      "configuracoes",
      "avaliacoesTiradas",
      "pagamentosAosEntregadores",
    ]) {
      expect(names).toContain(name);
    }
    expect(new Set(names).size).toBe(names.length);
  });

  it("os contatos dos clientes ficam fora (lei de dados)", () => {
    const tables = BACKUP_LISTS.map((list) => list.table);
    for (const table of [
      "order_contacts",
      "addresses",
      "profiles",
      "customer_blocks",
      "zupt_blocks",
      "consents",
      "push_subscriptions",
      "order_messages",
      "problemas",
      "fotos",
    ]) {
      expect(tables).not.toContain(table);
    }
    const clean = orderWithoutContacts(order) as typeof order;
    expect(clean.data).not.toHaveProperty("address");
    expect(clean.data).not.toHaveProperty("place");
    expect(clean.data.customer).toEqual({ name: "Cliente Teste" });
    expect(clean.data.problem).toEqual({ reason: "Faltou item", text: "Faltou a batata" });
    // A avaliação e o dinheiro ficam.
    expect(clean.data.rating).toEqual({ stars: 5, comment: "Muito bom" });
    expect(clean.data.totalCents).toBe(4500);
    // O pedido de antes não muda.
    expect(order.data.customer.phone).toBe("35999990000");
  });

  it("o arquivo: quando, de qual banco, quantos de cada e todas as listas", () => {
    const madeAt = new Date("2026-12-28T15:30:00Z");
    const file = backupFile(
      { lojas: [{ slug: "a" }, { slug: "b" }], pedidos: [order] },
      madeAt,
      true,
    );
    expect(file.feitaEm).toBe("2026-12-28T15:30:00.000Z");
    expect(file.banco).toBe("teste");
    expect(file.quantos["lojas"]).toBe(2);
    expect(file.quantos["pedidos"]).toBe(1);
    expect(file.quantos["cardapio"]).toBe(0);
    expect(Object.keys(file.listas)).toEqual(BACKUP_LISTS.map((list) => list.name));
    expect(JSON.stringify(file)).not.toContain("35999990000");
    expect(JSON.stringify(file)).not.toContain("Rua das Flores");
    expect(backupFile({}, madeAt, false).banco).toBe("verdade");
  });

  it("o nome do arquivo, pelo dia do computador", () => {
    expect(backupFileName(new Date(2026, 11, 28, 23, 50))).toBe("zupt-copia-2026-12-28.json");
    expect(backupFileName(new Date(2027, 0, 3, 8, 0))).toBe("zupt-copia-2027-01-03.json");
  });

  it("Precisa da sua atenção: sem cópia neste computador, ou mais de 7 dias", () => {
    const now = new Date("2026-12-28T12:00:00Z");
    expect(BACKUP_DAYS).toBe(7);
    expect(backupLate(null, now)).toBe(true);
    expect(backupLate("não é data", now)).toBe(true);
    expect(backupLate("2026-12-21T12:00:00Z", now)).toBe(false);
    expect(backupLate("2026-12-21T11:59:00Z", now)).toBe(true);
    expect(backupLate("2026-12-27T12:00:00Z", now)).toBe(false);
    expect(backupLateText("2026-12-01T12:00:00Z")).toBe("Faz mais de 7 dias da última cópia");
    expect(backupLateText(null)).toBe("Nenhuma cópia baixada neste computador");
  });

  it("a linha da última cópia", () => {
    expect(lastBackupText(null)).toBe("Nenhuma cópia baixada neste computador ainda.");
    expect(lastBackupText("2026-12-28T15:30:00Z")).toMatch(
      /^Última cópia neste computador: 28 de dezembro, às \d\d:\d\d\.$/,
    );
  });

  it("as telas: Configurações e Visão geral", () => {
    const card = read("src/components/BackupCard.tsx");
    for (const text of [
      "Cópia de segurança",
      "Baixar cópia agora",
      "Google Drive",
      "sem mandar para ninguém",
      "lei de dados",
    ]) {
      expect(card).toContain(text);
    }
    expect(read("src/routes/admin.configuracoes.tsx")).toContain("<BackupCard />");
    const home = read("src/routes/admin.index.tsx");
    expect(home).toContain('to="/admin/configuracoes"');
    expect(home).toContain("backupLate(backup.last, now)");
  });

  it("nada muda no banco: a cópia só lê", () => {
    const source = read("src/lib/copia.ts");
    for (const write of [".insert(", ".update(", ".upsert(", ".delete(", ".rpc("]) {
      expect(source).not.toContain(write);
    }
  });
});
