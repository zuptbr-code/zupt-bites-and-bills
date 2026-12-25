/**
 * Polimento 40 (pedido do dono, 25/12/2026): when the step of the order changes with the order page
 * open, the phone vibrates lightly once, a single light touch, different from "Fazer pedido"
 * (Polimento 34). Only where the phone lets a site do it: the iPhone does not.
 */
export const STEP_BUZZ: readonly number[] = [18];

export function buzzNewStep() {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate([...STEP_BUZZ]);
  }
}

/** The title and the line under it come in like this when the step changes (not on opening). */
export const NEW_STEP_IN =
  "block animate-in fade-in-0 slide-in-from-bottom-2 duration-500 motion-reduce:animate-none";
