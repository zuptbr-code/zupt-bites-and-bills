import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const publicDir = resolve(__dirname, "../../public");
const manifest = JSON.parse(readFileSync(resolve(publicDir, "manifest.webmanifest"), "utf8")) as {
  name: string;
  short_name: string;
  start_url: string;
  display: string;
  orientation: string;
  background_color: string;
  icons: { src: string; sizes: string; purpose: string }[];
};

describe("app instalável (Etapa 8)", () => {
  it("opens as Zupt, on the whole screen, standing up", () => {
    expect(manifest.name).toBe("Zupt");
    expect(manifest.short_name).toBe("Zupt");
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("fullscreen");
    expect(manifest.orientation).toBe("portrait");
    expect(manifest.background_color).toBe("#0F3D2E");
  });

  it("has every icon the phone asks for, and the files exist", () => {
    expect(manifest.icons.map((icon) => `${icon.sizes} ${icon.purpose}`)).toEqual([
      "192x192 any",
      "512x512 any",
      "512x512 maskable",
    ]);
    for (const file of [
      ...manifest.icons.map((icon) => icon.src),
      "/apple-touch-icon.png",
      "/sw.js",
    ]) {
      expect(existsSync(resolve(publicDir, `.${file}`))).toBe(true);
    }
  });

  it("keeps nothing old on the phone", () => {
    const worker = readFileSync(resolve(publicDir, "sw.js"), "utf8");
    expect(worker).not.toMatch(/caches\.open|cache\.put|addAll/);
  });
});
