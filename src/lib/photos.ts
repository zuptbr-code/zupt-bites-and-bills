// Example photos. Every photo shown in the app is listed here, so each store's
// own photos can replace them in this one place.
import amigos from "@/assets/amigos.jpg.asset.json";
import cesta from "@/assets/cesta.jpg.asset.json";
import hamburguer from "@/assets/hamburguer.jpg.asset.json";
import hamburguerBatata from "@/assets/hamburguer-batata.jpg.asset.json";
import massa from "@/assets/massa.jpg.asset.json";

export const photos = {
  hamburguerBatata: hamburguerBatata.url,
  hamburguer: hamburguer.url,
  massa: massa.url,
  cesta: cesta.url,
  amigos: amigos.url,
} as const;
