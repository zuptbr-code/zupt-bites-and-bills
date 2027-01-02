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
  it("opens as Zupz, on the whole screen, standing up", () => {
    expect(manifest.name).toBe("Zupz");
    expect(manifest.short_name).toBe("Zupz");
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
      "512x512 monochrome",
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

describe("app do entregador instalável (Etapa 26, seção 15.8)", () => {
  const courier = JSON.parse(
    readFileSync(resolve(publicDir, "entregador.webmanifest"), "utf8"),
  ) as typeof manifest & { id: string; scope: string };

  it("opens as Zupz Entregador in the courier app, with the same icons and look", () => {
    expect(courier.name).toBe("Zupz Entregador");
    expect(courier.id).toBe("/entregador");
    expect(courier.start_url).toBe("/entregador");
    expect(courier.scope).toBe("/entregador");
    expect(courier.display).toBe(manifest.display);
    expect(courier.orientation).toBe(manifest.orientation);
    expect(courier.background_color).toBe(manifest.background_color);
    expect(courier.icons).toEqual(manifest.icons);
  });
});

describe("o Z no cantinho dos avisos (7.289)", () => {
  const sw = readFileSync(resolve(publicDir, "sw.js"), "utf8");

  it("the notification keeps the colored logo and uses the Z alone in the corner", () => {
    expect(sw).toContain('icon: "/icon-192.png"');
    expect(sw).toContain('badge: "/badge-96.png"');
    expect(sw).not.toContain('badge: "/icon-192.png"');
  });

  it("the Z is a 96x96 picture with a transparent background", () => {
    const png = readFileSync(resolve(publicDir, "badge-96.png"));
    expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(96);
    expect(png.readUInt32BE(20)).toBe(96);
    // Color type 6: colors with transparency, so Android draws only the shape of the Z.
    expect(png[25]).toBe(6);
  });
});

describe("o Z no grupo de avisos (7.300)", () => {
  const manifest = JSON.parse(readFileSync(resolve(publicDir, "manifest.webmanifest"), "utf8"));
  const courier = JSON.parse(readFileSync(resolve(publicDir, "entregador.webmanifest"), "utf8"));

  it("both installed apps offer the white Z for places that draw one color", () => {
    for (const one of [manifest, courier]) {
      expect(one.icons).toContainEqual({
        src: "/icon-monochrome-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "monochrome",
      });
      // The colored logo stays the home screen icon.
      expect(one.icons.filter((icon: { purpose: string }) => icon.purpose === "any")).toHaveLength(
        2,
      );
    }
  });

  it("the Z is a 512x512 picture with a transparent background", () => {
    const png = readFileSync(resolve(publicDir, "icon-monochrome-512.png"));
    expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(512);
    expect(png.readUInt32BE(20)).toBe(512);
    expect(png[25]).toBe(6);
  });
});
