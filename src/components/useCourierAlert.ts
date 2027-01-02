import { useEffect, useSyncExternalStore } from "react";

import { useApp } from "@/components/AppProvider";
import {
  unlockSound,
  useRingEvery,
  useSoundUnlocked,
  useTitleCount,
  useUnlockOnTouch,
} from "@/components/useNewOrderSound";
import { calledOrder, stillCalling, toPickUp } from "@/lib/courier";
import { shouldRing, showSoundBanner } from "@/lib/new-order-sound";

// O aviso de entrega (Etapa 27, seção 15.8): with the courier app open, Disponível and an
// order to pick up, a short sound every 10 seconds and a vibration where the phone allows.
// What lasts while the app is open in this tab: the orders silenced with Silenciar.

let silenced: string[] = [];
const noneSilenced: string[] = [];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function silence(numbers: string[]) {
  silenced = numbers;
  for (const listener of listeners) listener();
}

/** Vibrates where the phone allows it (Android); elsewhere nothing happens. */
function vibrate() {
  try {
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    // Some browsers do not let the page vibrate.
  }
}

/** Manter a tela ligada (tela 64) only shows where the phone allows it. */
export function canKeepScreenOn() {
  return typeof navigator !== "undefined" && "wakeLock" in navigator;
}

/** What the screens show: the banners, Silenciar, and the orders to pick up. */
export function useCourierAlertState() {
  const { ready, orders, catalog, courierApp, courierAccount } = useApp();
  const unlocked = useSoundUnlocked();
  const silencedNow = useSyncExternalStore(
    subscribe,
    () => silenced,
    () => noneSilenced,
  );
  // Etapa 117: what he accepted does not ring any more (it is still in Para pegar).
  const list =
    ready && courierAccount
      ? stillCalling(toPickUp(courierApp, catalog, orders, courierAccount), courierAccount)
      : [];
  const waiting = list.map((order) => order.number);
  const available = Boolean(courierAccount?.available);
  return {
    list,
    waiting,
    unlocked,
    ringing: shouldRing({ waiting, soundOn: available, unlocked, silenced: silencedNow }),
    banner: ready && courierAccount ? showSoundBanner({ soundOn: available, unlocked }) : false,
    call: available ? calledOrder(list, silencedNow) : null,
    unlock: unlockSound,
    silence: () => silence(waiting),
  };
}

/** Keeps the screen on while `on` (Wake Lock), and asks again when the app comes back. */
function useKeepScreenOn(on: boolean) {
  useEffect(() => {
    if (!on || !canKeepScreenOn()) return;
    let lock: WakeLockSentinel | null = null;
    let stopped = false;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const got = await navigator.wakeLock.request("screen");
        if (stopped) void got.release();
        else lock = got;
      } catch {
        // The phone said no (battery saver, for example): the screen just sleeps as usual.
      }
    };
    void request();
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, [on]);
}

/** Used once by the frame of every screen of the courier app. */
export function useCourierAlert() {
  const { courierAccount } = useApp();
  const state = useCourierAlertState();
  useUnlockOnTouch(state.unlocked);
  useRingEvery(state.ringing, vibrate);
  // "(1) Entregas": the number of orders to pick up in front of the tab title.
  useTitleCount(state.waiting.length);
  useKeepScreenOn(Boolean(courierAccount?.available && courierAccount.screenOn));
  return state;
}
