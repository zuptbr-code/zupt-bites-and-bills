import { describe, expect, it } from "vitest";

import {
  ACCEPTED_PHOTOS,
  COVER_HEIGHT,
  COVER_HINT,
  COVER_WIDTH,
  dataUrlBytes,
  LOGO_HINT,
  NOT_A_PHOTO,
  PHOTO_MAX_BYTES,
  PHOTO_QUALITIES,
  frameBox,
  frameShape,
  framedCut,
  isPhotoFile,
  keepInside,
  photoCut,
  reducePhoto,
} from "@/lib/upload";
import { roomFor, type KeyStore } from "@/lib/storage";

describe("fotos enviadas do celular (seção 8)", () => {
  it("logo: o quadrado do meio, em 256 × 256", () => {
    expect(photoCut("logo", 4000, 3000)).toEqual({
      sx: 500,
      sy: 0,
      sw: 3000,
      sh: 3000,
      width: 256,
      height: 256,
    });
    expect(photoCut("logo", 1000, 1600)).toMatchObject({ sx: 0, sy: 300, sw: 1000, sh: 1000 });
  });

  it("capa: sempre 16 × 9, em 1440 × 810 (Polimento 8), do meio da foto", () => {
    expect(photoCut("capa", 4000, 3000)).toEqual({
      sx: 0,
      sy: 375,
      sw: 4000,
      sh: 2250,
      width: 1440,
      height: 810,
    });
    // A photo wider than 16 × 9 loses the sides.
    expect(photoCut("capa", 3000, 1000)).toMatchObject({ sx: 611, sy: 0, sw: 1778, sh: 1000 });
    expect(photoCut("capa", 800, 600)).toMatchObject({ width: 1440, height: 810 });
    // Three times the widest the page gets (480), for the phones with the best screens.
    expect(COVER_WIDTH).toBe(480 * 3);
    expect(COVER_WIDTH / COVER_HEIGHT).toBeCloseTo(16 / 9);
  });

  it("enquadrar: a logo quadrada e a capa 16 × 9", () => {
    expect(frameShape("logo")).toBe(1);
    expect(frameShape("capa")).toBeCloseTo(16 / 9);
  });

  it("enquadrar: aproximar e arrastar escolhem o pedaço da foto", () => {
    // Zoom 2 on a 4000 × 3000 photo: a 1500 × 1500 square; moved to the top left corner.
    expect(framedCut("logo", 4000, 3000, { zoom: 2, x: 0, y: 0 })).toEqual({
      sx: 0,
      sy: 0,
      sw: 1500,
      sh: 1500,
      width: 256,
      height: 256,
    });
    // Moved to the right edge, the square stops at the edge of the photo.
    expect(framedCut("logo", 4000, 3000, { zoom: 2, x: 1, y: 0.5 })).toMatchObject({
      sx: 2500,
      sy: 750,
    });
    // The capa can go up and down a tall photo.
    expect(framedCut("capa", 1600, 2000, { zoom: 1, x: 0.5, y: 0 })).toMatchObject({
      sx: 0,
      sy: 0,
      sw: 1600,
      sh: 900,
    });
  });

  it("enquadrar: o quadro nunca passa da foto nem do aproximar máximo", () => {
    const box = frameBox("capa", 1000, 1000, { zoom: 9, x: -5, y: 7 });
    expect(box.sw).toBeCloseTo(1000 / 3);
    expect(box.sx).toBe(0);
    expect(box.sy + box.sh).toBeCloseTo(1000);
    const inside = keepInside("logo", 2000, 1000, { zoom: 1, x: 0.9, y: 0.1 });
    expect(inside).toEqual({ zoom: 1, x: 0.75, y: 0.5 });
    const cut = framedCut("logo", 333, 777, { zoom: 3, x: 1, y: 1 });
    expect(cut.sx + cut.sw).toBeLessThanOrEqual(333);
    expect(cut.sy + cut.sh).toBeLessThanOrEqual(777);
  });

  it("os formatos aceitos aparecem na tela", () => {
    expect(ACCEPTED_PHOTOS).toBe("image/jpeg,image/png,image/webp");
    expect(LOGO_HINT).toBe(
      "Foto quadrada, de pelo menos 256 × 256. JPG, PNG ou WEBP. Depois de escolher, você enquadra.",
    );
    expect(COVER_HINT).toBe(
      "Foto deitada, no formato 16 por 9 (como 1920 × 1080). JPG, PNG ou WEBP. Depois de escolher, você enquadra.",
    );
    expect(NOT_A_PHOTO).toBe("Escolha uma foto JPG, PNG ou WEBP.");
  });

  it("item e relato: até 600 no lado maior", () => {
    expect(photoCut("item", 3000, 4000)).toMatchObject({ width: 450, height: 600 });
    expect(photoCut("relato", 4000, 3000)).toMatchObject({ width: 600, height: 450 });
    expect(photoCut("item", 300, 200)).toMatchObject({ width: 300, height: 200 });
  });

  it('só fotos: outro arquivo mostra "Escolha uma foto JPG, PNG ou WEBP."', async () => {
    expect(isPhotoFile({ type: "image/jpeg" })).toBe(true);
    expect(isPhotoFile({ type: "application/pdf" })).toBe(false);
    const pdf = new File(["%PDF"], "cardapio.pdf", { type: "application/pdf" });
    expect(await reducePhoto(pdf, "item")).toEqual({ ok: false, error: NOT_A_PHOTO });
  });

  it("sem espaço no aparelho, a foto não entra", () => {
    const kept: Record<string, string> = {};
    const full: KeyStore = {
      getItem: (key) => kept[key] ?? null,
      setItem: () => {
        throw new DOMException("cheio", "QuotaExceededError");
      },
      removeItem: (key) => {
        delete kept[key];
      },
    };
    const roomy: KeyStore = {
      getItem: (key) => kept[key] ?? null,
      setItem: (key, value) => {
        kept[key] = value;
      },
      removeItem: (key) => {
        delete kept[key];
      },
    };
    expect(roomFor(full, "data:image/jpeg;base64,AAAA")).toBe(false);
    expect(roomFor(roomy, "data:image/jpeg;base64,AAAA")).toBe(true);
    expect(Object.keys(kept)).toEqual([]);
    // Device storage blocked: everything lasts until the page is reloaded.
    expect(roomFor(null, "x")).toBe(true);
  });

  it("Polimento 8: a foto cabe no banco (até 2 MB)", () => {
    expect(dataUrlBytes("data:image/jpeg;base64,QUJD")).toBe(3);
    expect(dataUrlBytes("data:image/jpeg;base64,QUI=")).toBe(2);
    expect(dataUrlBytes("data:image/jpeg;base64,QQ==")).toBe(1);
    expect(PHOTO_MAX_BYTES).toBeLessThan(2 * 1024 * 1024);
    expect(PHOTO_QUALITIES[0]).toBe(0.82);
    expect([...PHOTO_QUALITIES].sort((a, b) => b - a)).toEqual([...PHOTO_QUALITIES]);
  });
});
