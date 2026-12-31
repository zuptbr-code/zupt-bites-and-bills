import { Link } from "@tanstack/react-router";
import { Bike, Clock, Star } from "lucide-react";

import { useFeeDistrict } from "@/components/useCityStores";
import { formatFee } from "@/lib/cart";
import { deliveryFor } from "@/lib/catalog";
import type { Store } from "@/lib/sample-data";
import { Picture } from "@/components/Picture";

export function StoreRow({ store, onOpen }: { store: Store; onOpen?: () => void }) {
  // Etapa 41: the fee to the bairro of the chosen address (Etapa 112: in the store's city).
  const fee = deliveryFor(store, useFeeDistrict(store));
  return (
    <Link
      to="/loja/$slug"
      params={{ slug: store.slug }}
      {...(onOpen ? { onClick: onOpen } : {})}
      className="flex items-center gap-4 py-3.5"
    >
      <Picture
        src={store.photo}
        alt={store.alt}
        width={90}
        height={90}
        loading="lazy"
        className="size-[90px] shrink-0 rounded-[20px] object-cover"
      />
      <div className="min-w-0">
        <h3 className="truncate text-lg font-bold">{store.name}</h3>
        <p className="text-[15px] text-muted-foreground">
          {store.kind}
          {!store.open && (
            <span className="font-semibold text-secondary-foreground"> · Fechada</span>
          )}
        </p>
        <div className="mt-1.5 flex items-center gap-3.5 text-sm text-muted-foreground">
          <span className="flex items-center gap-1 font-bold text-foreground">
            <Star className="size-4 fill-rating text-rating" />
            {store.rating}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" strokeWidth={2} />
            {store.minutes} min
          </span>
          <span
            className={`flex items-center gap-1.5 ${fee === 0 ? "font-bold text-success" : ""}`}
          >
            <Bike className="size-4" strokeWidth={2} />
            {formatFee(fee)}
          </span>
        </div>
      </div>
    </Link>
  );
}
