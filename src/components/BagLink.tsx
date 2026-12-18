import { Link } from "@tanstack/react-router";

import { useApp } from "@/components/AppProvider";
import { formatBRL } from "@/lib/cart";

/** The pink "Ver sacola" bar. Shows nothing while the bag is empty. */
export function BagLink() {
  const { totals } = useApp();
  if (totals.count === 0) return null;
  return (
    <Link
      to="/sacola"
      className="flex h-[58px] items-center gap-3 rounded-full bg-primary pr-6 pl-2.5 text-[17px] font-bold text-primary-foreground"
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-secondary-foreground">
        {totals.count}
      </span>
      <span className="flex-1">Ver sacola</span>
      <span>{formatBRL(totals.itemsCents)}</span>
    </Link>
  );
}
