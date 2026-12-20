import { placeLines, type Order } from "@/lib/orders";

/**
 * "Entregar em" (telas 27 and 44, Etapa 28): the street, the bairro and city, and the ponto de
 * referência. Orders placed before keep only the street line.
 */
export function AddressLines({ order }: { order: Pick<Order, "address" | "place"> }) {
  const { line, area, reference } = placeLines(order);
  return (
    <>
      <p className="mt-0.5 text-base">{line}</p>
      {area && <p className="text-base">{area}</p>}
      {reference && (
        <p className="text-[15px] text-muted-foreground">Ponto de referência: {reference}</p>
      )}
    </>
  );
}
