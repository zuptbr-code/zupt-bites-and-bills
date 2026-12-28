import { BellRing } from "lucide-react";
import { useState } from "react";

import { useCustomerPush } from "@/components/useCustomerPush";
import { CUSTOMER_PUSH_TEXT } from "@/lib/aviso-do-cliente";

// Etapa 73 do plano do fechamento final (pedido do dono em 28/12/2026): o aviso do pedido no
// celular do cliente, com o app fechado. O cartão fica na tela do pedido; a linha, no Perfil.

/** "Agora não" hides the card of this order until the app opens again. */
const hidden = new Set<string>();

/** The card of the order page, while the order is not over and the aviso is not on. */
export function CustomerPushCard({ numero, active }: { numero: string; active: boolean }) {
  const { state, busy, turnOn } = useCustomerPush();
  const [, setHide] = useState(0);
  if (!active || hidden.has(numero)) return null;
  if (state !== "desligado" && state !== "bloqueado" && state !== "iphone") return null;
  return (
    <section
      data-aviso-do-cliente={state}
      className="mb-5 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-3xl bg-tint-mint p-[18px]"
    >
      <span className="flex size-11 items-center justify-center rounded-[12px] bg-card text-brand">
        <BellRing className="size-5" strokeWidth={2} />
      </span>
      <div className="min-w-0 leading-snug">
        <h2 className="text-[17px] font-bold">{CUSTOMER_PUSH_TEXT.cardTitle}</h2>
        <p className="mt-0.5 text-[15px]">
          {state === "desligado"
            ? CUSTOMER_PUSH_TEXT.cardText
            : state === "bloqueado"
              ? CUSTOMER_PUSH_TEXT.blocked
              : CUSTOMER_PUSH_TEXT.iphone}
        </p>
      </div>
      <div className="col-span-2 flex flex-wrap items-center gap-3">
        {state === "desligado" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void turnOn()}
            className="flex h-12 flex-1 items-center justify-center rounded-full bg-brand px-5 text-base font-bold text-brand-foreground disabled:opacity-60"
          >
            {CUSTOMER_PUSH_TEXT.turnOn}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            hidden.add(numero);
            setHide((n) => n + 1);
          }}
          className="flex h-12 items-center justify-center rounded-full px-4 text-base font-semibold text-foreground"
        >
          {CUSTOMER_PUSH_TEXT.notNow}
        </button>
      </div>
    </section>
  );
}
