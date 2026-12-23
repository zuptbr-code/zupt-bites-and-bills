import { MessageCircle, Navigation, Phone } from "lucide-react";

import { placeLink, storeHello, storeMapAddress, whatsappLink } from "@/lib/maps";
import type { Store } from "@/lib/sample-data";
import { checkPhone } from "@/lib/validation";

/**
 * Polimento 13 (pedido do dono, 23/12/2026): "Abrir no mapa" under the store's address on Sobre
 * a loja: the place on Google Maps, a plain link with no key (Etapa 28 shows no map either).
 */
export function OpenMapLink({ address }: { address: Store["address"] }) {
  const place = storeMapAddress(address);
  if (!place) return null;
  return (
    <a
      href={placeLink(place)}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-3 ml-7 inline-flex h-11 items-center gap-2 rounded-full bg-background px-4 text-[15px] font-bold text-brand"
    >
      <Navigation aria-hidden className="size-[18px]" strokeWidth={2.25} />
      Abrir no mapa
    </a>
  );
}

const contactButton =
  "flex h-12 items-center justify-center gap-2 rounded-full text-base font-bold";

/**
 * Polimento 13: "Ligar" and, next to it, "WhatsApp" with the message ready ("Olá! Vi a Brasa do
 * Bairro no Zupt."). The celular of the store always has 11 numbers; one saved before that rule,
 * if any, keeps only "Ligar para a loja".
 */
export function StoreContactButtons({
  store,
  onCall,
}: {
  store: Pick<Store, "name" | "phone">;
  onCall: () => void;
}) {
  if (!store.phone) return null;
  const whatsapp = checkPhone(store.phone) === null;
  return (
    <div data-contato="" className={whatsapp ? "grid grid-cols-2 gap-3" : ""}>
      <button
        type="button"
        onClick={onCall}
        aria-label={whatsapp ? "Ligar para a loja" : undefined}
        className={`${contactButton} w-full bg-secondary text-secondary-foreground`}
      >
        <Phone aria-hidden className="size-5" strokeWidth={2.25} />
        {whatsapp ? "Ligar" : "Ligar para a loja"}
      </button>
      {whatsapp && (
        <a
          href={whatsappLink(store.phone, storeHello(store.name))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chamar a loja no WhatsApp"
          className={`${contactButton} bg-tint-mint text-brand`}
        >
          <MessageCircle aria-hidden className="size-5" strokeWidth={2.25} />
          WhatsApp
        </a>
      )}
    </div>
  );
}
