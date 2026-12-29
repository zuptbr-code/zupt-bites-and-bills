// Etapa 86 do plano da Vercel (docs/plano-vercel.md, 29/12/2026): o projeto preparado para a
// Vercel, sem mudar o banco e sem mudar nada do que o Lovable já faz.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import { changedRows, itemOfRow, itemRow, noChanges, storeOfRow, storeRow } from "@/lib/catalog-db";
import { linkItemOf, linkStoreOf } from "@/lib/link-da-loja";
import { orderOfRow } from "@/lib/orders-db";
import { PHOTO_FILES, ownPhoto, photoChoices, photos } from "@/lib/photos";

type AssetFile = { original_filename: string; size: number; url: string };

const assets: AssetFile[] = readdirSync("src/assets")
  .filter((name) => name.endsWith(".asset.json"))
  .map((name) => JSON.parse(readFileSync(`src/assets/${name}`, "utf8")) as AssetFile);

const OLD = "/__l5e/assets-v1/57b7524b-327c-4935-bc69-dda557090cc6/amigos.jpg";

describe("Etapa 86: o arquivo da Vercel", () => {
  const config = JSON.parse(readFileSync("vercel.json", "utf8")) as Record<string, unknown>;

  it("monta para a Vercel, com o mesmo comando de sempre", () => {
    expect(config["buildCommand"]).toBe("NITRO_PRESET=vercel bun run build");
    expect(config["installCommand"]).toBe("bun install --frozen-lockfile");
    expect(config["framework"]).toBeNull();
  });

  it("roda em São Paulo, perto do banco", () => {
    expect(config["regions"]).toEqual(["gru1"]);
  });

  it("não tem nenhuma variável nem chave", () => {
    expect(Object.keys(config).sort()).toEqual(
      ["$schema", "buildCommand", "framework", "installCommand", "regions"].sort(),
    );
    expect(JSON.stringify(config)).not.toMatch(/secret|service_role|sb_secret|password|token/i);
  });

  it("a montagem do Lovable continua a mesma", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
      scripts: Record<string, string>;
    };
    expect(pkg.scripts["build"]).toBe("vite build");
    expect(readFileSync("vite.config.ts", "utf8")).not.toMatch(/vercel/i);
  });

  it("a montagem feita no computador não vai para o GitHub", () => {
    expect(readFileSync(".gitignore", "utf8").split("\n")).toContain(".vercel");
  });
});

describe("Etapa 86: as 15 fotos dentro do projeto", () => {
  it("são as mesmas 15 fotos de antes, do mesmo tamanho", () => {
    expect(assets).toHaveLength(15);
    expect([...PHOTO_FILES].sort()).toEqual(assets.map((one) => one.original_filename).sort());
    for (const one of assets) {
      const file = `public/fotos/${one.original_filename}`;
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size, file).toBe(one.size);
    }
  });

  it("nenhuma foto do app depende mais da hospedagem do Lovable", () => {
    for (const url of Object.values(photos)) {
      expect(url).toMatch(/^\/fotos\/[a-z0-9-]+\.jpg$/);
      expect(existsSync(`public${url}`), url).toBe(true);
    }
    for (const choice of photoChoices) expect(choice.url.startsWith("/fotos/")).toBe(true);
    const sample = readFileSync("src/lib/sample-data.ts", "utf8");
    expect(sample).not.toContain("__l5e");
    expect(sample).not.toContain("asset.json");
  });

  it("no código do app, o endereço antigo só aparece na troca", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory()
          ? files(`${dir}/${entry.name}`)
          : /\.(ts|tsx)$/.test(entry.name)
            ? [`${dir}/${entry.name}`]
            : [],
      );
    const users = ["src/lib", "src/components", "src/routes"]
      .flatMap(files)
      .filter((file) => /__l5e|\.asset\.json/.test(readFileSync(file, "utf8")));
    expect(users).toEqual(["src/lib/photos.ts"]);
    expect(readFileSync("src/lib/photos.ts", "utf8")).not.toMatch(/from "[^"]*\.asset\.json"/);
  });
});

describe("Etapa 86: as fotos antigas guardadas no banco", () => {
  it("abrem da cópia do projeto, sem mudar o banco", () => {
    expect(ownPhoto(OLD)).toBe("/fotos/amigos.jpg");
    expect(ownPhoto(`https://zupt-bites-and-bills.lovable.app${OLD}`)).toBe("/fotos/amigos.jpg");
  });

  it("as outras fotos ficam como estão", () => {
    const sent = "https://exemplo.supabase.co/storage/v1/object/public/fotos/lojas/a-pequena.jpg";
    expect(ownPhoto(sent)).toBe(sent);
    expect(ownPhoto("")).toBe("");
    expect(ownPhoto("/fotos/amigos.jpg")).toBe("/fotos/amigos.jpg");
    const unknown = "/__l5e/assets-v1/57b7524b-327c-4935-bc69-dda557090cc6/outra.jpg";
    expect(ownPhoto(unknown)).toBe(unknown);
    const elsewhere = `https://outro-site.com${OLD}`;
    expect(ownPhoto(elsewhere)).toBe(elsewhere);
  });

  it("a loja, o item e o cartão do pedido trocam ao ler do banco", () => {
    const [store] = sampleCatalog.stores;
    const [item] = sampleCatalog.items;
    if (!store || !item) throw new Error("sem exemplo");
    const old = `/__l5e/assets-v1/a1/${"hamburguer.jpg"}`;
    const row = { ...storeRow(store, 0), photo: old, cover: old, gallery: [old] };
    const read = storeOfRow(row, store.printer);
    expect(read.photo).toBe("/fotos/hamburguer.jpg");
    expect(read.cover).toBe("/fotos/hamburguer.jpg");
    expect(read.gallery).toEqual(["/fotos/hamburguer.jpg"]);
    expect(itemOfRow({ ...itemRow(item, 0), photo: old }).photo).toBe("/fotos/hamburguer.jpg");
    const order = orderOfRow(
      { number: 7, customer_id: null, status: "entregue", data: { cardPhoto: old } } as never,
      null,
      null,
    );
    expect(order.cardPhoto).toBe("/fotos/hamburguer.jpg");
    const plain = orderOfRow(
      { number: 8, customer_id: null, status: "entregue", data: {} } as never,
      null,
      null,
    );
    expect("cardPhoto" in plain).toBe(false);
  });

  it("a página e a prévia do link (no servidor) também trocam", () => {
    const old = "/__l5e/assets-v1/a1/capa-hamburguer.jpg";
    const store = linkStoreOf({
      slug: "a",
      name: "A",
      kind: "",
      minutes: 30,
      photo: old,
      cover: old,
      alt: old,
    });
    expect(store?.photo).toBe("/fotos/capa-hamburguer.jpg");
    expect(store?.cover).toBe("/fotos/capa-hamburguer.jpg");
    expect(store?.alt).toBe(old);
    const item = linkItemOf({ id: "i", store_slug: "a", name: "X", description: "", photo: old });
    expect(item?.photo).toBe("/fotos/capa-hamburguer.jpg");
  });

  it("ler a foto antiga não grava nada de volta no banco", () => {
    const [store] = sampleCatalog.stores;
    if (!store) throw new Error("sem exemplo");
    const old = "/__l5e/assets-v1/a1/hamburguer.jpg";
    const read = storeOfRow({ ...storeRow(store, 0), photo: old }, store.printer);
    const catalog = { ...sampleCatalog, stores: [read] };
    expect(noChanges(changedRows(catalog, catalog))).toBe(true);
  });
});
