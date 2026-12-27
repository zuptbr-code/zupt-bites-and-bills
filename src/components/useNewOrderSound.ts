import { useEffect, useRef, useSyncExternalStore } from "react";

import { useApp } from "@/components/AppProvider";
import {
  RING_EVERY_MS,
  arrivalNumbers,
  shouldRing,
  showSoundBanner,
  titleWithCount,
  waitingNumbers,
} from "@/lib/new-order-sound";
import type { Store } from "@/lib/sample-data";

// Som de pedido novo (Etapa 22, seção 14.8). What lasts while the panel is open in this tab:
// whether there was already a touch (the browser only plays after one) and the orders that
// were waiting when the store tapped Silenciar. Reloading the page starts again.
type Live = { unlocked: boolean; silenced: string[] };

let live: Live = { unlocked: false, silenced: [] };
const serverLive: Live = live;
const listeners = new Set<() => void>();
let audio: AudioContext | null = null;
let lastRing = 0;

function change(next: Partial<Live>) {
  live = { ...live, ...next };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The first touch on the panel turns the sound on (the browser needs it). */
export function unlockSound() {
  const AudioClass =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  try {
    if (AudioClass) audio ??= new AudioClass();
    if (audio?.state === "suspended") void audio.resume();
  } catch {
    audio = null;
  }
  if (!live.unlocked) change({ unlocked: true });
}

/** A short warning made by the app itself (two notes, no music file). */
export function ring() {
  lastRing = Date.now();
  const context = audio;
  if (!context) return;
  const start = context.currentTime;
  [880, 1175].forEach((frequency, index) => {
    const at = start + index * 0.2;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.18);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.2);
  });
}

/** Whether there was already a touch in this tab (also used by the courier app, Etapa 27). */
export function useSoundUnlocked() {
  return useSyncExternalStore(
    subscribe,
    () => live.unlocked,
    () => serverLive.unlocked,
  );
}

/** Rings every 10 seconds while `ringing`; moving between screens keeps the same beat. */
export function useRingEvery(ringing: boolean, extra?: () => void) {
  const latest = useRef(extra);
  latest.current = extra;
  useEffect(() => {
    if (!ringing) return;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      ring();
      latest.current?.();
      timer = setTimeout(next, RING_EVERY_MS);
    };
    timer = setTimeout(next, Math.max(0, lastRing + RING_EVERY_MS - Date.now()));
    return () => clearTimeout(timer);
  }, [ringing]);
}

/**
 * Any touch or key turns the sound on, until it is on. It listens to the finished tap (click),
 * so the banner that goes away does not move the button under the finger mid-tap.
 */
export function useUnlockOnTouch(unlocked: boolean) {
  useEffect(() => {
    if (unlocked) return;
    window.addEventListener("click", unlockSound, true);
    window.addEventListener("keydown", unlockSound, true);
    return () => {
      window.removeEventListener("click", unlockSound, true);
      window.removeEventListener("keydown", unlockSound, true);
    };
  }, [unlocked]);
}

/** Puts "(2) " in front of the tab title while `count` is above 0. */
export function useTitleCount(count: number) {
  useEffect(() => {
    const apply = () => {
      const title = titleWithCount(document.title, count);
      if (title !== document.title) document.title = title;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      document.title = titleWithCount(document.title, 0);
    };
  }, [count]);
}

/** What the Pedidos screen shows: the banner to turn the sound on and Silenciar. */
export function useSoundState(store: Store | undefined) {
  const { ready, orders } = useApp();
  const { unlocked, silenced } = useSyncExternalStore(
    subscribe,
    () => live,
    () => serverLive,
  );
  const waiting = ready && store ? waitingNumbers(orders, store.slug) : [];
  const soundOn = Boolean(store?.newOrderSound);
  const arrivals = ready && store ? arrivalNumbers(orders, store.slug) : [];
  return {
    waiting,
    unlocked,
    // Polimento 72: it also rings while a customer at the store waits for "Vi, já vou entregar".
    ringing:
      shouldRing({ waiting, soundOn, unlocked, silenced }) ||
      (soundOn && unlocked && arrivals.length > 0),
    banner: ready && store ? showSoundBanner({ soundOn, unlocked }) : false,
    unlock: unlockSound,
    silence: () => change({ silenced: waiting }),
  };
}

/**
 * Used once by the frame of every screen of an open store: rings every 10 seconds while an
 * order waits, the switch is on, the panel was touched and the order was not silenced; puts
 * the number of waiting orders in front of the tab title.
 */
export function useNewOrderSound(store: Store | undefined) {
  const { waiting, unlocked, ringing } = useSoundState(store);
  // Any touch or key on the panel turns the sound on.
  useUnlockOnTouch(unlocked);
  // Every 10 seconds; moving between the store's screens keeps the same beat.
  useRingEvery(ringing);
  // "(2) Pedidos da loja": the router writes the title on each screen, so it is put back.
  useTitleCount(waiting.length);
}
