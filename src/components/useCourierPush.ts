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
  sendCourierPushTest,
  turnOnCourierPush,
} from "@/lib/aviso-do-entregador";
import type { PushState } from "@/lib/push";
import { turnOffPush } from "@/lib/push";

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
    const ok = await turnOnCourierPush().catch(() => false);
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

/**
 * Etapa 96: Testar o aviso, on the line of the Conta (with the aviso on on this phone). "sent":
 * the function took it, and the aviso goes in about 10 seconds.
 */
export function useCourierPushTest(state: PushState | null) {
  const { notify } = useApp();
  const [testing, setTesting] = useState(false);
  const [sent, setSent] = useState(false);
  // Off, or anything else on the line, and the message of the last test goes.
  useEffect(() => {
    if (state !== "ligado") setSent(false);
  }, [state]);

  const test = useCallback(async () => {
    setTesting(true);
    setSent(false);
    const result = await sendCourierPushTest().catch(() => "falhou" as const);
    if (result === "celular") await readCourierPush();
    setTesting(false);
    if (result === "ok") setSent(true);
    else if (result === "celular") {
      notify(COURIER_PUSH_TEXT.testFailed, COURIER_PUSH_TEXT.testTurnOnAgain);
    } else notify(COURIER_PUSH_TEXT.testFailed, COURIER_PUSH_TEXT.failedText);
  }, [notify]);

  return { testing, sent, test };
}
