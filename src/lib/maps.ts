// Endereço completo e Abrir no mapa (Etapa 28, seção 15.8). The Zupt shows no map and uses no
// GPS: it only opens the app the courier chooses (Google Maps or Waze) with the address.
import { placeOf, type Order } from "./orders";
import type { StoreAddress } from "./sample-data";
import { phoneDigits } from "./validation";

export type MapApp = "google" | "waze";

export const mapApps: { id: MapApp; name: string }[] = [
  { id: "google", name: "Google Maps" },
  { id: "waze", name: "Waze" },
];

/** What goes to the map: street, number, bairro, city and "Brasil" (no complement). */
export function mapAddress(parts: Pick<StoreAddress, "street" | "number" | "district" | "city">) {
  return [parts.street, parts.number, parts.district, parts.city, "Brasil"]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

/** The customer's address for the map; an order placed before Etapa 28 has only its line. */
export function orderMapAddress(order: Pick<Order, "address" | "place">) {
  const place = placeOf(order);
  return place ? mapAddress(place) : [order.address.trim(), "Brasil"].filter(Boolean).join(", ");
}

/** The store's address for the map, or null when the store has none yet. */
export function storeMapAddress(address: StoreAddress | null) {
  return address ? mapAddress(address) : null;
}

/** Opens the chosen app with the address and the route. */
export function mapLink(app: MapApp, address: string) {
  const query = encodeURIComponent(address);
  return app === "google"
    ? `https://www.google.com/maps/dir/?api=1&destination=${query}&dir_action=navigate`
    : `https://waze.com/ul?q=${query}&navigate=yes`;
}

/** "Olá! Sou o Rafael, entregador do seu pedido da Brasa do Bairro." */
export function courierHello(courierName: string, storeName: string) {
  return `Olá! Sou o ${courierName}, entregador do seu pedido da ${storeName}.`;
}

/** WhatsApp with the customer's phone and the message ready. */
export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/55${phoneDigits(phone)}?text=${encodeURIComponent(text)}`;
}

/**
 * Polimento 13 (7.47): "Abrir no mapa" on Sobre a loja: the store's place on Google Maps, a plain
 * link with no key; the phone opens it in its map app.
 */
export function placeLink(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/** Polimento 13: the message a customer starts with on the store's WhatsApp. */
export function storeHello(storeName: string) {
  return `Olá! Vi a ${storeName} no Zupt.`;
}
