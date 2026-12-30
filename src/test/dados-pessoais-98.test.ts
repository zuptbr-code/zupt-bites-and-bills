// Etapa 98 do plano final (U1): o app lê e salva as lojas e as configurações do jeito que serve
// tanto ao banco de hoje quanto ao banco trancado. Os testes do banco entram com a mudança dele.
import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import { STORE_COLUMNS, STORE_PUBLIC_COLUMNS, storePublicPart, storeRow } from "@/lib/catalog-db";
import { BACKUP_LISTS } from "@/lib/copia";
import { settingsReader } from "@/lib/money-db";

const columns = (list: string) => list.split(",").map((column) => column.trim());

describe("Etapa 98: a página da loja sem a conta e o motivo", () => {
  it("todos leem tudo da loja, menos a conta e o motivo", () => {
    expect(columns(STORE_PUBLIC_COLUMNS)).not.toContain("owner_email");
    expect(columns(STORE_PUBLIC_COLUMNS)).not.toContain("status_reason");
    expect(columns(STORE_PUBLIC_COLUMNS)).toEqual(
      columns(STORE_COLUMNS).filter((c) => c !== "owner_email" && c !== "status_reason"),
    );
    // Nome, fotos, endereço, telefone, WhatsApp e horário continuam na página da loja.
    for (const column of ["name", "photo", "cover", "address", "phone", "whatsapp", "hours"]) {
      expect(columns(STORE_PUBLIC_COLUMNS)).toContain(column);
    }
  });

  it("a cópia de segurança lê as lojas coluna por coluna, as que o banco deixa", () => {
    const lojas = BACKUP_LISTS.find((list) => list.name === "lojas");
    expect(lojas?.columns).not.toBe("*");
    expect(columns(lojas?.columns ?? "").sort()).toEqual(
      [...columns(STORE_PUBLIC_COLUMNS), "owner_id", "created_at", "updated_at"].sort(),
    );
  });

  it("uma loja que já existe vai sem a conta e sem o motivo", () => {
    const store = sampleCatalog.stores[0]!;
    const { billing: _billing, ...row } = storeRow(store, 0);
    const part = storePublicPart(row);
    expect(part).not.toHaveProperty("owner_email");
    expect(part).not.toHaveProperty("status_reason");
    expect(part).toMatchObject({ slug: store.slug, name: store.name, open: store.open });
  });
});

describe("Etapa 98: as configurações lidas pelo dono ou pela loja", () => {
  it("o app lê as configurações como o dono ou a loja, quando estão no aparelho", () => {
    expect(settingsReader(["cliente", "loja"])).toBe("loja");
    expect(settingsReader(["cliente", "loja", "dono"])).toBe("dono");
    expect(settingsReader(["entregador", "dono"])).toBe("dono");
    expect(settingsReader(["cliente"])).toBe("cliente");
    expect(settingsReader([])).toBe("cliente");
  });
});
