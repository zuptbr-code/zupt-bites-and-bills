import { useEffect, useState } from "react";

import { loadSeenCouriers, type SeenCourier } from "@/lib/courier-profile-db";
import type { SupabaseArea } from "@/lib/supabase";
import { phoneDigits } from "@/lib/validation";

/**
 * Etapa 81 (plano do perfil do entregador): a foto, o veículo e a chave Pix dos entregadores que
 * a loja pode ver, lidos do banco ao abrir a tela e de novo quando `again` muda (um pedido para
 * entrar aprovado, por exemplo). Sem as partes novas no banco, nada aparece e a tela fica como
 * antes.
 */
export function useSeenCouriers(area: SupabaseArea, again: string, on = true) {
  const [seen, setSeen] = useState<Map<string, SeenCourier> | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    void loadSeenCouriers(area).then((found) => {
      if (live && found) setSeen(found);
    });
    return () => {
      live = false;
    };
  }, [area, again, on]);
  return {
    /** The banco answered with the new parts (without them, nothing new shows). */
    loaded: seen !== null,
    of: (phone: string) => seen?.get(phoneDigits(phone)) ?? null,
  };
}
