// EXEMPLO: every store, menu item and order in this file is sample data.
// It stands in for the real data until the app has a database.
import type { WeekHours } from "./hours";
import type { Courier, Order } from "./orders";
import type { Profile } from "./validation";
import { photos } from "./photos";

export type CategoryId = "comida" | "mercado" | "farmacia" | "pet";

/** Where the store stands with the Zupt (Etapa 12): only an approved store shows and sells. */
export type StoreStatus = "aguardando" | "aprovada" | "nao-aprovada" | "suspensa";

/** Where the store is (Etapa 10). Only the complement can be empty. */
export type StoreAddress = {
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
};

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
  /** "" when the store has no photo: the Z drawing is shown instead. */
  photo: string;
  cover: string;
  alt: string;
  sections: string[];
  /** A closed store shows "Fechada" and takes no orders. */
  open: boolean;
  /** "Sobre a loja": up to 300 letters, "" when the store wrote nothing (Etapa 10). */
  about: string;
  /** null for stores made before Etapa 10, until the store fills it in. */
  address: StoreAddress | null;
  /** "(35) 99801-1020", or "" until the store fills it in. */
  phone: string;
  /** Monday first; null when the store has saved no hours. */
  hours: WeekHours | null;
  status: StoreStatus;
  /** Why the Zupt did not approve or suspended the store; "" otherwise. */
  statusReason: string;
  /** The e-mail of the conta de loja the store belongs to (Etapa 16). */
  ownerEmail: string;
};

export type MenuItem = {
  id: string;
  storeSlug: string;
  section: string;
  name: string;
  description: string;
  priceCents: number;
  /** "" when the item has no photo. */
  photo: string;
  alt: string;
  /** A paused item shows "Indisponível" and cannot be added. */
  available: boolean;
  /** Deleted by the store: hidden everywhere, kept only so past orders still read. */
  removed?: boolean;
};

const closed = { open: false, from: "", to: "" };
const from = (open: string, close: string) => ({ open: true, from: open, to: close });

// EXEMPLO: the e-mail of the example conta de loja, owner of the three example stores.
export const STORE_ACCOUNT_EMAIL = "loja@exemplo.com";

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
    open: true,
    about: "Hambúrguer artesanal feito na brasa, com pão da casa.",
    address: {
      street: "Rua das Palmeiras",
      number: "85",
      complement: "",
      district: "Centro",
      city: "Pouso Alegre",
    },
    phone: "(35) 99801-1020",
    hours: [closed, ...Array.from({ length: 6 }, () => from("18:00", "23:30"))],
    status: "aprovada",
    statusReason: "",
    ownerEmail: STORE_ACCOUNT_EMAIL,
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
    sections: ["Massas", "Sobremesas"],
    open: true,
    about: "Massas frescas feitas como na casa da nona.",
    address: {
      street: "Rua dos Ipês",
      number: "210",
      complement: "",
      district: "Jardim Novo",
      city: "Pouso Alegre",
    },
    phone: "(35) 99702-3344",
    hours: Array.from({ length: 7 }, () => from("11:00", "23:00")),
    status: "aprovada",
    statusReason: "",
    ownerEmail: STORE_ACCOUNT_EMAIL,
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
    sections: ["Hortifruti", "Padaria", "Laticínios"],
    open: true,
    about: "Mercado do bairro com hortifrúti, padaria e o básico do dia a dia.",
    address: {
      street: "Rua do Comércio",
      number: "300",
      complement: "",
      district: "Centro",
      city: "Pouso Alegre",
    },
    phone: "(35) 99603-5566",
    hours: [...Array.from({ length: 6 }, () => from("07:00", "21:00")), from("08:00", "13:00")],
    status: "aprovada",
    statusReason: "",
    ownerEmail: STORE_ACCOUNT_EMAIL,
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
    available: true,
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
    available: true,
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
    available: true,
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
    available: true,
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
    available: true,
  },
  {
    id: "lasanha-da-casa",
    storeSlug: "cantina-da-nona",
    section: "Massas",
    name: "Lasanha da casa",
    description: "Massa fresca, molho de carne e queijo gratinado",
    priceCents: 3900,
    photo: photos.lasanha,
    alt: "Fatia de lasanha com molho de carne",
    available: true,
  },
  {
    id: "nhoque-ao-pesto",
    storeSlug: "cantina-da-nona",
    section: "Massas",
    name: "Nhoque ao pesto",
    description: "Nhoque de batata, pesto de manjericão e parmesão",
    priceCents: 3690,
    photo: photos.nhoque,
    alt: "Nhoque com pesto de manjericão",
    available: true,
  },
  {
    id: "tiramisu",
    storeSlug: "cantina-da-nona",
    section: "Sobremesas",
    name: "Tiramisù",
    description: "Creme de mascarpone, café e cacau",
    priceCents: 1890,
    photo: photos.tiramisu,
    alt: "Fatia de tiramisù com cacau",
    available: true,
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
    available: true,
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
    available: true,
  },
  {
    id: "queijo-minas",
    storeSlug: "mercado-sol",
    section: "Laticínios",
    name: "Queijo minas frescal",
    description: "Peça de 500 g",
    priceCents: 2990,
    photo: photos.queijoMinas,
    alt: "Queijo minas frescal numa tábua",
    available: true,
  },
  {
    id: "leite-integral",
    storeSlug: "mercado-sol",
    section: "Laticínios",
    name: "Leite integral",
    description: "Garrafa de 1 litro",
    priceCents: 660,
    photo: photos.leite,
    alt: "Garrafa e copo de leite",
    available: true,
  },
];

export type OrderLine = { itemId: string; qty: number; note?: string; unitCents?: number };

// EXEMPLO: one courier per store, chosen when the order leaves the store.
export const sampleCouriers: Record<string, Courier[]> = {
  "brasa-do-bairro": [{ name: "Rafael", phone: "(35) 99812-3401" }],
  "cantina-da-nona": [{ name: "Júlia", phone: "(35) 99734-2210" }],
  "mercado-sol": [{ name: "Carlos", phone: "(35) 99655-7788" }],
};

// EXEMPLO: the conta de loja of the example stores (Etapa 16, seção 14.8).
export const storeAccount: Profile = {
  name: "Paulo",
  phone: "(35) 98888-0000",
  email: STORE_ACCOUNT_EMAIL,
};

// EXEMPLO: the example account the app starts in (also used by "Entrar com Google").
export const customer: Profile = {
  name: "Marina",
  phone: "(35) 90000-0000",
  email: "marina@exemplo.com",
};

// EXEMPLO: the orders the app starts with. 1042 is on its way; the others were delivered.
export const sampleOrders: Order[] = [
  {
    number: "1042",
    storeSlug: "brasa-do-bairro",
    date: "Hoje",
    status: "saiu",
    times: { aguardando: "19:09", aceito: "19:10", preparando: "19:14", saiu: "19:33" },
    arrival: "19:42",
    lines: [
      { itemId: "brasa-classico", qty: 2, unitCents: 2890 },
      { itemId: "batata-rustica", qty: 1, unitCents: 1600 },
      { itemId: "guarana-lata", qty: 2, unitCents: 650 },
    ],
    itemCount: 5,
    itemsCents: 8680,
    deliveryCents: 490,
    totalCents: 9170,
    address: "Rua das Flores, 120",
    payment: { method: "pix", cashCents: null },
    deliveryCode: "4821",
    courier: { name: "Rafael", phone: "(35) 99812-3401" },
    refusalReason: null,
    rating: null,
    problem: null,
    customer: { name: customer.name, phone: customer.phone },
  },
  {
    number: "1031",
    storeSlug: "brasa-do-bairro",
    date: "12 de dezembro",
    status: "entregue",
    times: {},
    arrival: null,
    lines: [
      { itemId: "brasa-classico", qty: 1, unitCents: 2890 },
      { itemId: "batata-rustica", qty: 1, unitCents: 1600 },
    ],
    itemCount: 2,
    itemsCents: 4490,
    deliveryCents: 490,
    totalCents: 4980,
    address: "Rua das Flores, 120",
    payment: { method: "pix", cashCents: null },
    deliveryCode: "3307",
    courier: { name: "Rafael", phone: "(35) 99812-3401" },
    refusalReason: null,
    rating: null,
    problem: null,
    customer: { name: customer.name, phone: customer.phone },
    cardTitle: "Clássico e batata",
    cardPhoto: photos.hamburguerBatata,
  },
  {
    number: "1024",
    storeSlug: "cantina-da-nona",
    date: "8 de dezembro",
    status: "entregue",
    times: {},
    arrival: null,
    lines: [{ itemId: "lasanha-da-casa", qty: 1, unitCents: 3900 }],
    itemCount: 1,
    itemsCents: 3900,
    deliveryCents: 0,
    totalCents: 3900,
    address: "Avenida Brasil, 900, sala 12",
    payment: { method: "cartao", cashCents: null },
    deliveryCode: "5512",
    courier: { name: "Júlia", phone: "(35) 99734-2210" },
    refusalReason: null,
    rating: null,
    problem: null,
    customer: { name: customer.name, phone: customer.phone },
  },
  {
    number: "1017",
    storeSlug: "mercado-sol",
    date: "2 de dezembro",
    status: "entregue",
    times: {},
    arrival: null,
    lines: [
      { itemId: "pao-caseiro", qty: 2, unitCents: 1490 },
      { itemId: "queijo-minas", qty: 1, unitCents: 2990 },
      { itemId: "leite-integral", qty: 3, unitCents: 660 },
    ],
    itemCount: 6,
    itemsCents: 7950,
    deliveryCents: 390,
    totalCents: 8340,
    address: "Rua das Flores, 120",
    payment: { method: "dinheiro", cashCents: 10000 },
    deliveryCode: "9046",
    courier: { name: "Carlos", phone: "(35) 99655-7788" },
    refusalReason: null,
    rating: null,
    problem: null,
    customer: { name: customer.name, phone: customer.phone },
    summary: "6 itens de mercado",
  },
];

export type Address = {
  id: string;
  label: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  reference: string;
};

// EXEMPLO: the addresses the customer starts with.
export const sampleAddresses: Address[] = [
  {
    id: "casa",
    label: "Casa",
    street: "Rua das Flores",
    number: "120",
    complement: "",
    district: "Centro",
    city: "Pouso Alegre",
    reference: "perto da praça",
  },
  {
    id: "trabalho",
    label: "Trabalho",
    street: "Avenida Brasil",
    number: "900",
    complement: "sala 12",
    district: "Jardim Novo",
    city: "Pouso Alegre",
    reference: "",
  },
];

export type Notice = {
  id: string;
  group: "Hoje" | "Antes";
  title: string;
  text: string;
  when: string;
  icon: "z" | "star";
  opens: "pedido" | "avaliar" | "resumo" | "conversa";
  orderNumber: string;
  unread: boolean;
};

// EXEMPLO: the notices behind the bell.
export const sampleNotices: Notice[] = [
  {
    id: "saiu",
    group: "Hoje",
    title: "Rafael saiu com o seu pedido",
    text: "Chega às 19:42. O código de entrega está no pedido.",
    when: "19:33",
    icon: "z",
    opens: "pedido",
    orderNumber: "1042",
    unread: true,
  },
  {
    id: "preparando",
    group: "Hoje",
    title: "A Brasa do Bairro está preparando",
    text: "Pedido 1042",
    when: "19:14",
    icon: "z",
    opens: "pedido",
    orderNumber: "1042",
    unread: false,
  },
  {
    id: "aceito",
    group: "Hoje",
    title: "Pedido aceito",
    text: "A loja aceitou o pedido 1042",
    when: "19:10",
    icon: "z",
    opens: "pedido",
    orderNumber: "1042",
    unread: false,
  },
  {
    id: "avaliar",
    group: "Antes",
    title: "Como foi a Brasa do Bairro?",
    text: "Dê uma nota para o pedido de 12 de dezembro",
    when: "12 dez",
    icon: "star",
    opens: "avaliar",
    orderNumber: "1031",
    unread: false,
  },
  {
    id: "entregue",
    group: "Antes",
    title: "Pedido entregue",
    text: "Cantina da Nona, R$ 39,00",
    when: "8 dez",
    icon: "z",
    opens: "resumo",
    orderNumber: "1024",
    unread: false,
  },
];

// EXEMPLO: what the search screen shows before anything is typed.
export const sampleSearches = ["Hambúrguer", "Lasanha", "Pão caseiro"];
