// Etapa 74 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
// etapas 73 a 79 no automático"): a foto do link mandado no WhatsApp. A loja mostra a capa (ou
// o logo), o item mostra a foto dele, e o resto mostra a imagem da Zupt, no lugar da imagem
// antiga com as lojas de exemplo.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { PUBLISHED_HOSTS } from "@/lib/bancos";
import { SITE, ZUPT_LINK_IMAGE, imageMeta, linkImage, pageHead, wholeAddress } from "@/lib/head";

const read = (path: string) => readFileSync(path, "utf8");
const metaOf = (meta: { property?: string; name?: string; content?: string }[], key: string) =>
  meta.filter((one) => one.property === key || one.name === key).map((one) => one.content);

describe("Etapa 74: a foto do link", () => {
  it("sempre no endereço publicado, inteiro", () => {
    expect(SITE).toBe(`https://${PUBLISHED_HOSTS[0]}`);
    expect(ZUPT_LINK_IMAGE.url).toBe("https://zupt-bites-and-bills.lovable.app/zupt-link.png");
    expect(wholeAddress("/__l5e/assets-v1/a/capa.jpg")).toBe(`${SITE}/__l5e/assets-v1/a/capa.jpg`);
    expect(wholeAddress("https://banco.supabase.co/x.jpg")).toBe("https://banco.supabase.co/x.jpg");
    expect(wholeAddress("")).toBeNull();
    expect(wholeAddress("data:image/jpeg;base64,AAAA")).toBeNull();
    expect(wholeAddress("//outro.site/x.jpg")).toBeNull();
    expect(wholeAddress("http://sem-cadeado/x.jpg")).toBeNull();
  });

  it("a capa; sem capa, o logo; sem os dois, a imagem da Zupt", () => {
    expect(linkImage(["https://a/capa.jpg", "https://a/logo.jpg"], "Curto Burguer")).toEqual({
      url: "https://a/capa.jpg",
      alt: "Curto Burguer",
    });
    expect(linkImage(["", "https://a/logo.jpg"], "Curto Burguer").url).toBe("https://a/logo.jpg");
    expect(linkImage(["", ""], "Curto Burguer")).toBe(ZUPT_LINK_IMAGE);
  });

  it("uma foto só por página, também no X, com o tamanho da imagem da Zupt", () => {
    const meta = pageHead("Buscar | Zupt", "Ache lojas.").meta;
    expect(metaOf(meta, "og:image")).toEqual([ZUPT_LINK_IMAGE.url]);
    expect(metaOf(meta, "twitter:image")).toEqual([ZUPT_LINK_IMAGE.url]);
    expect(metaOf(meta, "og:image:width")).toEqual(["1200"]);
    expect(metaOf(meta, "og:image:height")).toEqual(["630"]);
    const store = imageMeta(linkImage(["https://a/capa.jpg"], "Loja"));
    expect(metaOf(store, "og:image:width")).toEqual([]);
    expect(metaOf(store, "og:image:alt")).toEqual(["Loja"]);
  });

  it("a loja, o Sobre a loja e o item usam as fotos deles", () => {
    expect(read("src/routes/loja.$slug.tsx")).toContain(
      "...imageMeta(linkImage([store.cover, store.photo], store.name))",
    );
    expect(read("src/routes/loja.$slug_.sobre.tsx")).toContain(
      "...imageMeta(linkImage([store.cover, store.photo], store.name))",
    );
    expect(read("src/routes/loja.$slug_.$itemId.tsx")).toContain(
      "[loaderData.item.photo, loaderData.store.cover, loaderData.store.photo]",
    );
  });

  it("o Início, a sacola e o pedido usam a imagem da Zupt; a raiz continua sem foto", () => {
    for (const path of [
      "src/routes/index.tsx",
      "src/routes/sacola.tsx",
      "src/routes/pedido.$numero.tsx",
    ]) {
      expect(read(path)).toContain("...imageMeta(),");
    }
    expect(read("src/routes/__root.tsx")).not.toMatch(/property: "og:image"|name: "twitter:image"/);
  });

  it("a imagem da Zupt está no app, com 1200 × 630", () => {
    const png = readFileSync("public/zupt-link.png");
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
