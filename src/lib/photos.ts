// Example photos. Every photo shown in the app is listed here, so each store's
// own photos can replace them in this one place.
import amigos from "@/assets/amigos.jpg.asset.json";
import batataRustica from "@/assets/batata-rustica.jpg.asset.json";
import capaHamburguer from "@/assets/capa-hamburguer.jpg.asset.json";
import cesta from "@/assets/cesta.jpg.asset.json";
import guarana from "@/assets/guarana.jpg.asset.json";
import hamburguer from "@/assets/hamburguer.jpg.asset.json";
import hamburguerBatata from "@/assets/hamburguer-batata.jpg.asset.json";
import hamburguerDuplo from "@/assets/hamburguer-duplo.jpg.asset.json";
import lasanha from "@/assets/lasanha.jpg.asset.json";
import leite from "@/assets/leite.jpg.asset.json";
import massa from "@/assets/massa.jpg.asset.json";
import nhoque from "@/assets/nhoque.jpg.asset.json";
import paoCaseiro from "@/assets/pao-caseiro.jpg.asset.json";
import queijoMinas from "@/assets/queijo-minas.jpg.asset.json";
import tiramisu from "@/assets/tiramisu.jpg.asset.json";

export const photos = {
  hamburguerBatata: hamburguerBatata.url,
  hamburguer: hamburguer.url,
  hamburguerDuplo: hamburguerDuplo.url,
  capaHamburguer: capaHamburguer.url,
  batataRustica: batataRustica.url,
  guarana: guarana.url,
  massa: massa.url,
  lasanha: lasanha.url,
  cesta: cesta.url,
  paoCaseiro: paoCaseiro.url,
  amigos: amigos.url,
  nhoque: nhoque.url,
  tiramisu: tiramisu.url,
  queijoMinas: queijoMinas.url,
  leite: leite.url,
} as const;
