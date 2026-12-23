import { describe, expect, it } from "vitest";

import { capaBehindCamera, isAndroid, shouldAskFullscreen } from "@/lib/tela-inteira";

const android = { android: true, fromIcon: true, canAsk: true, isFull: false };

describe("tela inteira no Android (pedido do dono, 23/12/2026)", () => {
  it("o toque pede a tela inteira só no Android, no app instalado e quando ainda não tem", () => {
    expect(shouldAskFullscreen(android)).toBe(true);
    expect(shouldAskFullscreen({ ...android, android: false })).toBe(false);
    expect(shouldAskFullscreen({ ...android, fromIcon: false })).toBe(false);
    expect(shouldAskFullscreen({ ...android, canAsk: false })).toBe(false);
    expect(shouldAskFullscreen({ ...android, isFull: true })).toBe(false);
  });

  it("reconhece o Android pelo navegador", () => {
    expect(
      isAndroid(
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36",
      ),
    ).toBe(true);
    expect(
      isAndroid(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      ),
    ).toBe(false);
  });

  it("a capa fica atrás da câmera enquanto está no topo", () => {
    expect(capaBehindCamera(240, 30)).toBe(true);
    expect(capaBehindCamera(30, 30)).toBe(false);
    expect(capaBehindCamera(-10, 30)).toBe(false);
    // Sem a faixa da câmera, nada muda.
    expect(capaBehindCamera(240, 0)).toBe(false);
  });
});
