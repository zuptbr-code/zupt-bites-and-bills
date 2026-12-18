// EXEMPLO: every store, menu item and order in this file is sample data.
// It stands in for the real data until the app has a database.
import { photos } from "./photos";

export type CategoryId = "comida" | "mercado" | "farmacia" | "pet";

export type Store = {
  slug: string;
  name: string;
  kind: string;
  category: CategoryId;
  rating: string;
  reviews: number;
  minutes: number;
  deliveryCents: number;
  minOrderCents: number;
  photo: string;
  cover: string;
  alt: string;
  sections: string[];
};

export type MenuItem = {
  id: string;
  storeSlug: string;
  section: string;
  name: string;
  description: string;
  priceCents: number;
  photo: string;
  alt: string;
};

export const stores: Store[] = [
  {
    slug: "brasa-do-bairro",
    name: "Brasa do Bairro",
    kind: "Hambúrguer",
    category: "comida",
    rating: "4,8",
    reviews: 320,
    minutes: 25,
    deliveryCents: 490,
    minOrderCents: 2000,
    photo: photos.hamburguer,
    cover: photos.capaHamburguer,
    alt: "Hambúrguer artesanal",
    sections: ["Burgers", "Porções", "Bebidas"],
  },
  {
    slug: "cantina-da-nona",
    name: "Cantina da Nona",
    kind: "Massas",
    category: "comida",
    rating: "4,9",
    reviews: 214,
    minutes: 40,
    deliveryCents: 0,
    minOrderCents: 0,
    photo: photos.massa,
    cover: photos.massa,
    alt: "Prato de massa com molho de tomate e manjericão",
    sections: ["Massas"],
  },
  {
    slug: "mercado-sol",
    name: "Mercado Sol",
    kind: "Mercado",
    category: "mercado",
    rating: "4,7",
    reviews: 158,
    minutes: 35,
    deliveryCents: 390,
    minOrderCents: 0,
    photo: photos.cesta,
    cover: photos.cesta,
    alt: "Cesta com pão, frutas e verduras",
    sections: ["Hortifruti", "Padaria"],
  },
];

export const menuItems: MenuItem[] = [
  {
    id: "brasa-classico",
    storeSlug: "brasa-do-bairro",
    section: "Burgers",
    name: "Brasa Clássico",
    description: "Pão brioche, carne de 160 g, queijo, alface e molho da casa",
    priceCents: 2890,
    photo: photos.hamburguer,
    alt: "Hambúrguer artesanal",
  },
  {
    id: "brasa-duplo",
    storeSlug: "brasa-do-bairro",
    section: "Burgers",
    name: "Brasa Duplo",
    description: "Duas carnes de 120 g, cheddar e bacon",
    priceCents: 3690,
    photo: photos.hamburguerDuplo,
    alt: "Hambúrguer duplo com bacon",
  },
  {
    id: "batata-rustica",
    storeSlug: "brasa-do-bairro",
    section: "Porções",
    name: "Batata rústica",
    description: "Porção de 300 g com alecrim",
    priceCents: 1600,
    photo: photos.batataRustica,
    alt: "Batata rústica com alecrim",
  },
  {
    id: "guarana-lata",
    storeSlug: "brasa-do-bairro",
    section: "Bebidas",
    name: "Guaraná lata",
    description: "350 ml, bem gelado",
    priceCents: 650,
    photo: photos.guarana,
    alt: "Copo de guaraná com gelo",
  },
  {
    id: "espaguete-ao-sugo",
    storeSlug: "cantina-da-nona",
    section: "Massas",
    name: "Espaguete ao sugo",
    description: "Molho de tomate fresco, manjericão e parmesão",
    priceCents: 3490,
    photo: photos.massa,
    alt: "Espaguete com molho de tomate e manjericão",
  },
  {
    id: "lasanha-bolonhesa",
    storeSlug: "cantina-da-nona",
    section: "Massas",
    name: "Lasanha à bolonhesa",
    description: "Massa fresca, molho de carne e queijo gratinado",
    priceCents: 4290,
    photo: photos.lasanha,
    alt: "Fatia de lasanha à bolonhesa",
  },
  {
    id: "cesta-da-semana",
    storeSlug: "mercado-sol",
    section: "Hortifruti",
    name: "Cesta da semana",
    description: "Frutas e verduras frescas para a semana",
    priceCents: 5990,
    photo: photos.cesta,
    alt: "Cesta com frutas e verduras",
  },
  {
    id: "pao-caseiro",
    storeSlug: "mercado-sol",
    section: "Padaria",
    name: "Pão caseiro",
    description: "Pão de fermentação natural, 500 g",
    priceCents: 1490,
    photo: photos.paoCaseiro,
    alt: "Pão caseiro fatiado",
  },
];

// EXEMPLO: the "Seu último pedido" card on the start screen.
export const lastOrder = {
  title: "Clássico e batata",
  photo: photos.hamburguerBatata,
  alt: "Hambúrguer artesanal com batata",
  priceCents: 4490,
  items: [
    { itemId: "brasa-classico", qty: 1 },
    { itemId: "batata-rustica", qty: 1 },
  ],
};

// EXEMPLO: the order shown on the tracking screen.
export const exampleOrder = {
  number: "1042",
  storeSlug: "brasa-do-bairro",
  itemCount: 5,
  totalCents: 9170,
  courier: "Rafael",
  deliveryCode: "4821",
  arrival: "19:42",
  times: ["19:10", "19:14", "19:33", "19:42"],
};

export function getStore(slug: string) {
  return stores.find((store) => store.slug === slug);
}

export function getItem(id: string) {
  return menuItems.find((item) => item.id === id);
}

export function itemsOfStore(slug: string) {
  return menuItems.filter((item) => item.storeSlug === slug);
}
