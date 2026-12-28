import { useEffect, useState } from "react";

import type { CourierDetails } from "@/lib/courier-profile";
import { loadOrderCourier } from "@/lib/courier-profile-db";

/**
 * Etapa 82 (plano do perfil do entregador): a foto e o veículo do entregador, só durante a
 * entrega (`on`). Lido de novo quando a etapa do pedido muda; fora da entrega, nada.
 */
export function useOrderCourier(numero: string, on: boolean, step: string | undefined) {
  const [seen, setSeen] = useState<{ details: CourierDetails; photoUrl: string | null } | null>(
    null,
  );
  useEffect(() => {
    if (!on) {
      setSeen(null);
      return;
    }
    let live = true;
    void loadOrderCourier(numero).then((found) => {
      if (live) setSeen(found);
    });
    return () => {
      live = false;
    };
  }, [numero, on, step]);
  return on ? seen : null;
}
