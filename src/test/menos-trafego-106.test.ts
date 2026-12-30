// Etapa 106 do plano final: com a ligação ao vivo ligada, a leitura de garantia é de minuto em
// minuto; sem ela, de 10 em 10 segundos, como antes. O que muda continua chegando na hora.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => {
  const subscribed: ((status: string) => void)[] = [];
  const removed: unknown[] = [];
  const client = {
    channel: () => {
      const channel = {
        on: () => channel,
        subscribe: (done: (status: string) => void) => (subscribed.push(done), channel),
      };
      return channel;
    },
    removeChannel: async (channel: unknown) => void removed.push(channel),
  };
  return { subscribed, removed, client };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: () => fake.client,
}));

import { LIVE_CHECK_MS, LIVE_CONNECTED_CHECK_MS, liveCheckMs } from "@/lib/live-pace";
import { watchLiveDb } from "@/lib/orders-db";

describe("Etapa 106: de quanto em quanto tempo o aparelho confere", () => {
  it("de minuto em minuto com a ligação ao vivo; de 10 em 10 segundos sem ela", () => {
    expect(LIVE_CHECK_MS).toBe(10_000);
    expect(LIVE_CONNECTED_CHECK_MS).toBe(60_000);
    expect(liveCheckMs(true)).toBe(60_000);
    expect(liveCheckMs(false)).toBe(10_000);
  });

  it("só conta como ligado quando todas as áreas do aparelho estão ligadas", () => {
    fake.subscribed.length = 0;
    const connected: boolean[] = [];
    const changes = vi.fn();
    const stop = watchLiveDb(["loja", "dono"], changes, (now) => connected.push(now));
    expect(fake.subscribed).toHaveLength(2);
    fake.subscribed[0]!("SUBSCRIBED");
    expect(connected).toEqual([false]);
    // ao ligar, lê na hora o que mudou enquanto ligava
    expect(changes).toHaveBeenCalledTimes(1);
    fake.subscribed[1]!("SUBSCRIBED");
    expect(connected).toEqual([false, true]);
    expect(changes).toHaveBeenCalledTimes(2);
    // a ligação de uma área cai: volta a conferir de 10 em 10 segundos
    fake.subscribed[0]!("CHANNEL_ERROR");
    expect(connected).toEqual([false, true, false]);
    fake.subscribed[0]!("SUBSCRIBED");
    expect(connected).toEqual([false, true, false, true]);
    stop();
    expect(fake.removed).toHaveLength(2);
  });

  it("o aparelho usa a regra, e nada é conferido depois que a tela fecha", () => {
    const app = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(app).not.toContain("setInterval(() => void refreshLive(areas), 10_000)");
    expect(app).toContain("liveCheckMs(connected)");
    expect(app).toContain("watchLiveDb(areas, soon, onConnected)");
    expect(app).toMatch(/ended = true;\s*stop\(\);/);
    expect(app).toMatch(/if \(ended\) return;/);
  });
});
