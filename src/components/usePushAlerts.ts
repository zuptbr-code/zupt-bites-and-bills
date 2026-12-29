import { useEffect } from "react";
import { pushSupported, turnOnPush, type PushArea } from "@/lib/push";

/**
 * Etapa 54: the aviso with the app closed, for the Painel da loja. When the phone already allows
 * it, the app keeps its address in the banco at once; otherwise it asks on the first touch (the
 * phone only asks after a touch). The courier app has its own since the Etapa 95 (plano do aviso
 * do entregador): it asks only on "Ligar aviso" (`useCourierPushAuto`).
 */
export function usePushAlerts(area: PushArea, inside: boolean) {
  useEffect(() => {
    if (!inside || !pushSupported() || Notification.permission === "denied") return;
    const turnOn = () => {
      void turnOnPush(area).catch(() => {
        // Without the aviso the app still works; it rings only while open.
      });
    };
    if (Notification.permission === "granted") {
      turnOn();
      return;
    }
    window.addEventListener("click", turnOn, { capture: true, once: true });
    return () => window.removeEventListener("click", turnOn, { capture: true });
  }, [area, inside]);
}
