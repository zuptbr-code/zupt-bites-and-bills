import { act, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useRobotCheck, type RobotCheck } from "@/components/RobotCheck";
import type { RobotCheckSetting } from "@/lib/robots";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Options = { sitekey: string; callback: (token: string) => void; size: string };

/** A fake Cloudflare Turnstile on the page: it keeps the options and lets the test answer. */
function fakeTurnstile() {
  const boxes: Options[] = [];
  const api = {
    render: vi.fn((_place: HTMLElement, options: Options) => {
      boxes.push(options);
      return "caixa-1";
    }),
    reset: vi.fn(),
    remove: vi.fn(),
  };
  (window as unknown as { turnstile?: typeof api }).turnstile = api;
  return { api, boxes };
}

function show(setting: RobotCheckSetting | null) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  const seen: { current: RobotCheck | null } = { current: null };
  function Screen() {
    const robot = useRobotCheck(setting);
    useEffect(() => {
      seen.current = robot;
    });
    return <form>{robot.box}</form>;
  }
  act(() => root.render(<Screen />));
  return { place, root, seen };
}

afterEach(() => {
  delete (window as unknown as { turnstile?: unknown }).turnstile;
  document.body.innerHTML = "";
});

describe("Etapa 57: a caixinha na tela", () => {
  it("sem a chave, não aparece nada e nada é mandado", () => {
    const { place, root, seen } = show(null);
    expect(place.querySelector("form")?.innerHTML).toBe("");
    expect(seen.current?.missing).toBe(false);
    expect(seen.current?.token).toBeUndefined();
    expect(document.querySelectorAll("script")).toHaveLength(0);
    act(() => root.unmount());
  });

  it("com a chave, aparece e só deixa seguir depois de confirmada", async () => {
    const { api, boxes } = fakeTurnstile();
    const { root, seen } = show({ provider: "turnstile", siteKey: "chave-publica" });
    await act(async () => {});
    expect(api.render).toHaveBeenCalledTimes(1);
    expect(boxes[0]?.sitekey).toBe("chave-publica");
    expect(seen.current?.missing).toBe(true);

    act(() => boxes[0]?.callback("t1"));
    expect(seen.current?.missing).toBe(false);
    await expect(seen.current?.token?.()).resolves.toBe("t1");

    // The token was used: a second try asks the box to check again.
    let second: Promise<string | undefined> | undefined;
    act(() => {
      second = seen.current?.token?.();
    });
    expect(api.reset).toHaveBeenCalledTimes(1);
    act(() => boxes[0]?.callback("t2"));
    await expect(second).resolves.toBe("t2");

    act(() => root.unmount());
    expect(api.remove).toHaveBeenCalledWith("caixa-1");
  });
});
