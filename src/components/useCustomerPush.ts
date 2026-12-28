import { useCallback, useEffect, useState } from "react";

import { useApp } from "@/components/AppProvider";
import { CUSTOMER_PUSH_TEXT } from "@/lib/aviso-do-cliente";
import { pushStateOf, turnOffPush, turnOnPush, type PushState } from "@/lib/push";

// Etapa 73 do plano do fechamento final: o aviso do pedido no celular do cliente.

/** The state of the customer's aviso on this phone; null while it is being read. */
export function useCustomerPush() {
  const { notify } = useApp();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  const read = useCallback(async () => {
    const next = await pushStateOf("cliente").catch((): PushState => "sem-aviso");
    setState(next);
    return next;
  }, []);

  useEffect(() => {
    void read();
  }, [read]);

  const turnOn = useCallback(async () => {
    setBusy(true);
    const ok = await turnOnPush("cliente").catch(() => false);
    const next = await read();
    setBusy(false);
    if (ok && next === "ligado") {
      notify(CUSTOMER_PUSH_TEXT.on, CUSTOMER_PUSH_TEXT.onText);
    } else if (next !== "bloqueado") {
      notify(CUSTOMER_PUSH_TEXT.failed, CUSTOMER_PUSH_TEXT.failedText);
    }
  }, [notify, read]);

  const turnOff = useCallback(async () => {
    setBusy(true);
    const ok = await turnOffPush("cliente").catch(() => false);
    await read();
    setBusy(false);
    if (!ok) notify(CUSTOMER_PUSH_TEXT.offFailed, CUSTOMER_PUSH_TEXT.failedText);
  }, [notify, read]);

  return { state, busy, turnOn, turnOff };
}
