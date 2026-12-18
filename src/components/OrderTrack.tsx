import { Bike, Check, ChefHat, House, type LucideIcon } from "lucide-react";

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

const top = tips[1].x - tips[0].x;
const diagonal = Math.hypot(tips[1].x - tips[2].x, tips[2].y - tips[1].y);
const bottom = tips[3].x - tips[2].x;
// How much of the Z is already painted in each situation.
const painted: Record<OrderStep, number> = {
  aguardando: 0,
  aceito: 0.01,
  preparando: top,
  saiu: top + diagonal + (courierOnTheWay.x - tips[2].x),
  entregue: top + diagonal + bottom,
};

const labels = ["Aceito", "Preparando", "Saiu", "Sua casa"] as const;
const icons: [LucideIcon, LucideIcon, LucideIcon, LucideIcon] = [Check, ChefHat, Bike, House];
const labelPlaces = [
  { x: 54, y: 20, anchor: "start" },
  { x: 346, y: 20, anchor: "end" },
  { x: 32, y: 298, anchor: "start" },
  { x: 324, y: 298, anchor: "end" },
] as const;

export function OrderTrack({ step, times }: { step: OrderStep; times: string[] }) {
  const stepIndex = step === "aguardando" ? -1 : orderSteps.indexOf(step);
  const marker = step === "saiu" ? courierOnTheWay : tips[stepIndex];
  const MarkerIcon = icons[stepIndex];

  return (
    <svg
      viewBox="0 0 390 328"
      role="img"
      aria-label={`Etapas do pedido: ${labels.join(", ")}. Situação atual: ${labels[stepIndex] ?? "Aguardando a loja"}.`}
      className="block w-full"
    >
      <g fill="none" strokeWidth="34" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} className="stroke-brand-mid" />
        {painted[step] > 0 && (
          <path d={path} className="stroke-brand-pink" strokeDasharray={`${painted[step]} 2000`} />
        )}
      </g>

      {tips.map((tip, index) => {
        const done = index < stepIndex || (step === "saiu" && index === 2);
        if (!done && index === stepIndex) return null;
        const Icon = icons[index];
        return done ? (
          <g key={index}>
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
        <g>
          <circle
            cx={marker.x}
            cy={marker.y}
            r="30"
            strokeWidth="5"
            className="fill-primary stroke-card"
          />
          <MarkerIcon
            x={marker.x - 14}
            y={marker.y - 14}
            size={28}
            strokeWidth={2}
            className="text-primary-foreground"
          />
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
