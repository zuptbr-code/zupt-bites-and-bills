import { PawPrint, Pill, ShoppingBasket, Utensils, type LucideIcon } from "lucide-react";

import type { CategoryId } from "@/lib/sample-data";

export const categories: { id: CategoryId; name: string; icon: LucideIcon; tint: string }[] = [
  { id: "comida", name: "Comida", icon: Utensils, tint: "bg-tint-pink" },
  { id: "mercado", name: "Mercado", icon: ShoppingBasket, tint: "bg-tint-mint" },
  { id: "farmacia", name: "Farmácia", icon: Pill, tint: "bg-tint-cream" },
  { id: "pet", name: "Pet", icon: PawPrint, tint: "bg-tint-pink" },
];
