// EXEMPLO: every store, menu item and order in this file is sample data.
// It stands in for the real data until the app has a database.
import { addDays, addMinutes, dateLabel, dayKey, dayOfNextMonth, shortDate } from "./dates";
import { dayIndex, type WeekHours } from "./hours";
import type { CommissionRecords, ManualEntry, OwnerSettings } from "./finance";
import type { CourierAccount, Couriers } from "./courier";
import type { Courier, Order, Place } from "./orders";
import type { PrinterSettings, Ticket } from "./print";
import type { OptionGroup, Picks } from "./options";
import type { StoreBilling } from "./billing";
import type { StoreWhatsapp } from "./whatsapp";
import type { WeightStep } from "./weight";
import type { CardKind } from "./cart";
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
  /** "Londrina - PR" since Etapa 111; before it, written by hand ("Pouso Alegre"). */
  city: string;
  /** Etapa 111: the IBGE number of the city picked in the list (`src/lib/cidades.ts`). */
  cityCode?: number;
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
  /**
   * A closed store shows "Fechada" and takes no orders. Etapa 36: what the store chose on
   * the Aberta / Fechada switch; with hours saved, the hours decide outside openUntil.
   */
  open: boolean;
  /** Etapa 36: the switch holds until this moment (the next change of the hours). */
  openUntil?: string;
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
  /** Formas de pagamento (Etapa 22): Pix is always accepted; Cartão and Dinheiro on or off. */
  payments: StorePayments;
  /** "Som de pedido novo" in Configurações da loja (Etapa 22). */
  newOrderSound: boolean;
  /** Impressora (Etapa 24, tela 55); null while the store has not saved it ("Não configurada"). */
  printer: PrinterSettings | null;
  /**
   * Valor por entrega (Etapa 29, tela 39): what a store with free delivery pays the courier
   * for each delivery; 0 while the store has not told it.
   */
  courierCents: number;
  /**
   * Taxa por bairro (Etapa 41): bairros with their own delivery fee; the others pay
   * `deliveryCents`.
   */
  districtFees?: DistrictFee[];
  /**
   * Cobrança da loja (Etapa 42, `src/lib/billing.ts`): the day it was approved, the teste
   * grátis and the regra própria. Without it the store follows the regra geral.
   */
  billing?: StoreBilling;
  /** WhatsApp automático (Etapa 43, tela 68); without it, the standard choices. */
  whatsapp?: StoreWhatsapp;
  /**
   * Polimento 18: the gallery, up to 6 photos the store chose in the Perfil da loja, shown in
   * Sobre a loja. Without it (or empty), Sobre a loja has no "Fotos da loja".
   */
  gallery?: string[];
  /**
   * Polimento 67: the store lets the customer pick the order up at the store (Aceito
   * retirada, in Dados da loja). Off unless the store turns it on.
   */
  pickup?: boolean;
  /**
   * Etapa 114 (docs/plano-so-pelo-link.md): the dono let the store be "Loja só pelo link"
   * (Painel da Zupt). Off unless the dono turns it on.
   */
  linkOnlyAllowed?: boolean;
  /**
   * Etapa 114: the store turned "Loja só pelo link" on (Configurações da loja). With the dono's
   * permission too, it leaves the Início, the categories and the Buscar; its link still opens.
   */
  linkOnly?: boolean;
};

export type DistrictFee = { district: string; cents: number };

/**
 * Formas de pagamento da loja (tela 54). `cartoes` (ideia 6): what the maquininha takes; without
 * it, as before, débito and crédito.
 */
export type StorePayments = {
  cartao: boolean;
  dinheiro: boolean;
  cartoes?: CardKind[];
};

/** Example stores and new stores accept the three ways (seção 14.8). */
export const allPayments: StorePayments = { cartao: true, dinheiro: true };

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
  /** Opções do item (Etapa 40): tamanho, sabores, adicionais. */
  options?: OptionGroup[];
  /**
   * Vender por peso (Etapa 46): the step the customer picks the weight in. With it, priceCents
   * (and the options' prices) are per kg; without it, the item is sold by unit.
   */
  weightStep?: WeightStep;
  /**
   * Polimento 75: os ingredientes para a via da cozinha. Only the conta de loja (and the Zupt)
   * reads them, from public.item_kitchen; the customer never sees them.
   */
  kitchen?: string;
  /**
   * Ideia 4 do cardápio (pedido do dono, 28/12/2026): the selo the store chose ("Mais pedido",
   * "Especial"), shown above the name. Up to 20 letters.
   */
  badge?: string;
};

const from = (open: string, close: string) => ({ open: true, from: open, to: close });

// EXEMPLO: the e-mail of the example conta de loja, owner of every example store.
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
    // Every day (Etapa 44): Marina's orders of today and of 7 days ago are from the Brasa.
    hours: Array.from({ length: 7 }, () => from("18:00", "23:30")),
    status: "aprovada",
    statusReason: "",
    ownerEmail: STORE_ACCOUNT_EMAIL,
    payments: allPayments,
    newOrderSound: true,
    printer: null,
    courierCents: 0,
    // EXEMPLO: taxa por bairro (Etapa 41); os outros bairros pagam a taxa de entrega.
    districtFees: [
      { district: "Santa Dorotéia", cents: 690 },
      { district: "São Geraldo", cents: 790 },
    ],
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
    payments: allPayments,
    newOrderSound: true,
    printer: null,
    // EXEMPLO: a Cantina da Nona has free delivery and pays R$ 5,00 per delivery (seção 15.8).
    courierCents: 500,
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
    payments: allPayments,
    newOrderSound: true,
    printer: null,
    courierCents: 0,
  },
  // EXEMPLO (Etapa C1 do plano das telas do cliente, 27/12/2026): a farmácia and a pet shop, so
  // the Farmácia and Pet categories can be tested. Only in the banco de teste, like every
  // example. New stores with no photos (the Z drawing shows) and no example orders.
  {
    slug: "farmacia-saude",
    name: "Farmácia Saúde",
    kind: "Farmácia",
    category: "farmacia",
    rating: "Nova",
    reviews: 0,
    minutes: 30,
    deliveryCents: 490,
    minOrderCents: 0,
    photo: "",
    cover: "",
    alt: "Farmácia Saúde",
    sections: ["Higiene", "Cuidados", "Bem-estar"],
    open: true,
    about: "Farmácia do bairro com higiene, cuidados e bem-estar.",
    address: {
      street: "Rua das Hortênsias",
      number: "52",
      complement: "",
      district: "Centro",
      city: "Pouso Alegre",
    },
    phone: "(35) 99504-2121",
    hours: Array.from({ length: 7 }, () => from("07:00", "22:00")),
    status: "aprovada",
    statusReason: "",
    ownerEmail: STORE_ACCOUNT_EMAIL,
    payments: allPayments,
    newOrderSound: true,
    printer: null,
    courierCents: 0,
  },
  {
    slug: "pet-amigo",
    name: "Pet Amigo",
    kind: "Pet shop",
    category: "pet",
    rating: "Nova",
    reviews: 0,
    minutes: 35,
    deliveryCents: 590,
    minOrderCents: 2000,
    photo: "",
    cover: "",
    alt: "Pet Amigo",
    sections: ["Cachorro", "Gato", "Brinquedos"],
    open: true,
    about: "Pet shop com ração, petiscos e brinquedos para cachorro e gato.",
    address: {
      street: "Rua dos Girassóis",
      number: "140",
      complement: "",
      district: "Jardim Novo",
      city: "Pouso Alegre",
    },
    phone: "(35) 99405-6767",
    hours: [...Array.from({ length: 6 }, () => from("08:00", "19:00")), from("09:00", "13:00")],
    status: "aprovada",
    statusReason: "",
    ownerEmail: STORE_ACCOUNT_EMAIL,
    payments: allPayments,
    newOrderSound: true,
    printer: null,
    courierCents: 0,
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
    // EXEMPLO: adicionais pagos (Etapa 40).
    options: [
      {
        id: "adicionais",
        name: "Adicionais",
        kind: "varios",
        max: 3,
        choices: [
          { id: "bacon", name: "Bacon", priceCents: 400 },
          { id: "cheddar", name: "Cheddar", priceCents: 300 },
          { id: "ovo", name: "Ovo", priceCents: 250 },
        ],
      },
    ],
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
    // EXEMPLO: uma escolha obrigatória, sem custo (Etapa 40).
    options: [
      {
        id: "ponto",
        name: "Ponto da carne",
        kind: "um",
        max: 1,
        choices: [
          { id: "mal", name: "Mal passada", priceCents: 0 },
          { id: "ponto", name: "Ao ponto", priceCents: 0 },
          { id: "bem", name: "Bem passada", priceCents: 0 },
        ],
      },
    ],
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
    // EXEMPLO: tamanho com preço diferente (Etapa 40).
    options: [
      {
        id: "tamanho",
        name: "Tamanho",
        kind: "um",
        max: 1,
        choices: [
          { id: "individual", name: "Individual", priceCents: 0 },
          { id: "dois", name: "Para dois", priceCents: 2500 },
        ],
      },
    ],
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
    // Etapa 46: sold by weight, 100 g at a time.
    id: "mucarela-fatiada",
    storeSlug: "mercado-sol",
    section: "Laticínios",
    name: "Muçarela fatiada",
    description: "Fatiada na hora. Você escolhe o peso",
    priceCents: 4990,
    photo: photos.queijoMinas,
    alt: "Queijo numa tábua",
    available: true,
    weightStep: 100,
  },
  {
    // Etapa 46: sold by weight, 500 g at a time.
    id: "banana-prata",
    storeSlug: "mercado-sol",
    section: "Hortifruti",
    name: "Banana prata",
    description: "Madura, do produtor da região. Você escolhe o peso",
    priceCents: 790,
    photo: photos.cesta,
    alt: "Cesta com frutas e verduras",
    available: true,
    weightStep: 500,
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
  {
    // EXEMPLO (Etapa C1): only products sold without a prescription.
    id: "escova-de-dentes",
    storeSlug: "farmacia-saude",
    section: "Higiene",
    name: "Escova de dentes macia",
    description: "Cerdas macias, 1 unidade",
    priceCents: 890,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "alcool-em-gel",
    storeSlug: "farmacia-saude",
    section: "Higiene",
    name: "Álcool em gel 70%",
    description: "Frasco de 500 ml",
    priceCents: 1290,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "protetor-solar",
    storeSlug: "farmacia-saude",
    section: "Cuidados",
    name: "Protetor solar FPS 50",
    description: "Frasco de 200 ml",
    priceCents: 4990,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "curativos",
    storeSlug: "farmacia-saude",
    section: "Cuidados",
    name: "Curativos",
    description: "Caixa com 10 unidades",
    priceCents: 790,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "termometro-digital",
    storeSlug: "farmacia-saude",
    section: "Bem-estar",
    name: "Termômetro digital",
    description: "Com aviso sonoro",
    priceCents: 2490,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "bolsa-termica",
    storeSlug: "farmacia-saude",
    section: "Bem-estar",
    name: "Bolsa térmica",
    description: "Para água quente ou gelo",
    priceCents: 3490,
    photo: "",
    alt: "",
    available: true,
  },
  {
    // EXEMPLO (Etapa C1): sold by weight, 500 g at a time.
    id: "racao-para-cachorro",
    storeSlug: "pet-amigo",
    section: "Cachorro",
    name: "Ração para cachorro adulto",
    description: "A granel, para porte médio. Você escolhe o peso",
    priceCents: 1890,
    photo: "",
    alt: "",
    available: true,
    weightStep: 500,
  },
  {
    id: "petisco-de-frango",
    storeSlug: "pet-amigo",
    section: "Cachorro",
    name: "Petisco de frango",
    description: "Pacote de 65 g",
    priceCents: 990,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "racao-para-gato",
    storeSlug: "pet-amigo",
    section: "Gato",
    name: "Ração para gato adulto",
    description: "Pacote de 1 kg",
    priceCents: 3290,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "areia-higienica",
    storeSlug: "pet-amigo",
    section: "Gato",
    name: "Areia higiênica",
    description: "Pacote de 4 kg",
    priceCents: 2190,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "bolinha-de-borracha",
    storeSlug: "pet-amigo",
    section: "Brinquedos",
    name: "Bolinha de borracha",
    description: "Para cachorro de porte médio",
    priceCents: 1290,
    photo: "",
    alt: "",
    available: true,
  },
  {
    id: "arranhador",
    storeSlug: "pet-amigo",
    section: "Brinquedos",
    name: "Arranhador para gato",
    description: "Com bolinha pendurada",
    priceCents: 5990,
    photo: "",
    alt: "",
    available: true,
  },
];

export type OrderLine = {
  itemId: string;
  qty: number;
  note?: string;
  /** The price of one unit when ordered, options included. */
  unitCents?: number;
  /** Etapa 40: the options as the customer saw them, and what was picked (for Repetir). */
  options?: string;
  picks?: Picks;
  /**
   * Etapa 46, an item sold by weight: the weight ordered (qty is the number of steps and
   * unitCents the price of one step) and the price per kg of that day.
   */
  grams?: number;
  kgCents?: number;
};

// EXEMPLO: the couriers of each store, chosen when the order leaves the store. Rafael is
// also in the Cantina da Nona and in the Mercado Sol (Etapa 26, seção 15.8).
export const sampleCourier: Courier = { name: "Rafael", phone: "(35) 99812-3401" };

export const sampleCouriers: Record<string, Courier[]> = {
  "brasa-do-bairro": [sampleCourier],
  "cantina-da-nona": [{ name: "Júlia", phone: "(35) 99734-2210" }, sampleCourier],
  "mercado-sol": [{ name: "Carlos", phone: "(35) 99655-7788" }, sampleCourier],
  // Etapa C1: one courier each, without a conta de entregador (Rafael gets no new invite).
  "farmacia-saude": [{ name: "Bruno", phone: "(35) 99566-1122" }],
  "pet-amigo": [{ name: "Diego", phone: "(35) 99477-3344" }],
};

// EXEMPLO: the example avaliações of the couriers (Etapa 30, seção 15.8): Rafael starts with
// 4,9 in 48. They count in the courier's rating, with no buttons.
export const sampleCourierRatings: { phone: string; rating: number; reviews: number }[] = [
  { phone: sampleCourier.phone, rating: 4.9, reviews: 48 },
];

// EXEMPLO: the conta de entregador (Etapa 26, seção 15.8). Rafael starts linked to the Brasa
// do Bairro and the Cantina da Nona, with an invite from the Mercado Sol, and Disponível.
export const COURIER_ACCOUNT_EMAIL = "entregador@exemplo.com";

export const sampleCourierStores = ["brasa-do-bairro", "cantina-da-nona", "mercado-sol"];

// EXEMPLO (Etapa 80, plano do perfil do entregador): how Rafael delivers and his chave Pix, with
// no photo (he puts it in the app). "Recarregar dados de teste" puts them back.
export const sampleCourierDetails = {
  email: COURIER_ACCOUNT_EMAIL,
  vehicle: "moto",
  vehicleModel: "Honda CG preta",
  plate: "ABC1D23",
  pixKey: COURIER_ACCOUNT_EMAIL,
} as const;

export const sampleCourierAccount: CourierAccount = {
  ...sampleCourier,
  email: COURIER_ACCOUNT_EMAIL,
  available: true,
  screenOn: false,
};

export const sampleCourierState: Couriers = {
  accounts: [sampleCourierAccount],
  // The courier app starts outside the account (seção 15.8).
  session: null,
  links: [
    { slug: "brasa-do-bairro", phone: sampleCourier.phone, state: "vinculado" },
    { slug: "cantina-da-nona", phone: sampleCourier.phone, state: "vinculado" },
  ],
  requests: [],
  // The example payments are made from the example orders and today (courier.ts).
  payments: [],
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

// EXEMPLO: the customer's orders (fonte da verdade, seção 14.8): 1042 is on its way today; the
// others were delivered 7, 11 and 17 days before the day the example data is made.
function marinaOrders(today: Date): Order[] {
  return [
    {
      number: "1042",
      storeSlug: "brasa-do-bairro",
      date: "Hoje",
      day: dayKey(today),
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
      place: {
        street: "Rua das Flores",
        number: "120",
        complement: "",
        district: "Centro",
        city: "Pouso Alegre",
        reference: "perto da praça",
      },
      payment: { method: "pix", cashCents: null },
      deliveryCode: "4821",
      courier: { name: "Rafael", phone: "(35) 99812-3401" },
      courierCents: 490,
      refusalReason: null,
      rating: null,
      problem: null,
      customer: { name: customer.name, phone: customer.phone },
    },
    {
      number: "1031",
      storeSlug: "brasa-do-bairro",
      date: dateLabel(addDays(today, -7)),
      day: dayKey(addDays(today, -7)),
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
      place: {
        street: "Rua das Flores",
        number: "120",
        complement: "",
        district: "Centro",
        city: "Pouso Alegre",
        reference: "perto da praça",
      },
      payment: { method: "pix", cashCents: null },
      deliveryCode: "3307",
      courier: { name: "Rafael", phone: "(35) 99812-3401" },
      courierCents: 490,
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
      date: dateLabel(addDays(today, -11)),
      day: dayKey(addDays(today, -11)),
      status: "entregue",
      times: {},
      arrival: null,
      lines: [{ itemId: "lasanha-da-casa", qty: 1, unitCents: 3900 }],
      itemCount: 1,
      itemsCents: 3900,
      deliveryCents: 0,
      totalCents: 3900,
      address: "Avenida Brasil, 900, sala 12",
      place: {
        street: "Avenida Brasil",
        number: "900",
        complement: "sala 12",
        district: "Jardim Novo",
        city: "Pouso Alegre",
        reference: "",
      },
      payment: { method: "cartao", cashCents: null },
      deliveryCode: "5512",
      courier: { name: "Júlia", phone: "(35) 99734-2210" },
      courierCents: 500,
      refusalReason: null,
      rating: null,
      problem: null,
      customer: { name: customer.name, phone: customer.phone },
    },
    {
      number: "1017",
      storeSlug: "mercado-sol",
      date: dateLabel(addDays(today, -17)),
      day: dayKey(addDays(today, -17)),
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
      place: {
        street: "Rua das Flores",
        number: "120",
        complement: "",
        district: "Centro",
        city: "Pouso Alegre",
        reference: "perto da praça",
      },
      payment: { method: "dinheiro", cashCents: 10000 },
      deliveryCode: "9046",
      courier: { name: "Carlos", phone: "(35) 99655-7788" },
      courierCents: 390,
      refusalReason: null,
      rating: null,
      problem: null,
      customer: { name: customer.name, phone: customer.phone },
      summary: "6 itens de mercado",
    },
  ];
}

// ---- Etapa 17: pedidos de exemplo da operação (seção 14.8) ----

// EXEMPLO: the 12 other customers of the example orders, in Pouso Alegre, each with a bairro
// (Etapa 28).
const otherCustomers = [
  {
    name: "João Pereira",
    phone: "(35) 99101-1201",
    address: "Rua das Acácias, 45",
    district: "Santa Dorotéia",
  },
  {
    name: "Beatriz Lima",
    phone: "(35) 99102-1302",
    address: "Rua Bom Jesus, 210",
    district: "São Geraldo",
  },
  {
    name: "Rafaela Costa",
    phone: "(35) 99103-1403",
    address: "Avenida Vicente Simões, 1180",
    district: "Jardim Aeroporto",
  },
  {
    name: "Pedro Alves",
    phone: "(35) 99104-1504",
    address: "Rua Coronel Otávio Meyer, 77",
    district: "Faisqueira",
  },
  {
    name: "Camila Rocha",
    phone: "(35) 99105-1605",
    address: "Rua dos Jacarandás, 390",
    district: "Medicina",
  },
  {
    name: "Lucas Martins",
    phone: "(35) 99106-1706",
    address: "Rua Comendador José Garcia, 512",
    district: "São João",
  },
  {
    name: "Juliana Ferreira",
    phone: "(35) 99107-1807",
    address: "Rua das Hortênsias, 18",
    district: "Primavera",
  },
  {
    name: "Gabriel Santos",
    phone: "(35) 99108-1908",
    address: "Avenida Perimetral, 2045",
    district: "Fátima",
  },
  {
    name: "Larissa Oliveira",
    phone: "(35) 99109-2009",
    address: "Rua Afonso Pena, 260",
    district: "Centro",
  },
  {
    name: "Thiago Ribeiro",
    phone: "(35) 99110-2110",
    address: "Rua São José, 133",
    district: "Jatobá",
  },
  {
    name: "Fernanda Gomes",
    phone: "(35) 99111-2211",
    address: "Rua dos Ipês Amarelos, 54",
    district: "Árvore Grande",
  },
  {
    name: "Rodrigo Carvalho",
    phone: "(35) 99112-2312",
    address: "Rua Doutor Lisboa, 401",
    district: "Foch",
  },
];

/** "Rua das Acácias, 45" in Pouso Alegre, as a full address (Etapa 28). */
function placeOfLine(line: string, district: string): Place {
  const at = line.lastIndexOf(", ");
  return {
    street: at < 0 ? line : line.slice(0, at),
    number: at < 0 ? "" : line.slice(at + 2),
    complement: "",
    district,
    city: "Pouso Alegre",
    reference: "",
  };
}

/** A fixed rule for "random" choices: the same numbers every time, so the examples never change. */
function fixedRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const minutesOf = (time: string) => {
  const [hours = 0, mins = 0] = time.split(":").map(Number);
  return hours * 60 + mins;
};

type Planned = {
  offset: number;
  storeSlug: string;
  time: string;
  status: "entregue" | "recusado" | "cancelado" | "preparando" | "aguardando";
};

/** The other customers' orders of one day (offset days from today), at stores open that day. */
/**
 * The stores of the other customers' example orders: the first three. The farmácia and the pet
 * shop of Etapa C1 have none, so the example orders (and every number made from them) stay the
 * same.
 */
const ORDER_STORES = ["brasa-do-bairro", "cantina-da-nona", "mercado-sol"];
const orderStores = stores.filter((store) => ORDER_STORES.includes(store.slug));

function planDay(offset: number, count: number, today: Date, random: () => number): Planned[] {
  const week = dayIndex(addDays(today, offset));
  const open = orderStores.filter((store) => store.hours?.[week]?.open);
  return Array.from({ length: count }, () => {
    const store = open[Math.floor(random() * open.length)] ?? orderStores[1]!;
    const hours = store.hours![week]!;
    // From 15 minutes after opening to 45 minutes before closing.
    const start = minutesOf(hours.from) + 15;
    const end = minutesOf(hours.to) - 45;
    const minute = start + Math.floor(random() * Math.max(1, end - start));
    const roll = random();
    return {
      offset,
      storeSlug: store.slug,
      time: addMinutes("00:00", minute),
      status: roll < 0.07 ? "recusado" : roll < 0.13 ? "cancelado" : "entregue",
    };
  });
}

/**
 * Which days get the other customers' orders: 1 or 2 a day for 90 days; between the customer's
 * own orders (17, 11 and 7 days ago) only the numbers left over; today, the four of the plan.
 */
function planOrders(today: Date, random: () => number): Planned[] {
  const planned: Planned[] = [];
  for (let offset = -90; offset <= -18; offset++) {
    planned.push(...planDay(offset, 1 + Math.floor(random() * 2), today, random));
  }
  // Numbers 1018 to 1023, 1025 to 1030 and 1032 to 1037: six between each two of hers.
  const between: [number[], number][] = [
    [[-16, -15, -14, -13, -12], 6],
    [[-10, -9, -8], 6],
    [[-6, -5, -4, -3, -2, -1], 6],
  ];
  for (const [days, total] of between) {
    const counts = days.map(() => Math.floor(total / days.length));
    for (let left = total - counts.reduce((a, b) => a + b, 0); left > 0; left--) {
      const free = counts.map((count, index) => (count < 2 ? index : -1)).filter((i) => i >= 0);
      const pick = free[Math.floor(random() * free.length)] ?? 0;
      counts[pick] = (counts[pick] ?? 0) + 1;
    }
    days.forEach((offset, index) =>
      planned.push(...planDay(offset, counts[index] ?? 1, today, random)),
    );
  }
  // Today, before 1042: two delivered at the end of the morning, then two at the Cantina.
  planned.push(
    { offset: 0, storeSlug: "mercado-sol", time: "11:20", status: "entregue" },
    { offset: 0, storeSlug: "cantina-da-nona", time: "11:45", status: "entregue" },
    { offset: 0, storeSlug: "cantina-da-nona", time: "18:50", status: "preparando" },
    { offset: 0, storeSlug: "cantina-da-nona", time: "19:04", status: "aguardando" },
  );
  return planned.sort((a, b) => a.offset - b.offset || a.time.localeCompare(b.time));
}

function plannedOrder(plan: Planned, number: string, today: Date, random: () => number): Order {
  const store = stores.find((one) => one.slug === plan.storeSlug)!;
  const who = otherCustomers[Math.floor(random() * otherCustomers.length)]!;
  // Items sold by weight (Etapa 46) stay out, so the example numbers stay the same.
  const menu = menuItems.filter(
    (item) => item.storeSlug === store.slug && item.available && !item.weightStep,
  );
  // One to three different items, usually one of each, up to the store's minimum order.
  const left = [...menu];
  const lines: OrderLine[] = [];
  let itemsCents = 0;
  const kinds = 1 + Math.floor(random() * 3);
  while (left.length > 0 && (lines.length < kinds || itemsCents < store.minOrderCents)) {
    const item = left.splice(Math.floor(random() * left.length), 1)[0]!;
    const qty = random() < 0.25 ? 2 : 1;
    lines.push({ itemId: item.id, qty, unitCents: item.priceCents });
    itemsCents += item.priceCents * qty;
  }
  const totalCents = itemsCents + store.deliveryCents;
  const roll = random();
  const method = roll < 0.45 ? "pix" : roll < 0.8 ? "cartao" : "dinheiro";
  const cashCents = method === "dinheiro" ? Math.ceil(totalCents / 5000) * 5000 : null;
  const t = plan.time;
  const m = store.minutes;
  const delivered = plan.status === "entregue";
  const times: Order["times"] =
    plan.status === "entregue"
      ? {
          aguardando: t,
          aceito: addMinutes(t, 2),
          preparando: addMinutes(t, 4),
          saiu: addMinutes(t, Math.max(10, m - 12)),
          chegou: addMinutes(t, m - 2),
          entregue: addMinutes(t, m),
        }
      : plan.status === "preparando"
        ? { aguardando: t, aceito: addMinutes(t, 2), preparando: addMinutes(t, 7) }
        : plan.status === "recusado"
          ? { aguardando: t, recusado: addMinutes(t, 3) }
          : plan.status === "cancelado"
            ? { aguardando: t, cancelado: addMinutes(t, 2) }
            : { aguardando: t };
  const accepted = plan.status === "entregue" || plan.status === "preparando";
  const day = addDays(today, plan.offset);
  const order: Order = {
    number,
    storeSlug: store.slug,
    date: plan.offset === 0 ? "Hoje" : dateLabel(day),
    day: dayKey(day),
    status: plan.status,
    times,
    arrival: accepted ? addMinutes(t, 2 + m) : null,
    lines,
    itemCount: lines.reduce((sum, line) => sum + line.qty, 0),
    itemsCents,
    deliveryCents: store.deliveryCents,
    totalCents,
    address: who.address,
    place: placeOfLine(who.address, who.district),
    payment: { method, cashCents },
    deliveryCode: Math.floor(random() * 10000)
      .toString()
      .padStart(4, "0"),
    courier: delivered ? (sampleCouriers[store.slug]?.[0] ?? null) : null,
    ...(delivered
      ? { courierCents: store.deliveryCents > 0 ? store.deliveryCents : store.courierCents }
      : {}),
    refusalReason:
      plan.status === "recusado"
        ? random() < 0.5
          ? "Loja cheia agora"
          : "Sem um dos itens"
        : null,
    rating: null,
    problem: null,
    customer: { name: who.name, phone: who.phone },
    otherCustomer: true,
  };
  // Some delivered orders were split with friends (other example customers) who paid their
  // part to the customer by Pix; the store still got the whole order (versão 6).
  if (delivered && lines.length >= 2 && random() < 0.15) {
    const friend = otherCustomers.filter((one) => one !== who)[Math.floor(random() * 11)]!;
    const friendItems = (lines[1]?.unitCents ?? 0) * (lines[1]?.qty ?? 0);
    const share = Math.floor(store.deliveryCents / 2);
    const friendTotal = friendItems + share;
    order.split = {
      people: [
        { name: "Você", totalCents: totalCents - friendTotal, paid: false },
        { name: friend.name.split(" ")[0]!, totalCents: friendTotal, paid: true },
      ],
    };
  }
  return order;
}

/**
 * EXEMPLO: every order the app starts with, made from the day it starts (seção 14.8): the
 * customer's four and the other customers' orders of the last 90 days, numbered by day and
 * hour up to 1042. Always the same for the same day.
 */
export function sampleOrdersFor(today: Date): Order[] {
  const random = fixedRandom(1042);
  const hers = marinaOrders(today);
  const taken = new Set(hers.map((order) => order.number));
  const planned = planOrders(today, random);
  let number = 1042 - planned.length - hers.length;
  const others = planned.map((plan) => {
    do number++;
    while (taken.has(String(number)));
    return plannedOrder(plan, String(number), today, random);
  });
  return [...hers, ...others].sort((a, b) => Number(b.number) - Number(a.number));
}

/** One closing per store and month (Etapa 20): "mercado-sol:2026-11". */
export function closingKey(storeSlug: string, month: string) {
  return `${storeSlug}:${month}`;
}

/** EXEMPLO: the owner's settings (tela 52, seção 14.8). */
export const sampleOwnerSettings: OwnerSettings = {
  pixKey: "financeiro@zupt.exemplo",
  receiver: "Zupz (exemplo)",
  dueDay: 10,
  pixType: "email",
};

/**
 * EXEMPLO: what happened to the closings of the example orders (seção 14.8). The months before
 * last month were received by Pix on day 8 of the month after; last month's are not paid yet,
 * and Mercado Sol told on day 1 of this month that it paid.
 */
export function sampleCommissionsFor(orders: Order[], today: Date): CommissionRecords {
  const lastMonth = dayKey(new Date(today.getFullYear(), today.getMonth() - 1, 1)).slice(0, 7);
  const records: CommissionRecords = {};
  for (const order of orders) {
    if (order.status !== "entregue") continue;
    const month = order.day.slice(0, 7);
    const key = closingKey(order.storeSlug, month);
    if (records[key]) continue;
    if (month < lastMonth) {
      records[key] = {
        received: {
          way: "pix",
          day: dayOfNextMonth(month, 8),
          due: dayOfNextMonth(month, sampleOwnerSettings.dueDay),
        },
      };
    } else if (month === lastMonth && order.storeSlug === "mercado-sol") {
      records[key] = { informed: dayKey(new Date(today.getFullYear(), today.getMonth(), 1)) };
    }
  }
  return records;
}

/**
 * EXEMPLO: the owner's expenses (Lançamentos, seção 14.8), in each of the 3 months before the
 * one the examples start in.
 */
export function sampleEntriesFor(today: Date): ManualEntry[] {
  const expenses = [
    { name: "Anúncios nas redes sociais", cents: 15000, category: "Marketing", date: 3 },
    { name: "Hospedagem do app", cents: 8990, category: "Tecnologia", date: 5 },
    { name: "Contador", cents: 25000, category: "Outras despesas", date: 10 },
  ];
  return [1, 2, 3].flatMap((back) => {
    const month = dayKey(new Date(today.getFullYear(), today.getMonth() - back, 1)).slice(0, 7);
    return expenses.map((one, index) => ({
      id: `exemplo-${month}-${index + 1}`,
      kind: "saida" as const,
      description: one.name,
      cents: one.cents,
      day: `${month}-${String(one.date).padStart(2, "0")}`,
      category: one.category,
    }));
  });
}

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
  /** Etapa 112: "inicio", the notice that the Zupz arrived in the city (on the device only). */
  opens: "pedido" | "avaliar" | "resumo" | "conversa" | "inicio";
  orderNumber: string;
  unread: boolean;
};

// EXEMPLO: the notices behind the bell, with the days of the orders they are about.
export function sampleNoticesFor(today: Date): Notice[] {
  return [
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
      text: `Dê uma nota para o pedido de ${dateLabel(addDays(today, -7))}`,
      when: shortDate(addDays(today, -7)),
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
      when: shortDate(addDays(today, -11)),
      icon: "z",
      opens: "resumo",
      orderNumber: "1024",
      unread: false,
    },
  ];
}

// EXEMPLO: what the search screen shows before anything is typed.
export const sampleSearches = ["Hambúrguer", "Lasanha", "Pão caseiro"];

// EXEMPLO: the comanda of "Imprimir teste" (tela 55, Etapa 24): the store's name and today.
// Etapa C5: a store of Mercado, Farmácia or Pet (kitchen false) prints "SEPARAÇÃO", no ingredients.
/**
 * Acerto A4 (27/12/2026): the items of the test of a store of Mercado, Farmácia or Pet, with the
 * same prices and total as the comida's.
 */
const TEST_PRODUCTS: Record<string, string> = {
  mercado: "Água mineral 1,5 L",
  farmacia: "Álcool em gel 500 ml",
  pet: "Petisco de teste",
};

export function testTicket(
  storeName: string,
  now: Date,
  ingredients = false,
  kitchen = true,
  category?: string,
): Ticket {
  const second = kitchen ? undefined : TEST_PRODUCTS[category ?? ""];
  return {
    storeName,
    number: "TESTE",
    when: `${dayKey(now).split("-").reverse().join("/")} ${addMinutes("00:00", now.getHours() * 60 + now.getMinutes())}`,
    customer: { name: "Maria Teste", phone: "(35) 99999-0000" },
    // Polimento 73: how a returning customer shows on the comanda.
    history: "8º pedido. O último foi há 25 dias",
    // Polimento 76: accepted now, ready in the store's time.
    readyBy: addMinutes(addMinutes("00:00", now.getHours() * 60 + now.getMinutes()), 30),
    address: "Rua de Exemplo, 100 - Centro, Pouso Alegre",
    // Polimento 63: the full address, for the via da entrega.
    place: {
      street: "Rua de Exemplo",
      number: "100",
      complement: "",
      district: "Centro",
      city: "Pouso Alegre",
      reference: "Perto da praça",
    },
    items: second
      ? [
          { qty: 1, name: "Produto de teste", cents: 2890, note: "embalar separado" },
          { qty: 2, name: second, cents: 1200 },
        ]
      : [
          {
            qty: 1,
            name: "Lanche de teste",
            cents: 2890,
            note: "sem cebola",
            // Polimento 75: with "Ingredientes na via da cozinha" on.
            ...(ingredients && kitchen
              ? { ingredients: "pão, carne de 150 g, queijo, alface, tomate" }
              : {}),
          },
          { qty: 2, name: "Refrigerante lata", cents: 1200 },
        ],
    itemsCents: 4090,
    deliveryCents: 490,
    totalCents: 4580,
    payment: { method: "dinheiro", cashCents: 5000 },
    chargeCents: 4580,
    ...(kitchen ? {} : { separation: true as const }),
  };
}
