import { Bike, Check, ChefHat, House, ShoppingBag, Store, type LucideIcon } from "lucide-react";
import { useState } from "react";

export const orderSteps = ["aceito", "preparando", "saiu", "entregue"] as const;
/** "aguardando": the store has not accepted yet, so nothing is painted. */
export type OrderStep = (typeof orderSteps)[number] | "aguardando";

type Point = { x: number; y: number };

// The four tips of the big Z, top-left to bottom-right.
const tips: [Point, Point, Point, Point] = [
  { x: 72, y: 84 },
  { x: 328, y: 84 },
  { x: 50, y: 246 },
  { x: 306, y: 246 },
];
const courierOnTheWay: Point = { x: 183, y: 246 };
const path = `M${tips[0].x} ${tips[0].y}H${tips[1].x}L${tips[2].x} ${tips[2].y}H${tips[3].x}`;
// Polimento 39: the start of the Z, where the shine runs while the order waits for the store.
const start = `M${tips[0].x} ${tips[0].y}H${tips[1].x}`;

const top = tips[1].x - tips[0].x;
const diagonal = Math.hypot(tips[1].x - tips[2].x, tips[2].y - tips[1].y);
const bottom = tips[3].x - tips[2].x;
/** The whole length of the Z (Polimento 38: the pink is moved along it by its offset). */
export const zLength = top + diagonal + bottom;
// How much of the Z is already painted in each situation.
const painted: Record<OrderStep, number> = {
  aguardando: 0,
  aceito: 0.01,
  preparando: top,
  saiu: top + diagonal + (courierOnTheWay.x - tips[2].x),
  entregue: top + diagonal + bottom,
};

const deliveryLabels = ["Aceito", "Preparando", "Saiu", "Sua casa"] as const;
const deliveryIcons: [LucideIcon, LucideIcon, LucideIcon, LucideIcon] = [
  Check,
  ChefHat,
  Bike,
  House,
];
// Polimento 68: picking up at the store, the third dot is Pronto and the last is Retirado.
const pickupLabels = ["Aceito", "Preparando", "Pronto", "Retirado"] as const;
const pickupIcons: [LucideIcon, LucideIcon, LucideIcon, LucideIcon] = [
  Check,
  ChefHat,
  Store,
  ShoppingBag,
];
const labelPlaces = [
  { x: 54, y: 20, anchor: "start" },
  { x: 346, y: 20, anchor: "end" },
  { x: 32, y: 298, anchor: "start" },
  { x: 324, y: 298, anchor: "end" },
] as const;

export function OrderTrack({
  step,
  times,
  sketch = false,
  delivered = false,
  pickup = false,
}: {
  step: OrderStep;
  times: string[];
  /** The order was delivered (Polimento 43: delivered with the page open, a little party). */
  delivered?: boolean;
  /** The drawing of the page while it loads (Polimento 37): no shine of the waiting order. */
  sketch?: boolean;
  /** Polimento 68: the customer picks the order up at the store. */
  pickup?: boolean;
}) {
  const labels = pickup ? pickupLabels : deliveryLabels;
  const icons = pickup ? pickupIcons : deliveryIcons;
  const stepIndex = step === "aguardando" ? -1 : orderSteps.indexOf(step);
  const marker = step === "saiu" ? courierOnTheWay : tips[stepIndex];
  const MarkerIcon = icons[stepIndex];
  // Polimento 38: the step the page opened with. Only a step that changes after it walks; the
  // page opens with the Z already painted, as before.
  const [openedWith] = useState(step);
  const walked = step !== openedWith;
  // Polimento 43: delivered after the page opened: "Sua casa" comes in with a joyful bounce, once.
  const [openedDelivered] = useState(delivered);
  const party = delivered && !openedDelivered;

  return (
    <svg
      viewBox="0 0 390 328"
      role="img"
      aria-label={`Etapas do pedido: ${labels.join(", ")}. Situação atual: ${labels[stepIndex] ?? "Aguardando a loja"}.`}
      className="block w-full"
    >
      <g fill="none" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} className="stroke-brand-mid" />
        {step === "aguardando" && !sketch && (
          <path
            d={start}
            data-brilho-esperando=""
            className="z-espera stroke-brand-foreground/25"
          />
        )}
        {painted[step] > 0 && (
          <path
            d={path}
            data-rosa-do-z=""
            className="z-anda stroke-brand-pink"
            strokeDasharray={`${zLength} ${zLength + 100}`}
            style={{ strokeDashoffset: zLength - painted[step] }}
          />
        )}
      </g>

      {tips.map((tip, index) => {
        const done = index < stepIndex || (step === "saiu" && index === 2);
        if (!done && index === stepIndex) return null;
        const Icon = icons[index];
        // Polimento 38: the ✓ of Saiu waits for the pink that walks down the Z.
        const reachedNow = walked && step === "saiu" && index === 2;
        return done ? (
          <g key={index} className={reachedNow ? "z-chega" : undefined}>
            <circle cx={tip.x} cy={tip.y} r="17" className="fill-card" />
            <Check x={tip.x - 10} y={tip.y - 10} size={20} strokeWidth={3} className="text-brand" />
          </g>
        ) : (
          <g key={index}>
            <circle
              cx={tip.x}
              cy={tip.y}
              r="16"
              strokeWidth="4"
              className="fill-brand stroke-brand-mid"
            />
            {Icon && (
              <Icon
                x={tip.x - 8}
                y={tip.y - 8}
                size={16}
                strokeWidth={2.25}
                className="text-brand-foreground"
              />
            )}
          </g>
        );
      })}

      {marker && MarkerIcon && (
        <g
          key={party ? "festa" : step}
          data-etapa-atual=""
          data-chegou={walked ? "" : undefined}
          data-festa={party ? "" : undefined}
          className={party ? "z-festa" : walked ? "z-chega" : undefined}
        >
          {party && (
            <circle
              cx={marker.x}
              cy={marker.y}
              r="30"
              data-estouro=""
              className="z-estouro fill-none stroke-primary"
              strokeWidth="4"
            />
          )}
          {step !== "entregue" && (
            <circle
              cx={marker.x}
              cy={marker.y}
              r="30"
              data-pulso=""
              className="z-pulsa fill-primary"
            />
          )}
          <circle
            cx={marker.x}
            cy={marker.y}
            r="30"
            strokeWidth="5"
            className="fill-primary stroke-card"
          />
          {/* Polimento 41: on the way, the bike sways lightly, as if pedalling. */}
          <g
            data-bicicleta={step === "saiu" ? "" : undefined}
            className={step === "saiu" ? "pedala" : undefined}
          >
            <MarkerIcon
              x={marker.x - 14}
              y={marker.y - 14}
              size={28}
              strokeWidth={2}
              className="text-primary-foreground"
            />
          </g>
        </g>
      )}

      {labelPlaces.map((place, index) => (
        <g key={index} textAnchor={place.anchor}>
          <text x={place.x} y={place.y} className="fill-brand-foreground text-[17px] font-bold">
            {labels[index]}
          </text>
          <text x={place.x} y={place.y + 21} className="fill-brand-foreground/75 text-[15px]">
            {times[index] ?? ""}
          </text>
        </g>
      ))}
    </svg>
  );
}
