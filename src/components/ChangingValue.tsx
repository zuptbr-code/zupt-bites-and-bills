import { useState } from "react";

/**
 * Polimento 30 (pedido do dono, 24/12/2026): a value of the bag that changes comes up smoothly,
 * with the movement of the "Adicionar" button (Polimento 26). The first value just shows.
 */
export function ChangingValue({ text }: { text: string }) {
  const [opening] = useState(text);
  const [moved, setMoved] = useState(false);
  // Once the value changed, every change after it comes up too (also back to the first value).
  if (!moved && text !== opening) setMoved(true);
  return (
    <span
      key={text}
      data-valor-que-muda=""
      className={`inline-block tabular-nums ${moved || text !== opening ? "animate-in duration-200 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none" : ""}`}
    >
      {text}
    </span>
  );
}
