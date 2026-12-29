import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import { useApp } from "@/components/AppProvider";
import {
  COURIER_PUSH_TEXT,
  courierPushNow,
  keepCourierPush,
  markTurnedOff,
  onCourierPush,
  readCourierPush,
  refreshCourierPush,
} from "@/lib/aviso-do-entregador";
import { turnOffPush, turnOnPush } from "@/lib/push";

// Etapa 95 do plano do aviso do entregador: o aviso com o app fechado à vista (a linha da Conta e
// a frase de Entregas). No lugar do usePushAlerts("entregador"), que perguntava no primeiro toque.

/**
 * In the frame of every courier screen: keeps the aviso when the app opens (only where the phone
 * already allows it and he did not turn it off here) and reads it again when he comes back.
 */
export function useCourierPushAuto(session: string | null) {
  useEffect(() => {
    if (!session) return;
    void keepCourierPush(session);
    const back = () => {
      if (document.visibilityState === "visible") void refreshCourierPush();
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [session]);
}

/** The aviso of this phone (null while it is being read), with Ligar and Desligar. */
export function useCourierPush() {
  const { notify } = useApp();
  const state = useSyncExternalStore(onCourierPush, courierPushNow, () => null);
  const [busy, setBusy] = useState(false);

  // Ligar: the phone asks now (D2), after his touch.
  const turnOn = useCallback(async () => {
    setBusy(true);
    markTurnedOff(false);
    const ok = await turnOnPush("entregador").catch(() => false);
    const next = await readCourierPush();
    setBusy(false);
    if (ok && next === "ligado") {
      notify(COURIER_PUSH_TEXT.on, COURIER_PUSH_TEXT.onText);
    } else if (next !== "bloqueado") {
      notify(COURIER_PUSH_TEXT.failed, COURIER_PUSH_TEXT.failedText);
    }
  }, [notify]);

  // Desligar: only this phone's line goes, and it stays off when the app opens again.
  const turnOff = useCallback(async () => {
    setBusy(true);
    const ok = await turnOffPush("entregador").catch(() => false);
    if (ok) markTurnedOff(true);
    await readCourierPush();
    setBusy(false);
    if (!ok) notify(COURIER_PUSH_TEXT.offFailed, COURIER_PUSH_TEXT.failedText);
  }, [notify]);

  // The read itself is the frame's (useCourierPushAuto): it is the same on every screen.
  return { state, busy, turnOn, turnOff };
}
