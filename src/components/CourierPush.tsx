import { Link } from "@tanstack/react-router";
import { BellRing, Package } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { CourierEmpty, courierMainButton } from "@/components/Courier";
import { OnOff } from "@/components/Panel";
import { useCourierPush, useCourierPushTest } from "@/components/useCourierPush";
import {
  COURIER_PUSH_TEXT,
  courierPushHasSwitch,
  courierPushNudge,
  courierPushRowText,
  courierWaitingText,
} from "@/lib/aviso-do-entregador";
import { isAppleMobile } from "@/lib/push";

// Etapa 95 do plano do aviso do entregador (o dono mandou começar em 29/12/2026, com as
// recomendações D1 e D2): a linha "Aviso com o app fechado" na Conta e, em Entregas, a frase com
// "Ligar aviso" quando ele espera um chamado com o aviso desligado neste celular. Etapa 96: o
// "Testar o aviso" na linha da Conta, com o aviso ligado neste celular.

/** Where "Como ligar" of Entregas takes him: this line of the Conta. */
export const COURIER_PUSH_ROW_ID = "aviso";

/** The line of the Conta, in each case of this phone (nothing while it is being read). */
export function CourierPushRow() {
  const { state, busy, turnOn, turnOff } = useCourierPush();
  const { testing, sent, test } = useCourierPushTest(state);
  const [apple, setApple] = useState(false);
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => setApple(isAppleMobile(navigator.userAgent, navigator.maxTouchPoints)), []);
  const shown = state !== null;
  // "Como ligar" (Entregas) opens the Conta right on this line.
  useEffect(() => {
    if (shown && window.location.hash === `#${COURIER_PUSH_ROW_ID}`) {
      row.current?.scrollIntoView({ block: "center" });
    }
  }, [shown]);
  if (state === null) return null;
  return (
    <li ref={row} id={COURIER_PUSH_ROW_ID} data-aviso-do-entregador={state} className="py-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5">
        <span className="min-w-0 leading-snug">
          <span className="block text-[17px] font-semibold">{COURIER_PUSH_TEXT.rowTitle}</span>
          <span className="block text-[15px] text-muted-foreground">
            {courierPushRowText(state)}
          </span>
        </span>
        {courierPushHasSwitch(state) && (
          <OnOff
            on={state === "ligado"}
            label={COURIER_PUSH_TEXT.rowTitle}
            disabled={busy}
            onChange={(on) => void (on ? turnOn() : turnOff())}
          />
        )}
      </div>
      {state === "ligado" && (
        <div className="mt-2.5">
          <button
            type="button"
            disabled={testing || busy}
            onClick={() => void test()}
            className="inline-flex h-11 w-fit items-center gap-2 rounded-full border-2 border-border bg-card px-4 text-base font-semibold text-foreground disabled:opacity-60"
          >
            <BellRing className="size-5 text-muted-foreground" strokeWidth={2} aria-hidden />
            {COURIER_PUSH_TEXT.testButton}
          </button>
          <div role="status" className="text-[15px] leading-snug">
            {sent && (
              <>
                <p className="mt-2 font-semibold">{COURIER_PUSH_TEXT.testSent}</p>
                <p className="mt-0.5 text-muted-foreground">{COURIER_PUSH_TEXT.testTip}</p>
              </>
            )}
          </div>
        </div>
      )}
      {state === "bloqueado" && (
        <div className="mt-2 rounded-2xl bg-background p-3 text-[15px] leading-snug">
          <p className="font-semibold">{COURIER_PUSH_TEXT.howToFree}</p>
          <p className="mt-0.5">
            {apple ? COURIER_PUSH_TEXT.freeIphone : COURIER_PUSH_TEXT.freeAndroid}
          </p>
        </div>
      )}
      {state === "iphone" && (
        <ol className="mt-2 list-decimal space-y-1 rounded-2xl bg-background py-3 pr-3 pl-8 text-[15px] leading-snug">
          {COURIER_PUSH_TEXT.installIphone.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      <p className="mt-1.5 text-[15px] leading-snug text-muted-foreground">
        {COURIER_PUSH_TEXT.whenAvailable}
      </p>
    </li>
  );
}

/**
 * Entregas, with him Disponível and nothing to pick up (D1). With the aviso on (or while it is
 * read), the phrase of before; with it off on this phone, the phrase and "Ligar aviso" (or "Como
 * ligar", where the phone does not let him turn it on here).
 */
export function CourierWaiting() {
  const { state, busy, turnOn } = useCourierPush();
  const nudge = courierPushNudge(state);
  return (
    <div data-aviso-em-entregas={state ?? "lendo"}>
      <CourierEmpty icon={Package} text={courierWaitingText(state)}>
        {nudge?.button === "ligar" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void turnOn()}
            className={`mt-7 ${courierMainButton} disabled:opacity-60`}
          >
            {COURIER_PUSH_TEXT.turnOn}
          </button>
        )}
        {nudge?.button === "como-ligar" && (
          <Link
            to="/entregador/conta"
            hash={COURIER_PUSH_ROW_ID}
            className={`mt-7 ${courierMainButton}`}
          >
            {COURIER_PUSH_TEXT.howToTurnOn}
          </Link>
        )}
      </CourierEmpty>
    </div>
  );
}
