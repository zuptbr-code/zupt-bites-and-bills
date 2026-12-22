import { useState } from "react";
import { LIST_PAGE } from "@/lib/admin";

/**
 * Etapa 54: a long list of the Painel da Zupt shows a part at a time ("Mostrar mais"). When
 * the choice of filters changes (`choice`), it starts again from the first part.
 */
export function useListPage<Row>(list: Row[], choice: string) {
  const [shown, setShown] = useState({ choice, count: LIST_PAGE });
  const count = shown.choice === choice ? shown.count : LIST_PAGE;
  return {
    rows: list.slice(0, count),
    left: Math.max(0, list.length - count),
    more: () => setShown({ choice, count: count + LIST_PAGE }),
  };
}
