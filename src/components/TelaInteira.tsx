import { useEffect } from "react";

import { isAndroid, shouldAskFullscreen } from "@/lib/tela-inteira";

function openedFromIcon() {
  return ["fullscreen", "standalone", "minimal-ui"].some(
    (mode) => window.matchMedia(`(display-mode: ${mode})`).matches,
  );
}

/**
 * Tela inteira no Android (src/lib/tela-inteira.ts): each touch, while the app does not have
 * the whole screen, asks for it. Nothing shows and nothing happens on the iPhone, in a browser
 * tab or when the phone says no.
 */
export function TelaInteira() {
  useEffect(() => {
    const ask = () => {
      const page = document.documentElement;
      const scene = {
        android: isAndroid(navigator.userAgent),
        fromIcon: openedFromIcon(),
        canAsk: document.fullscreenEnabled === true && typeof page.requestFullscreen === "function",
        isFull: document.fullscreenElement !== null,
      };
      if (!shouldAskFullscreen(scene)) return;
      page.requestFullscreen({ navigationUI: "hide" }).catch(() => {
        // The phone said no: the app stays as it is.
      });
    };
    document.addEventListener("click", ask, true);
    return () => document.removeEventListener("click", ask, true);
  }, []);
  return null;
}
