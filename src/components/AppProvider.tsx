import { clockMs, clockNow, serverOffset, setClockOffset } from "@/lib/clock";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { WifiOff } from "lucide-react";
import { useLocation, useMatch } from "@tanstack/react-router";

import { AboutSkeleton } from "@/components/AboutSkeleton";
import { ItemSkeleton } from "@/components/ItemSkeleton";
import { BagSkeleton } from "@/components/BagSkeleton";
import { OrderSkeleton } from "@/components/OrderSkeleton";
import { OrdersSkeleton } from "@/components/OrdersSkeleton";
import { StoreSkeleton } from "@/components/StoreSkeleton";
import { HomeSkeleton } from "@/components/HomeSkeleton";
import { SearchSkeleton } from "@/components/SearchSkeleton";
import { StoreModeSketch } from "@/components/StoreModeSketch";
import { ScreenSkeleton } from "@/components/ScreenSkeleton";
import { AreaSkeleton } from "@/components/AreaSkeleton";
import { sketchOf } from "@/lib/esboco";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { addressLine } from "@/lib/addresses";
import { placeCheck, placeProblemText } from "@/lib/order-check";
import { isConfirmed } from "@/lib/phone-code";
import {
  addFriend as addFriendRule,
  addToCart,
  fitEntries,
  cartLines,
  cartTotals,
  emptyCart,
  fitSplit,
  friendNameProblem,
  noSplit,
  removeFriend as removeFriendRule,
  replaceCart,
  setFriendPaid as setFriendPaidRule,
  setFriendUnits as setFriendUnitsRule,
  setQuantity,
  putBackLine,
  type RemovedLine,
  splitShares,
  type Cart,
  type CartEntry,
  type CartLine,
  type Payment,
  type PaymentMethod,
  type Split,
  PICKUP,
  picksUp,
  cleanPayment,
  isCardKind,
} from "@/lib/cart";
import { readGallery } from "@/lib/gallery";
import { isPreview } from "@/lib/preview";
import { lineItemId, readGroups } from "@/lib/options";
import { isWeightStep } from "@/lib/weight";
import {
  arrivalToSee,
  callAgain,
  canSayArrived,
  clockTime,
  moveOrder as moveOrderRule,
  withFullDay,
  newDeliveryCode,
  newOrder,
  nextOrderNumber,
  noticesFor,
  orderStatuses,
  type Called,
  type Courier,
  type Order,
  type OrderStatus,
  type Problem,
} from "@/lib/orders";
import {
  customer,
  sampleAddresses,
  sampleNoticesFor,
  sampleCommissionsFor,
  sampleEntriesFor,
  sampleOrdersFor,
  sampleOwnerSettings,
  sampleSearches,
  sampleCourier,
  sampleCourierState,
  sampleCourierStores,
  stores as sampleStores,
  storeAccount,
  type Address,
  type Notice,
  type Store,
  type StoreAddress,
  type StorePayments,
  type StoreStatus,
} from "@/lib/sample-data";
import { readPrinter, type PrinterSettings } from "@/lib/print";
import {
  acceptInvite as acceptInviteRule,
  approveRequest as approveRequestRule,
  cancelRequest as cancelRequestRule,
  catalogWithSampleCourier,
  courierAccountOf,
  deleteCourier,
  enterCourierAccount,
  COURIER_PHONE_TAKEN,
  NO_COURIER_ACCOUNT,
  leaveStore as leaveStoreRule,
  linksAfterStoreSave,
  arrive as arriveRule,
  deliver as deliverRule,
  pickUp as pickUpRule,
  accept as acceptRule,
  ACCEPTED_BY_OTHER,
  decline as declineRule,
  readCouriers,
  refuseInvite as refuseInviteRule,
  refuseRequest as refuseRequestRule,
  requestStore as requestStoreRule,
  saveCourier,
  setAvailable,
  setScreenOn,
  courierValueCents,
  hasSavedPayments,
  markPaid as markPaidRule,
  samplePaymentsFor,
  undoPayment as undoPaymentRule,
  type PayWay,
  signOutCourier,
  type CourierAccount,
  type Couriers,
  TAKEN_BY_OTHER,
  WRONG_CODE as WRONG_DELIVERY_CODE,
  TOO_MANY_CODES,
} from "@/lib/courier";
import {
  addEntryDb,
  loadMoneyDb,
  removeEntryDb,
  saveCommissionDb,
  saveSettingsDb,
} from "@/lib/money-db";
import {
  courierChanges,
  courierRows,
  couriersOfRows,
  loadCouriersDb,
  noCourierChanges,
  saveCouriersDb,
  type CourierChanges,
} from "@/lib/couriers-db";
import {
  answerNotice as answerNoticeRule,
  answerProblem as answerProblemRule,
  isOwnerEmail,
  moveStoreStatus as moveStoreStatusRule,
  newProblem as newProblemRule,
} from "@/lib/admin";
import {
  acceptedMethods,
  canOrderItem,
  createStore as createStoreRule,
  getItem,
  getStore,
  storeShows,
  removeItem as removeItemRule,
  sampleCatalog,
  saveItem as saveItemRule,
  saveStore as saveStoreRule,
  saveStoreHours as saveStoreHoursRule,
  saveStorePlace as saveStorePlaceRule,
  saveStoreProfile as saveStoreProfileRule,
  saveSections as saveSectionsRule,
  setCurrentCatalog,
  saveStorePayments as saveStorePaymentsRule,
  saveStorePrinter as saveStorePrinterRule,
  saveStoreWhatsapp as saveStoreWhatsappRule,
  setItemAvailable as setItemAvailableRule,
  setNewOrderSound as setNewOrderSoundRule,
  setStorePickup as setStorePickupRule,
  setStoreLinkAllowed as setStoreLinkAllowedRule,
  setStoreLinkOnly as setStoreLinkOnlyRule,
  setStoreOpen as setStoreOpenRule,
  visibleStores,
  withHours,
  type Catalog,
  type ItemForm,
  type PlaceForm,
  type ProfileForm,
  type SectionEdit,
  type StoreForm,
} from "@/lib/catalog";
import { feeDistrict } from "@/lib/cidades";
import { useClientCities, type ClientCities } from "@/components/useCities";
import { readWeek, type WeekHours } from "@/lib/hours";
import { NO_ROOM } from "@/lib/upload";
import { cleanProfile, phoneDigits, type Profile } from "@/lib/validation";
import {
  accountsAfterAreas,
  canDeleteAccount,
  emptyProfile,
  ordersAfterDelete,
  sameEmail,
  saveStoreAccount as saveStoreAccountRule,
  savedOwnerEmail,
} from "@/lib/account";
import {
  isMessageNotice,
  markSeen,
  messageNotice,
  sendMessage as sendMessageRule,
  unseenCount,
  type ChatMessage,
  type Chats,
  type ChatSeen,
  type ChatSide,
} from "@/lib/chat";
import { deviceStore, loadSaved, saveSaved, tabStore } from "@/lib/storage";
import { currentBanco, stateKeyOf } from "@/lib/bancos";
import { emptyCatalog, examplesOn, noCouriers, noOwnerSettings, noProfile } from "@/lib/exemplos";
import {
  NO_CONNECTION,
  SAVE_FAILED,
  deleteAccountDb,
  loadAccount,
  reloadTestDataDb,
  isTestBankDb,
  saveAddressesDb,
  saveCourierDb,
  saveProfileDb,
  saveWhatsappDb,
  signInArea,
  startGoogle,
  finishGoogle,
  CHECK_EMAIL,
  confirmedPhoneDb,
  finishCourierGoogle,
  completeCourierGoogle,
  signInCourier as signInCourierDb,
  signInOwner,
  signOutArea,
  signUpArea,
  type AccountData,
  type AuthResult,
} from "@/lib/auth";
import { removeAllMyCourierPhotos } from "@/lib/courier-profile-db";
import { forgetCourierPush, leaveCourierPush } from "@/lib/aviso-do-entregador";
import { leavePush } from "@/lib/push";
import type { RobotToken } from "@/lib/robots";
import { supabaseFor, type SupabaseArea } from "@/lib/supabase";
import {
  ORDER_CHANGED,
  addNoticesDb,
  callCouriersAgainDb,
  callsTheSameAgain,
  loadLiveDb,
  markNoticesReadDb,
  clearNoticesDb,
  placeOrderDb,
  saveChatSeenDb,
  saveOrderDb,
  pickupArrivedDb,
  pickupArrivalSeenDb,
  sendMessageDb,
  watchLiveDb,
  type SaveResult,
} from "@/lib/orders-db";
import { liveCheckMs } from "@/lib/live-pace";
import {
  catalogOfRows,
  changedRows,
  loadCatalogDb,
  loadCatalogVersion,
  catalogUnchanged,
  type CatalogStamp,
  noChanges,
  saveCatalogDb,
  readingCounts,
  storeSaveArea,
  catalogRows,
  saveFavoriteDb,
  type CatalogRows,
} from "@/lib/catalog-db";
import { loadRatingTotalsDb } from "@/lib/ratings-db";
import { withRatings, withRatingTotals, type RatingTotal } from "@/lib/sales";
import {
  rateOrder,
  removeRating as removeRatingRule,
  restoreRating as restoreRatingRule,
  type RatingDraft,
  type RatingKind,
} from "@/lib/ratings";
import {
  cleanSettings,
  checkSettings,
  closings as closingsRule,
  informClosing as informClosingRule,
  commissionWays,
  dueDays,
  entryCategories,
  ledgerEntries,
  newEntry,
  receiveClosing,
  undoReceipt,
  type Closing,
  type CommissionRecord,
  type CommissionRecords,
  type CommissionWay,
  type EntryForm,
  type LedgerEntry,
  type ManualEntry,
  type OwnerSettings,
} from "@/lib/finance";
import {
  defaultGeneral,
  readGeneral,
  readStoreBilling,
  saveGeneral,
  saveStoreBilling as saveStoreBillingRule,
  setCurrentGeneral,
  type GeneralBilling,
  type RuleForm,
  type StoreBillingForm,
  type TrialMonths,
} from "@/lib/billing";
import { readWhatsapp, type StoreWhatsapp } from "@/lib/whatsapp";
import { isPixKeyType } from "@/lib/pix";

export type { Rating } from "@/lib/orders";

/** What a save with a photo gives back: the error is "no room on the device" or null. */
export type PhotoSave = { ok: true; id: string } | { ok: false; error: string | null };

type AppValue = {
  ready: boolean;
  cart: Cart;
  lines: CartLine[];
  totals: ReturnType<typeof cartTotals>;
  add: (entries: CartEntry[], onDone?: () => void) => void;
  setQty: (itemId: string, qty: number) => void;
  /** Polimento 29: "Desfazer" puts a line taken out of the bag back, with its note. */
  putBack: (line: RemovedLine, note: string) => void;
  /** What the customer asked for each item, shown under it in the bag. */
  notes: Record<string, string>;
  setNote: (itemId: string, note: string) => void;
  /** Every order, the examples included. */
  orders: Order[];
  /** Sends the bag as a new order; returns its number, or null when it cannot go yet. */
  /** Etapa 51: the banco gives the number; null when the order could not be placed. */
  placeOrder: () => Promise<string | null>;
  /**
   * Etapa 57: the phone of the area (the customer's profile, the courier's) was confirmed by
   * code in the account.
   */
  phoneConfirmed: (area: "cliente" | "entregador") => boolean;
  /**
   * Asks the banco again for the phone confirmed in the account (true: it is the area's phone).
   * The account the app read on opening can be old: a code confirmed in the other area (the
   * same account in the app do entregador) is not in it.
   */
  recheckPhone: (area: "cliente" | "entregador") => Promise<boolean>;
  /**
   * Etapa 59: the banco is the banco de teste. Only then the app shows "Para testar" and
   * "Recarregar dados de teste"; the banco de verdade starts without them.
   */
  testBank: boolean;
  /** Etapa 57: after the code, the app reads the account again and the courier's deliveries. */
  phoneJustConfirmed: (area: "cliente" | "entregador") => Promise<void>;
  /** The customer cancels an order that is still waiting for the store. */
  cancelOrder: (orderNumber: string) => boolean;
  /** Polimento 72: picking up, the customer says "Cheguei" at the store. */
  sayArrived: (orderNumber: string) => boolean;
  /** Polimento 72: the store saw the customer at the store ("Vi, já vou entregar"). */
  seeArrival: (orderNumber: string) => boolean;
  /** The store moves an order one step (seção 8). */
  moveOrder: (
    orderNumber: string,
    to: OrderStatus,
    extra?: {
      courier?: Courier;
      reason?: string;
      code?: string;
      noCodeReason?: string;
      called?: Called;
    },
  ) => boolean;
  /** Chamar de novo (Etapa 27): only while the order is Pronto para retirar. */
  callOrder: (orderNumber: string, called: Called) => boolean;
  /**
   * Sends avaliações of the order (Etapa 30): tela 11 sends the store's and the courier's,
   * tela 27 the store's of the courier, tela 59 the courier's of the store. False when not allowed.
   */
  rate: (orderNumber: string, given: Partial<Record<RatingKind, RatingDraft>>) => boolean;
  /** Tirar avaliação and Devolver (tela 66). */
  removeRating: (orderNumber: string, kind: RatingKind, reason: string) => boolean;
  restoreRating: (orderNumber: string, kind: RatingKind) => boolean;
  /** Conversa com a loja / com o cliente, by order number. */
  chats: Chats;
  /** Sends a message in the order's conversation; false when it cannot go. */
  sendMessage: (orderNumber: string, from: ChatSide, text: string) => boolean;
  /** How many messages from the other side this side has not seen yet (Etapa 9). */
  unseenMessages: (orderNumber: string, side: ChatSide) => number;
  /** Opening the conversation marks every message as seen (and the customer's message notices as read). */
  markChatSeen: (orderNumber: string, side: ChatSide) => void;
  /** Keeps the report with its photo; false when the photo does not fit on the device. */
  reportProblem: (
    orderNumber: string,
    problem: Pick<Problem, "reason" | "text" | "photo">,
  ) => boolean;
  /** The owner answers a problem "Sem resposta" (Etapa 13); false when it cannot go. */
  answerProblem: (orderNumber: string, text: string) => boolean;
  notify: (title: string, text: string) => void;
  addresses: Address[];
  address: Address | undefined;
  chooseAddress: (id: string) => void;
  saveAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
  payment: Payment;
  setPayment: (payment: Payment) => void;
  /**
   * Polimento 67: the customer picks the order up at the store. True only when the customer
   * chose "Retirar na loja" and the store of the bag accepts it.
   */
  pickup: boolean;
  /** The store of the bag accepts "Retirar na loja" (Aceito retirada). */
  pickupOffered: boolean;
  setPickup: (on: boolean) => void;
  notices: Notice[];
  unread: string[];
  markRead: (id: string) => void;
  /** "Limpar avisos": all the customer's notices leave the sininho; false when not saved. */
  clearNotices: () => Promise<boolean>;
  /** Etapa 112 (docs/plano-cidades.md): the customer's city and the cities of the banco. */
  cities: ClientCities;
  recentSearches: string[];
  rememberSearch: (term: string) => void;
  /** The person's data; it stays while signed out so "Entrar" brings it back. */
  profile: Profile;
  signedIn: boolean;
  /** Entrar (Etapa 49): the password is checked in the banco; the message when it fails. */
  signIn: (email: string, password: string, robot?: RobotToken) => Promise<string | null>;
  /** Inside the Painel da Zupt, with its own account (Etapa 16). */
  isOwner: boolean;
  /** Entrar (dono): only the account with the owner's role enters; the message otherwise. */
  ownerSignIn: (email: string, password: string, robot?: RobotToken) => Promise<string | null>;
  /** Sai só do Painel da Zupt. */
  ownerSignOut: () => void;
  /** The conta de loja (Etapa 16): its data stays while signed out, like the app's. */
  storeProfile: Profile;
  storeSignedIn: boolean;
  storeSignIn: (email: string, password: string, robot?: RobotToken) => Promise<string | null>;
  /** Acerto A5: Entrar com Google in the Painel da loja, and the way back (as the cliente's). */
  storeSignInWithGoogle: (back: string) => Promise<string | null>;
  finishStoreGoogleSignIn: (hash: string) => Promise<string | null>;
  storeSignUp: (profile: Profile, password: string, robot?: RobotToken) => Promise<string | null>;
  storeSignOut: () => void;
  /** Minha conta (loja): changing the e-mail takes the stores along. */
  saveStoreAccount: (profile: Profile) => void;
  /** The store, when it belongs to the conta de loja that is signed in (Etapa 16). */
  panelStore: (slug: string) => Store | undefined;
  /** O app do entregador (Etapa 26): its accounts, links, invites and requests. */
  courierApp: Couriers;
  /** The conta de entregador in use, or null (outside the courier app). */
  courierAccount: CourierAccount | null;
  courierSignIn: (email: string, password: string, robot?: RobotToken) => Promise<string | null>;
  /**
   * Entrar com Google no app do entregador (28/12/2026): the way back gives null (entered), the
   * message, or `{ missing }` when the Google account is not a courier yet (Falta pouco).
   */
  courierSignInWithGoogle: (back: string) => Promise<string | null>;
  finishCourierGoogleSignIn: (
    hash: string,
  ) => Promise<string | null | { missing: { name: string } }>;
  /** Falta pouco: the name and the celular of the new courier who came by Google. */
  completeCourierGoogleSignIn: (form: { name: string; phone: string }) => Promise<string | null>;
  /** Criar conta de entregador: the message when it cannot be created. */
  courierSignUp: (profile: Profile, password: string, robot?: RobotToken) => Promise<string | null>;
  /** Sai só do app do entregador. */
  courierSignOut: () => void;
  /** Salvar (Conta do entregador): false when a field is wrong. */
  saveCourierAccount: (profile: Profile) => boolean;
  /** Excluir minha conta (entregador): false when the banco could not do it. */
  deleteCourierAccount: () => Promise<boolean>;
  /** Convites, Sair da loja and Pedir para entregar (telas 62 and 63): false when not allowed. */
  acceptInvite: (slug: string) => boolean;
  refuseInvite: (slug: string) => boolean;
  leaveStore: (slug: string) => boolean;
  requestStore: (slug: string) => boolean;
  cancelRequest: (slug: string) => boolean;
  /** Pedidos para entregar (tela 39). */
  approveCourierRequest: (slug: string, phone: string) => boolean;
  refuseCourierRequest: (slug: string, phone: string) => boolean;
  /** The Disponível switch and Manter a tela ligada (Etapa 27). */
  setCourierAvailable: (available: boolean) => void;
  setCourierScreenOn: (screenOn: boolean) => void;
  /**
   * Peguei o pedido (Etapa 27): true when he took it, the message when another courier took
   * it first, false when it cannot be taken.
   */
  pickUpOrder: (orderNumber: string) => true | string | false;
  /**
   * Etapa 117: Aceitar a corrida. True when he accepted, the message when another courier
   * accepted it first, false when it cannot be accepted.
   */
  acceptOrder: (orderNumber: string) => true | string | false;
  /** Etapa 117: "Não posso agora"; false when it cannot be said. */
  declineOrder: (orderNumber: string) => boolean;
  /** Cheguei and Confirmar entrega in the courier app (Etapa 28): false when not allowed. */
  courierArrive: (orderNumber: string) => boolean;
  courierDeliver: (orderNumber: string, code: string) => boolean;
  /** Marcar como pago and Desfazer pagamento (tela 65, Etapa 29): false when not allowed. */
  markCourierPaid: (slug: string, phone: string, way: PayWay) => boolean;
  undoCourierPayment: (id: string) => boolean;
  /** Entrar com Google: goes to the Google screen; an error when it could not go. */
  signInWithGoogle: (back: string) => Promise<string | null>;
  /** Back from the Google screen: null when the cliente is in, or why not. */
  finishGoogleSignIn: (hash: string) => Promise<string | null>;
  signUp: (profile: Profile, password: string, robot?: RobotToken) => Promise<string | null>;
  signOut: () => void;
  /**
   * "Excluir minha conta" (Etapa 14): false with an order on its way. Erases the account's
   * data on the device, keeps the orders with the stores as "Cliente" and signs out.
   */
  deleteAccount: () => Promise<boolean>;
  saveProfile: (profile: Profile) => void;
  /** Conta rachada: friends, who has which units, and what each one pays (seção 8). */
  split: Split;
  shares: ReturnType<typeof splitShares>;
  /** Returns why the name cannot be added, or null once added. */
  addFriend: (name: string) => string | null;
  removeFriend: (friendId: string) => void;
  setFriendUnits: (itemId: string, friendId: string, qty: number) => void;
  setFriendPaid: (friendId: string, paid: boolean) => void;
  clearSplit: () => void;
  /** Stores, items and couriers as the stores edit them (seção 8, F6), with each rating up to date. */
  catalog: Catalog;
  setStoreOpen: (slug: string, open: boolean) => void;
  /** Aprovar, Não aprovar, Suspender, Reativar (owner) or Pedir nova análise (store). */
  moveStoreStatus: (slug: string, to: StoreStatus, by: "dono" | "loja", reason?: string) => boolean;
  /** Saves "Entrega e entregadores"; false when a field is wrong. */
  saveStore: (slug: string, form: StoreForm, couriers: Courier[]) => boolean;
  /** Saves "Perfil da loja" (logo and capa included). */
  saveStoreProfile: (slug: string, form: ProfileForm) => PhotoSave;
  /** Saves "Endereço e contato"; false when a field is wrong. */
  saveStorePlace: (slug: string, form: PlaceForm) => boolean;
  /** Formas de pagamento (tela 54): Cartão and Dinheiro on or off; Pix is always on. */
  saveStorePayments: (slug: string, payments: StorePayments) => void;
  /** Salvar on tela 55 (Etapa 24). */
  saveStorePrinter: (slug: string, printer: PrinterSettings) => void;
  /** The "Som de pedido novo" switch of Configurações da loja. */
  setNewOrderSound: (slug: string, on: boolean) => void;
  /** Polimento 67: Aceito retirada, in Dados da loja. */
  setStorePickup: (slug: string, on: boolean) => void;
  /** Etapa 114: "Loja só pelo link", in the Configurações da loja (only when the dono let it). */
  setStoreLinkOnly: (slug: string, on: boolean) => void;
  /** Etapa 114: Liberar or Tirar "Loja só pelo link", on the store in the Painel da Zupt. */
  setStoreLinkAllowed: (slug: string, allowed: boolean) => void;
  /** Saves "Horário"; false when a day is wrong. */
  saveStoreHours: (slug: string, week: WeekHours) => boolean;
  /** Creates a store (closed, no items) and returns its address, or null. */
  createStore: (form: StoreForm, place: PlaceForm) => string | null;
  /** Creates (itemId null) or changes an item (its photo included). */
  saveItem: (slug: string, itemId: string | null, form: ItemForm) => PhotoSave;
  /** Etapa 76: the order and the names of the sections; false when a name is wrong. */
  saveStoreSections: (slug: string, list: SectionEdit[]) => boolean;
  setItemAvailable: (itemId: string, available: boolean) => void;
  removeItem: (itemId: string) => void;
  /** Slugs of the stores marked with the heart. */
  favorites: string[];
  toggleFavorite: (storeSlug: string) => void;
  /**
   * "Recarregar dados de teste" (Etapa 49, Configurações do dono): the example accounts in the
   * banco de teste and every example on this device; the owner stays inside the Painel da Zupt.
   * False when the banco could not do it.
   */
  ownerResetDemo: () => Promise<boolean>;
  /** Comissões (Etapa 20): the closings of every store and month, newest first. */
  closings: Closing[];
  /** Marcar como recebida, today; false when the closing cannot be received. */
  receiveCommission: (key: string, way: CommissionWay) => boolean;
  /** Desfazer recebimento; false when the closing is not paid. */
  undoCommission: (key: string) => boolean;
  /** Avisar que paguei (Etapa 23, the store): once; false when it cannot. */
  informCommission: (key: string) => boolean;
  /** Configurações do dono (tela 52). */
  ownerSettings: OwnerSettings;
  /** Salvar: false when a field is wrong. */
  saveOwnerSettings: (form: OwnerSettings) => boolean;
  /** Etapa 42: the regra geral of the charge (Configurações do dono). */
  billing: GeneralBilling;
  /** Salvar cobrança (regra geral): false when a field is wrong. */
  saveBilling: (form: RuleForm, trialMonths: TrialMonths) => boolean;
  /** Tela 67, Cobrança da loja: false when a field is wrong. */
  saveStoreBilling: (slug: string, form: StoreBillingForm) => boolean;
  /** Etapa 43: WhatsApp automático of the store (tela 68). */
  saveStoreWhatsapp: (slug: string, whatsapp: StoreWhatsapp) => void;
  /** Etapa 43: the customer authorized the notices of his orders on WhatsApp (Perfil). */
  customerWhatsapp: boolean;
  setCustomerWhatsapp: (on: boolean) => void;
  /** Lançamentos (Etapa 21): the ones made by hand and the received commissions. */
  entries: LedgerEntry[];
  /** Nova entrada / Nova saída: false when a field is wrong. */
  addEntry: (form: EntryForm) => boolean;
  /** Apagar: only an entry made by hand; false otherwise. */
  removeEntry: (id: string) => boolean;
};

const AppContext = createContext<AppValue | null>(null);

// Everything lives on this device: there is no database (fonte da verdade, seção 8).
const STATE_VERSION = 1;
export const NOTE_LENGTH = 140;

type Saved = {
  cart: Cart;
  notes: Record<string, string>;
  orders: Order[];
  notices: Notice[];
  unread: string[];
  addresses: Address[];
  addressId: string | null;
  payment: Payment;
  /** Polimento 67: "Retirar na loja" chosen in the bag (counts only where the store accepts). */
  pickup: boolean;
  recentSearches: string[];
  profile: Profile;
  signedIn: boolean;
  favorites: string[];
  split: Split;
  catalog: Catalog;
  chats: Chats;
  chatSeen: ChatSeen;
  /** Etapa 16: the conta de loja and the owner's session, apart from the app's account. */
  storeProfile: Profile;
  storeSignedIn: boolean;
  ownerSignedIn: boolean;
  /** Etapa 20: what happened to each commission closing, and the owner's settings. */
  commissions: CommissionRecords;
  ownerSettings: OwnerSettings;
  /** Etapa 21: the entries the owner made by hand (the commissions come from the closings). */
  entries: ManualEntry[];
  /** Etapa 26: the courier app, with its own account. */
  courierApp: Couriers;
  /** Etapa 42: the regra geral of the charge (Configurações do dono). */
  billing: GeneralBilling;
  /** Etapa 43: "Avisos pelo WhatsApp" in the customer's Perfil (off until he turns it on). */
  customerWhatsapp: boolean;
};

function initialState(): Saved {
  // Etapa F2: the examples only in the banco de teste; the banco de verdade starts empty.
  if (!examplesOn()) return realStart();
  // The example orders are made from today (seção 14.8), also when "Recomeçar" is tapped.
  const today = clockNow();
  const notices = sampleNoticesFor(today);
  const orders = sampleOrdersFor(today);
  return {
    cart: emptyCart,
    notes: {},
    orders,
    notices,
    unread: notices.filter((item) => item.unread).map((item) => item.id),
    addresses: sampleAddresses,
    addressId: sampleAddresses[0]?.id ?? null,
    payment: { method: "pix", cashCents: null },
    pickup: false,
    recentSearches: sampleSearches,
    profile: customer,
    // Etapa 49: only a real account enters; the session of each area is checked on opening.
    signedIn: false,
    favorites: [],
    split: noSplit,
    catalog: sampleCatalog,
    chats: {},
    chatSeen: {},
    // Outside the panels until someone enters with a real account (Etapa 49).
    storeProfile: storeAccount,
    storeSignedIn: false,
    ownerSignedIn: false,
    commissions: sampleCommissionsFor(orders, today),
    ownerSettings: sampleOwnerSettings,
    entries: sampleEntriesFor(today),
    courierApp: {
      ...sampleCourierState,
      payments: samplePaymentsFor(orders, sampleCatalog, today),
    },
    billing: defaultGeneral,
    customerWhatsapp: false,
  };
}

/** Etapa F2: the banco de verdade starts with nothing but what the banco sends. */
function realStart(): Saved {
  return {
    cart: emptyCart,
    notes: {},
    orders: [],
    notices: [],
    unread: [],
    addresses: [],
    addressId: null,
    payment: { method: "pix", cashCents: null },
    pickup: false,
    recentSearches: [],
    profile: noProfile,
    signedIn: false,
    favorites: [],
    split: noSplit,
    catalog: emptyCatalog,
    chats: {},
    chatSeen: {},
    storeProfile: noProfile,
    storeSignedIn: false,
    ownerSignedIn: false,
    commissions: {},
    ownerSettings: noOwnerSettings,
    entries: [],
    courierApp: noCouriers,
    billing: defaultGeneral,
    customerWhatsapp: false,
  };
}

/** The saved entries made by hand; the damaged ones are left out. */
function readEntries(value: unknown): ManualEntry[] | null {
  if (!Array.isArray(value)) return null;
  return value.filter((one): one is ManualEntry => {
    const entry = loose<keyof ManualEntry>(one);
    return (
      entry !== null &&
      typeof entry.id === "string" &&
      (entry.kind === "entrada" || entry.kind === "saida") &&
      typeof entry.description === "string" &&
      typeof entry.cents === "number" &&
      Number.isInteger(entry.cents) &&
      entry.cents > 0 &&
      typeof entry.day === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(entry.day) &&
      (entryCategories[entry.kind] as readonly unknown[]).includes(entry.category)
    );
  });
}

const wayIds: string[] = commissionWays.map((way) => way.id);

/** The saved closings' records; the damaged ones are left out. */
function readCommissions(value: unknown): CommissionRecords | null {
  const raw = loose<string>(value);
  if (!raw) return null;
  const records: CommissionRecords = {};
  for (const [key, one] of Object.entries(raw)) {
    const record = loose<keyof CommissionRecord>(one);
    if (!record) continue;
    const received = loose<"way" | "day" | "due">(record.received);
    const kept: CommissionRecord = {};
    if (
      received &&
      wayIds.includes(received.way as string) &&
      typeof received.day === "string" &&
      typeof received.due === "string"
    ) {
      kept.received = {
        way: received.way as CommissionWay,
        day: received.day,
        due: received.due,
      };
    }
    if (typeof record.informed === "string") kept.informed = record.informed;
    if (kept.received || kept.informed) records[key] = kept;
  }
  return records;
}

function readOwnerSettings(value: unknown): OwnerSettings | null {
  const raw = loose<keyof OwnerSettings>(value);
  if (
    !raw ||
    typeof raw.pixKey !== "string" ||
    typeof raw.receiver !== "string" ||
    typeof raw.dueDay !== "number" ||
    !dueDays.includes(raw.dueDay)
  ) {
    return null;
  }
  const settings: OwnerSettings = {
    pixKey: raw.pixKey,
    receiver: raw.receiver,
    dueDay: raw.dueDay,
  };
  if (isPixKeyType(raw.pixType)) settings.pixType = raw.pixType;
  return settings;
}

const paymentMethods: PaymentMethod[] = ["pix", "cartao", "dinheiro"];

type Loose<K extends string> = Partial<Record<K, unknown>>;

function loose<K extends string>(value: unknown): Loose<K> | null {
  return typeof value === "object" && value !== null ? (value as Loose<K>) : null;
}

function strings(value: unknown, fallback: string[]) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : fallback;
}

function readAddress(value: unknown): StoreAddress | null {
  const raw = loose<keyof StoreAddress>(value);
  if (!raw) return null;
  const fields = ["street", "number", "complement", "district", "city"] as const;
  if (!fields.every((field) => typeof raw[field] === "string")) return null;
  return raw as StoreAddress;
}

/**
 * Stores saved before Etapa 10 have no "Sobre", address, phone or hours: they stay empty
 * until the store fills them in ("Falta preencher", seção 8).
 */
function readStoreProfile(saved: Store): Store {
  const raw = saved as Partial<Store>;
  // Etapa 41: bairros with their own fee; damaged rows are left out.
  const { districtFees: savedFees, ...store } = saved;
  const districtFees = Array.isArray(savedFees)
    ? savedFees.filter(
        (one) =>
          !!one &&
          typeof one.district === "string" &&
          one.district.trim() !== "" &&
          typeof one.cents === "number" &&
          Number.isInteger(one.cents) &&
          one.cents > 0,
      )
    : [];
  // Etapa 42: the store's charge; a damaged one is left out (the regra geral, no teste).
  const { billing: savedBilling, ...rest } = store;
  const billing = readStoreBilling(savedBilling);
  // Etapa 43: the store's WhatsApp automático; without it, the standard choices.
  const { whatsapp: savedWhatsapp, ...others } = rest;
  const whatsapp = readWhatsapp(savedWhatsapp);
  // Polimento 18: the gallery; damaged photos are left out.
  const { gallery: savedGallery, ...more } = others;
  const gallery = readGallery(savedGallery);
  return {
    ...more,
    ...(districtFees.length > 0 ? { districtFees } : {}),
    ...(billing ? { billing } : {}),
    ...(whatsapp ? { whatsapp } : {}),
    ...(gallery.length > 0 ? { gallery } : {}),
    photo: typeof raw.photo === "string" ? raw.photo : "",
    cover: typeof raw.cover === "string" ? raw.cover : "",
    about: typeof raw.about === "string" ? raw.about : "",
    address: readAddress(raw.address),
    phone: typeof raw.phone === "string" ? raw.phone : "",
    hours: readWeek(raw.hours),
    // Stores made in tests before Etapa 12 stay approved: nothing disappears (seção 8).
    status: storeStatuses.includes(raw.status as StoreStatus)
      ? (raw.status as StoreStatus)
      : "aprovada",
    statusReason: typeof raw.statusReason === "string" ? raw.statusReason : "",
    // Stores made before Etapa 16 go to the example conta de loja: nothing disappears. An empty
    // one (a store whose conta this session cannot see) stays empty (fonte da verdade 7.241).
    ownerEmail: savedOwnerEmail(raw.ownerEmail),
    // Stores made before Etapa 22 accept the three ways and ring for new orders.
    payments: {
      cartao: typeof raw.payments?.cartao === "boolean" ? raw.payments.cartao : true,
      dinheiro: typeof raw.payments?.dinheiro === "boolean" ? raw.payments.dinheiro : true,
    },
    newOrderSound: typeof raw.newOrderSound === "boolean" ? raw.newOrderSound : true,
    // Stores made before Etapa 24 have no printer yet ("Não configurada").
    printer: readPrinter(raw.printer),
    // Stores made before Etapa 29 get the example value per delivery, or none yet.
    courierCents:
      typeof raw.courierCents === "number" &&
      Number.isInteger(raw.courierCents) &&
      raw.courierCents >= 0
        ? raw.courierCents
        : (sampleStores.find((one) => one.slug === store.slug)?.courierCents ?? 0),
  };
}

const storeStatuses: StoreStatus[] = ["aguardando", "aprovada", "nao-aprovada", "suspensa"];

/** The saved catalog, or null when it is missing or damaged. */
function readCatalog(value: unknown): Catalog | null {
  const raw = loose<keyof Catalog>(value);
  if (!raw || !Array.isArray(raw.stores) || !Array.isArray(raw.items)) return null;
  const storesOk = raw.stores.every((one) => {
    const store = loose<"slug" | "name" | "sections" | "open" | "minutes">(one);
    return (
      store !== null &&
      typeof store.slug === "string" &&
      typeof store.name === "string" &&
      Array.isArray(store.sections) &&
      typeof store.open === "boolean" &&
      typeof store.minutes === "number"
    );
  });
  const itemsOk = raw.items.every((one) => {
    const item = loose<"id" | "storeSlug" | "name" | "priceCents" | "available">(one);
    return (
      item !== null &&
      typeof item.id === "string" &&
      typeof item.storeSlug === "string" &&
      typeof item.name === "string" &&
      typeof item.priceCents === "number" &&
      typeof item.available === "boolean"
    );
  });
  const couriers = loose<string>(raw.couriers);
  if (!storesOk || !itemsOk || !couriers) return null;
  return {
    stores: (raw.stores as Catalog["stores"]).map(readStoreProfile),
    // Etapa 40: damaged options are left out. Etapa 46: so is a damaged weight step.
    items: (raw.items as Catalog["items"]).map((item) => {
      const { options, weightStep, ...rest } = item;
      const groups = readGroups(options);
      return {
        ...rest,
        ...(groups ? { options: groups } : {}),
        ...(isWeightStep(weightStep) ? { weightStep } : {}),
      };
    }),
    couriers: couriers as Catalog["couriers"],
  };
}

/** Reads the saved text; anything damaged falls back to the examples. */
function readState(text: string | null): Saved {
  const start = initialState();
  try {
    const raw = loose<keyof Saved | "v">(JSON.parse(text ?? "null"));
    if (!raw || raw.v !== STATE_VERSION) return start;

    // The catalog comes first: the bag and the orders are checked against it.
    let catalog = readCatalog(raw.catalog) ?? start.catalog;
    // Etapa 26: who used the app before gets the example conta de entregador (seção 15.8).
    let courierApp = readCouriers(raw.courierApp, catalog);
    if (!courierApp && !examplesOn()) courierApp = noCouriers;
    if (!courierApp) {
      courierApp = sampleCourierState;
      catalog = catalogWithSampleCourier(catalog, sampleCourier, sampleCourierStores);
    }
    setCurrentCatalog(catalog);

    const saved: CartEntry[] = [];
    const items = loose<string>(loose<"items">(raw.cart)?.items);
    for (const [itemId, qty] of Object.entries(items ?? {})) {
      if (typeof qty === "number" && Number.isInteger(qty) && qty > 0) {
        saved.push({ itemId, qty });
      }
    }
    // Etapa 40: each line keeps its options; a line the store's changes made wrong stays out.
    const entries = fitEntries(saved);

    const notes: Record<string, string> = {};
    for (const [itemId, note] of Object.entries(loose<string>(raw.notes) ?? {})) {
      if (typeof note === "string" && note && getItem(lineItemId(itemId))) {
        notes[itemId] = note.slice(0, NOTE_LENGTH);
      }
    }

    const orders = Array.isArray(raw.orders)
      ? raw.orders
          .filter((value): value is Order => {
            const order = loose<"number" | "storeSlug" | "status" | "lines">(value);
            return (
              order !== null &&
              typeof order.number === "string" &&
              typeof order.storeSlug === "string" &&
              getStore(order.storeSlug) !== undefined &&
              orderStatuses.includes(order.status as OrderStatus) &&
              Array.isArray(order.lines)
            );
          })
          .map((order) => withFullDay(order, clockNow()))
      : start.orders;

    const notices = Array.isArray(raw.notices)
      ? raw.notices.filter((value): value is Notice => {
          const notice = loose<"id" | "orderNumber">(value);
          return (
            notice !== null &&
            typeof notice.id === "string" &&
            typeof notice.orderNumber === "string"
          );
        })
      : start.notices;

    const addresses = Array.isArray(raw.addresses)
      ? raw.addresses.filter((value): value is Address => {
          const address = loose<"id" | "street">(value);
          return (
            address !== null && typeof address.id === "string" && typeof address.street === "string"
          );
        })
      : start.addresses;

    const savedPayment = loose<"method" | "cashCents" | "card">(raw.payment);
    const payment: Payment =
      savedPayment && paymentMethods.includes(savedPayment.method as PaymentMethod)
        ? cleanPayment({
            method: savedPayment.method as PaymentMethod,
            cashCents: typeof savedPayment.cashCents === "number" ? savedPayment.cashCents : null,
            // Ideia 6: the kind of card chosen, kept only when it is a known one.
            ...(isCardKind(savedPayment.card) ? { card: savedPayment.card } : {}),
          })
        : start.payment;

    const addressId = typeof raw.addressId === "string" ? raw.addressId : null;

    const readProfile = (value: unknown, fallback: Profile): Profile => {
      const saved = loose<keyof Profile>(value);
      return saved &&
        typeof saved.name === "string" &&
        typeof saved.phone === "string" &&
        typeof saved.email === "string"
        ? { name: saved.name, phone: saved.phone, email: saved.email }
        : fallback;
    };
    // Etapa 16: an owner signed in to the app before goes into the Painel da Zupt.
    const areas = accountsAfterAreas(
      readProfile(raw.profile, start.profile),
      typeof raw.signedIn === "boolean" ? raw.signedIn : start.signedIn,
      typeof raw.ownerSignedIn === "boolean" ? raw.ownerSignedIn : undefined,
    );
    const savedStoreProfile = readProfile(raw.storeProfile, start.storeProfile);
    const storeProfile = isOwnerEmail(savedStoreProfile.email)
      ? start.storeProfile
      : savedStoreProfile;

    const savedSplit = loose<"friends" | "units">(raw.split);
    const friends = Array.isArray(savedSplit?.friends)
      ? savedSplit.friends
          .map((value) => loose<"id" | "name" | "paidCents">(value))
          .filter(
            (friend): friend is Loose<"id" | "name" | "paidCents"> & { id: string; name: string } =>
              friend !== null && typeof friend.id === "string" && typeof friend.name === "string",
          )
          .map((friend) => ({
            id: friend.id,
            name: friend.name,
            paidCents: typeof friend.paidCents === "number" ? friend.paidCents : null,
          }))
      : [];
    const units: Split["units"] = {};
    for (const [itemId, owners] of Object.entries(loose<string>(savedSplit?.units) ?? {})) {
      const kept: Record<string, number> = {};
      for (const [friendId, qty] of Object.entries(loose<string>(owners) ?? {})) {
        if (typeof qty === "number") kept[friendId] = qty;
      }
      units[itemId] = kept;
    }
    const cartSaved = replaceCart(entries);

    const chats: Chats = {};
    for (const [orderNumber, list] of Object.entries(loose<string>(raw.chats) ?? {})) {
      if (!Array.isArray(list) || !orders.some((order) => order.number === orderNumber)) continue;
      chats[orderNumber] = list.filter((value): value is ChatMessage => {
        const message = loose<keyof ChatMessage>(value);
        return (
          message !== null &&
          typeof message.id === "string" &&
          (message.from === "cliente" || message.from === "loja") &&
          typeof message.text === "string" &&
          typeof message.time === "string"
        );
      });
    }

    const chatSeen: ChatSeen = {};
    for (const [orderNumber, sides] of Object.entries(loose<string>(raw.chatSeen) ?? {})) {
      if (!chats[orderNumber]) continue;
      const counts = loose<ChatSide>(sides);
      const kept: ChatSeen[string] = {};
      for (const side of ["cliente", "loja"] as const) {
        const count = counts?.[side];
        if (typeof count === "number" && Number.isInteger(count) && count >= 0) kept[side] = count;
      }
      chatSeen[orderNumber] = kept;
    }

    return {
      catalog,
      chats,
      chatSeen,
      split: fitSplit({ friends, units }, cartSaved),
      cart: cartSaved,
      notes,
      orders,
      notices,
      unread: strings(raw.unread, start.unread),
      addresses,
      addressId: addresses.some((address) => address.id === addressId)
        ? addressId
        : (addresses[0]?.id ?? null),
      payment,
      pickup: raw.pickup === true,
      recentSearches: strings(raw.recentSearches, start.recentSearches),
      profile: areas.profile,
      signedIn: areas.signedIn,
      ownerSignedIn: areas.ownerSignedIn,
      storeProfile,
      storeSignedIn:
        typeof raw.storeSignedIn === "boolean" ? raw.storeSignedIn : start.storeSignedIn,
      favorites: strings(raw.favorites, start.favorites).filter((slug) => getStore(slug)),
      // Etapa 20: who used the app before gets the example closings of the orders it has.
      commissions:
        readCommissions(raw.commissions) ??
        (examplesOn() ? sampleCommissionsFor(orders, clockNow()) : start.commissions),
      ownerSettings: readOwnerSettings(raw.ownerSettings) ?? start.ownerSettings,
      // Etapa 21: who used the app before gets the example expenses.
      entries: readEntries(raw.entries) ?? start.entries,
      // Etapa 29: who used the app before gets the example payments of the orders it has.
      courierApp: hasSavedPayments(raw.courierApp)
        ? courierApp
        : { ...courierApp, payments: samplePaymentsFor(orders, catalog, clockNow()) },
      // Etapa 42: who used the app before starts with the 8% of before.
      billing: readGeneral(raw.billing) ?? start.billing,
      customerWhatsapp: raw.customerWhatsapp === true,
    };
  } catch {
    return start;
  }
}

/** A courier rule that only changes the courier app. */
function only(couriers: Couriers | null) {
  return couriers ? { couriers } : null;
}

const dialogClass =
  "w-[calc(100%-40px)] max-w-[360px] gap-5 rounded-3xl border-0 bg-card p-6 shadow-none sm:rounded-3xl";
const mainButtonClass =
  "h-12 rounded-full bg-primary text-base font-bold text-primary-foreground shadow-none hover:bg-primary";
const quietButtonClass =
  "mt-0 h-12 rounded-full border border-border bg-card text-base font-bold text-foreground shadow-none hover:bg-card hover:text-foreground";

export const appDialogClass = dialogClass;
export const appMainButtonClass = mainButtonClass;
export const appQuietButtonClass = quietButtonClass;

/** What goes on the device. From Etapa 13 the problem photo is kept too (made smaller). */
function savedValue(state: Saved) {
  return { ...state, v: STATE_VERSION };
}

/**
 * Whether the state with this catalog can be kept on the device. A photo that does not fit
 * does not go in (seção 8, Fotos). When the device storage is blocked, it always fits.
 */
function catalogFits(state: Saved, catalog: Catalog) {
  return stateFits({ ...state, catalog });
}

function stateFits(state: Saved) {
  const device = deviceStore();
  return !device || saveSaved(device, savedValue(state), stateKeyOf(currentBanco()));
}

/**
 * Etapa 49: what the banco says about the account of one area goes into the app's state.
 * Null means nobody is inside that area (the other areas do not change, F14).
 */
function withAccount(current: Saved, area: SupabaseArea, account: AccountData | null): Saved {
  if (area === "cliente") {
    if (!account) return { ...current, signedIn: false };
    const addressId = account.addresses.some((one) => one.id === current.addressId)
      ? current.addressId
      : (account.addresses[0]?.id ?? null);
    return {
      ...current,
      signedIn: true,
      profile: account.profile,
      addresses: account.addresses,
      addressId,
      customerWhatsapp: account.whatsapp,
      favorites: account.favorites,
    };
  }
  if (area === "loja") {
    return account
      ? { ...current, storeSignedIn: true, storeProfile: account.profile }
      : { ...current, storeSignedIn: false };
  }
  if (area === "dono") {
    return { ...current, ownerSignedIn: !!account && account.roles.includes("dono") };
  }
  if (!account?.courier)
    return { ...current, courierApp: { ...current.courierApp, session: null } };
  return {
    ...current,
    courierApp: enterCourierAccount(current.courierApp, {
      name: account.courier.name,
      phone: account.courier.phone,
      email: account.profile.email,
      available: account.courier.available,
      screenOn: account.courier.screenOn,
    }),
  };
}

const AREAS: SupabaseArea[] = ["cliente", "loja", "entregador", "dono"];

/** The customer's notices for the step the order reached (Pronto creates none). */
function stepNotices(order: Order) {
  return noticesFor(order, getStore(order.storeSlug)?.name ?? "A loja");
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  // Etapa 54: "Carregando…" until the banco answers the first time, and "Sem internet" when it
  // does not answer. `accounts` counts the areas already checked; `liveKey` is the areas whose
  // orders were read.
  const [loaded, setLoaded] = useState({
    accounts: 0,
    catalog: false,
    liveKey: null as string | null,
  });
  const [offline, setOffline] = useState(false);
  // Etapa 57: the phone each area confirmed by code (only its numbers), read with the account.
  const [confirmedPhones, setConfirmedPhones] = useState<
    Partial<Record<SupabaseArea, string | null>>
  >({});
  const [started, setStarted] = useState(false);
  const [state, setState] = useState<Saved>(initialState);
  const [notice, setNotice] = useState({ title: "", text: "" });
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [pending, setPending] = useState<{ entries: CartEntry[]; onDone?: () => void } | null>(
    null,
  );
  const {
    cart,
    notes,
    orders,
    notices,
    unread,
    addresses,
    addressId,
    payment,
    pickup: chosePickup,
    recentSearches,
    profile,
    signedIn,
    favorites,
    split,
    catalog: savedCatalog,
    chats,
    chatSeen,
    storeProfile,
    storeSignedIn,
    ownerSignedIn,
    commissions,
    ownerSettings,
    entries: manualEntries,
    courierApp,
    billing,
    customerWhatsapp,
  } = state;
  // Etapa 42: every rule in src/lib reads the regra geral the owner saved.
  setCurrentGeneral(billing);

  // Etapa 36: the stores open and close by their hours; the clock is checked every 30 s.
  const [clock, setClock] = useState(() => clockMs());
  useEffect(() => {
    const timer = setInterval(() => setClock(clockMs()), 30_000);
    return () => clearInterval(timer);
  }, []);
  // Etapa 59: the test-only boxes show only on the banco de teste.
  const [testBank, setTestBank] = useState(false);
  useEffect(() => {
    let stopped = false;
    void isTestBankDb().then((yes) => {
      if (!stopped) setTestBank(yes);
    });
    return () => {
      stopped = true;
    };
  }, []);
  // Etapa 56: the deadlines count by the server's clock, not by the phone's.
  useEffect(() => {
    let stopped = false;
    const sentAt = Date.now();
    void Promise.resolve(supabaseFor("cliente").rpc("server_now"))
      .then(({ data, error }) => {
        if (stopped || error || typeof data !== "string") return;
        setClockOffset(serverOffset(data, sentAt, Date.now()));
        setClock(clockMs());
      })
      .catch(() => undefined);
    return () => {
      stopped = true;
    };
  }, []);
  // Polimento 9: the avaliações of every store, as the banco counts them for anyone. Until it
  // answers (or when it does not), the orders of this device count, as before.
  const [ratingTotals, setRatingTotals] = useState<Record<string, RatingTotal> | null>(null);
  const refreshRatings = useCallback(async () => {
    const totals = await loadRatingTotalsDb().catch(() => null);
    if (!totals) return;
    // The same avaliações keep the same object, so the screens are not drawn again for nothing.
    setRatingTotals((now) =>
      now && JSON.stringify(now) === JSON.stringify(totals) ? now : totals,
    );
  }, []);
  // The ratings the customers send update the store's rating (seção 8). Before the saved
  // state is read, the hours are left out so the server and the browser draw the same page.
  const catalog = useMemo(() => {
    const rated = ratingTotals
      ? withRatingTotals(savedCatalog, ratingTotals)
      : withRatings(savedCatalog, orders);
    return ready ? withHours(rated, new Date(clock)) : rated;
  }, [savedCatalog, orders, ratingTotals, ready, clock]);
  // Every rule in src/lib reads the catalog the screens show.
  setCurrentCatalog(catalog);

  // Read after the first render so the server and the browser draw the same page.
  useEffect(() => {
    setState(readState(loadSaved(deviceStore(), tabStore(), stateKeyOf(currentBanco()))));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    // When the device storage is blocked, everything lasts until the page is reloaded.
    saveSaved(deviceStore(), savedValue(state), stateKeyOf(currentBanco()));
  }, [ready, state]);

  // Two open tabs always show the same data: what one saves, the other reads (seção 8).
  useEffect(() => {
    if (!ready) return;
    const follow = (event: StorageEvent) => {
      if (event.key !== stateKeyOf(currentBanco()) || event.newValue === null) return;
      const next = readState(event.newValue);
      // Aviso das duas abas (fonte da verdade 7.241): the other tab saves its own changes of the
      // catalog, so what comes from it is the catalog the banco has, never a change of this tab
      // to save again (it gave "Não deu para salvar" where this tab may not save the stores).
      if (synced.current) synced.current = next.catalog;
      setState(next);
    };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, [ready]);

  // Etapa 49: on opening, each area asks the banco who is inside it (each has its own session).
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    for (const area of AREAS) {
      loadAccount(area)
        .then((account) => {
          if (!alive) return;
          setState((current) => withAccount(current, area, account));
          setConfirmedPhones((now) => ({ ...now, [area]: account?.confirmedPhone ?? null }));
        })
        .catch(() => {
          // Sem internet: the app keeps what this device remembers.
          if (alive) setOffline(true);
        })
        .finally(() => {
          if (alive) setLoaded((now) => ({ ...now, accounts: now.accounts + 1 }));
        });
    }
    const watchers = AREAS.map((area) =>
      supabaseFor(area).auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT" && alive) {
          setState((current) => withAccount(current, area, null));
        }
      }),
    );
    return () => {
      alive = false;
      for (const watcher of watchers) watcher.data.subscription.unsubscribe();
    };
  }, [ready]);

  // Etapa 50: the stores and items come from the banco. `synced` is the catalog the banco has;
  // what the app changes after it is saved there (the effect below). While a save is on its
  // way, or a change is not sent yet, a new reading waits, so it never undoes a change.
  const synced = useRef<Catalog | null>(null);
  const saving = useRef(0);
  const latestCatalog = useRef(savedCatalog);
  latestCatalog.current = savedCatalog;
  // Etapa 55: the areas inside this device (set below); the store not approved yet and the
  // charge of each store are read only with the conta de loja or the owner's.
  const catalogAreas = useRef<SupabaseArea[]>([]);
  // Etapa 106, parte 3: the marca of the catalog read last; the catalog is read whole again only
  // when the marca changes (or after 5 minutes).
  const catalogRead = useRef<(CatalogStamp & { at: number }) | null>(null);
  const refreshCatalog = useCallback(async () => {
    // Polimento 9: the avaliações are read at the same time, and the catalog never waits for them.
    void refreshRatings();
    const stamp = await loadCatalogVersion(catalogAreas.current).catch(() => null);
    if (catalogUnchanged(catalogRead.current, stamp, Date.now())) {
      setOffline(false);
      return;
    }
    const rows = await loadCatalogDb(catalogAreas.current).catch(() => null);
    if (!rows) {
      setOffline(true);
      return;
    }
    setOffline(false);
    setLoaded((now) => (now.catalog ? now : { ...now, catalog: true }));
    if (!readingCounts(rows.stores.length, examplesOn()) || saving.current > 0) return;
    const base = latestCatalog.current;
    if (synced.current && base !== synced.current) return;
    const next = catalogOfRows(rows, base);
    synced.current = next;
    const read = stamp ? { ...stamp, at: Date.now() } : null;
    setState((current) => {
      if (current.catalog !== base) return current;
      // The marca counts only when the catalog read was put on the screen.
      catalogRead.current = read;
      return { ...current, catalog: next };
    });
  }, [refreshRatings]);
  useEffect(() => {
    if (!ready) return;
    void refreshCatalog();
    // The changes made on another device show when the app comes back to the screen, and
    // every 30 s while it is open.
    const timer = setInterval(() => void refreshCatalog(), 30_000);
    const onShow = () => {
      if (document.visibilityState === "visible") void refreshCatalog();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [ready, refreshCatalog]);

  const setCart = useCallback((update: (current: Cart) => Cart) => {
    setState((current) => ({ ...current, cart: update(current.cart) }));
  }, []);

  const add = useCallback(
    (all: CartEntry[], onDone?: () => void) => {
      // Items the store deleted cannot come back (for example with "Repetir"), nor a line
      // missing an option it must have (Etapa 40).
      const entries = fitEntries(all);
      if (entries.length === 0) return;
      const result = addToCart(cart, entries);
      if (result.ok) {
        setCart(() => result.cart);
        onDone?.();
      } else {
        setPending(onDone ? { entries, onDone } : { entries });
      }
    },
    [cart, setCart],
  );

  const setNote = useCallback((itemId: string, note: string) => {
    setState((current) => {
      const next = { ...current.notes };
      const text = note.trim().slice(0, NOTE_LENGTH);
      if (text) next[itemId] = text;
      else delete next[itemId];
      return { ...current, notes: next };
    });
  }, []);

  const setQty = useCallback(
    (itemId: string, qty: number) => {
      setCart((current) => setQuantity(current, itemId, qty));
      if (qty <= 0) setNote(itemId, "");
    },
    [setCart, setNote],
  );

  const putBack = useCallback(
    (line: RemovedLine, note: string) => {
      setCart((current) => putBackLine(current, line));
      if (note) setNote(line.key, note);
    },
    [setCart, setNote],
  );

  const notify = useCallback((title: string, text: string) => {
    setNotice({ title, text });
    setNoticeOpen(true);
  }, []);
  // Etapa 49: the change shows at once and is saved in the banco; when it fails, a notice says so.
  const persist = useCallback(
    (work: () => Promise<boolean>) => {
      work()
        .then((ok) => {
          if (!ok) notify("Não deu para salvar", SAVE_FAILED);
        })
        .catch(() => notify("Não deu para salvar", SAVE_FAILED));
    },
    [notify],
  );

  // Etapa 51: the orders, the conversations and the customer's notices come from the banco,
  // for every area inside this device. They are read again when something changes there (the
  // banco tells at once), every 10 s, and when the app comes back to the screen. While a
  // change is on its way, a new reading waits, so it never undoes it.
  const liveAreas = useMemo(
    () =>
      AREAS.filter((area) =>
        area === "cliente"
          ? signedIn
          : area === "loja"
            ? storeSignedIn
            : area === "dono"
              ? ownerSignedIn
              : courierApp.session !== null,
      ),
    [signedIn, storeSignedIn, ownerSignedIn, courierApp.session],
  );
  const liveKey = liveAreas.join(",");
  catalogAreas.current = liveAreas;
  useEffect(() => {
    if (ready && liveKey) void refreshCatalog();
  }, [ready, liveKey, refreshCatalog]);
  const liveSaving = useRef(0);
  // Etapa 53: each change sent counts here. A reading that a change crossed (it began before the
  // change was saved) may hold the old values, so it is thrown away; the next one is right.
  const liveChanges = useRef(0);
  const refreshLive = useCallback(async (areas: SupabaseArea[]) => {
    const changes = liveChanges.current;
    // Etapa 52: the couriers, for the store, the courier and the dono; Etapa 53: the money of
    // the Zupt (each area sees its part).
    const courierAreas = areas.filter((area) => area !== "cliente");
    const [live, people, money] = await Promise.all([
      areas.length === 0 ? null : loadLiveDb(areas).catch(() => null),
      courierAreas.length === 0 ? null : loadCouriersDb(courierAreas).catch(() => null),
      loadMoneyDb(areas).catch(() => null),
    ]);
    if ((areas.length > 0 && !live) || (courierAreas.length > 0 && !people) || !money) {
      setOffline(true);
      return;
    }
    setOffline(false);
    const key = areas.join(",");
    setLoaded((now) => (now.liveKey === key ? now : { ...now, liveKey: key }));
    if (liveSaving.current > 0 || liveChanges.current !== changes) return;
    setState((current) => {
      const orders = live?.orders ?? [];
      const chats = live?.chats ?? {};
      // Etapa 54: what each side has read comes from the banco too.
      const chatSeen = live ? live.seen : current.chatSeen;
      const notices = live?.notices;
      let { courierApp, catalog, commissions, entries, ownerSettings, billing } = current;
      const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
      if (money.commissions && !same(money.commissions, commissions)) {
        commissions = money.commissions;
      }
      if (money.entries && !same(money.entries, entries)) entries = money.entries;
      if (money.settings && !same(money.settings.ownerSettings, ownerSettings)) {
        ownerSettings = money.settings.ownerSettings;
      }
      if (money.settings && !same(money.settings.billing, billing)) {
        billing = money.settings.billing;
      }
      if (people) {
        const found = couriersOfRows(people, current.courierApp, current.catalog);
        // Only what changed is put in place, so the screens do not draw again for nothing.
        if (JSON.stringify(found.couriers) !== JSON.stringify(courierApp)) {
          courierApp = found.couriers;
        }
        if (JSON.stringify(found.lists) !== JSON.stringify(catalog.couriers)) {
          catalog = { ...catalog, couriers: found.lists };
        }
      }
      return {
        ...current,
        courierApp,
        catalog,
        commissions,
        entries,
        ownerSettings,
        billing,
        orders,
        chats,
        chatSeen,
        // The notices belong to the customer's account: out of it, there are none.
        notices: notices ?? [],
        unread: (notices ?? []).filter((item) => item.unread).map((item) => item.id),
      };
    });
  }, []);
  const refreshNow = useRef(() => {});
  refreshNow.current = () => void refreshLive(liveAreas);
  // Etapa 54: until the first answer, the screens wait in "Carregando…"; then a failure shows
  // "Sem internet" over the screen, with "Tentar de novo".
  const loading =
    !ready || loaded.accounts < AREAS.length || !loaded.catalog || loaded.liveKey !== liveKey;
  useEffect(() => {
    if (!loading) setStarted(true);
  }, [loading]);
  const retry = useCallback(() => {
    void refreshCatalog();
    refreshNow.current();
  }, [refreshCatalog]);
  useEffect(() => {
    const down = () => setOffline(true);
    window.addEventListener("offline", down);
    window.addEventListener("online", retry);
    return () => {
      window.removeEventListener("offline", down);
      window.removeEventListener("online", retry);
    };
  }, [retry]);
  useEffect(() => {
    if (!ready) return;
    const areas = liveKey ? (liveKey.split(",") as SupabaseArea[]) : [];
    void refreshLive(areas);
    let waiting: ReturnType<typeof setTimeout> | null = null;
    const soon = () => {
      if (waiting) clearTimeout(waiting);
      waiting = setTimeout(() => void refreshLive(areas), 300);
    };
    // Etapa 106: while the live connection is on, the check is every minute; without it, every
    // 10 s. When the connection falls, the next check is soon and every 10 s again.
    let connected = false;
    let ended = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const nextCheck = () => {
      if (timer) clearTimeout(timer);
      // Closing the connection on the way out also calls back here: nothing is checked after it.
      if (ended) return;
      timer = setTimeout(() => {
        void refreshLive(areas);
        nextCheck();
      }, liveCheckMs(connected));
    };
    const onConnected = (now: boolean) => {
      if (now === connected) return;
      connected = now;
      nextCheck();
    };
    const stop = areas.length > 0 ? watchLiveDb(areas, soon, onConnected) : () => {};
    nextCheck();
    const onShow = () => {
      if (document.visibilityState === "visible") void refreshLive(areas);
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      ended = true;
      stop();
      if (waiting) clearTimeout(waiting);
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [ready, liveKey, refreshLive]);
  /** Sends a change of the orders to the banco; the screen already shows it. */
  // Polimento 9: after an avaliação sent, taken out or given back is saved, the store's rating
  // is read again, so it shows at once.
  const ratingsChanged = useRef(false);
  const saveLive = useCallback(
    (work: () => Promise<boolean | SaveResult>, changed = ORDER_CHANGED) => {
      liveSaving.current += 1;
      liveChanges.current += 1;
      work()
        .catch(() => "failed" as const)
        .then((result) => {
          liveSaving.current -= 1;
          if (ratingsChanged.current) {
            ratingsChanged.current = false;
            void refreshRatings();
          }
          if (result === "changed") notify("O pedido mudou", changed);
          else if (result === "code") notify("Código errado", WRONG_DELIVERY_CODE);
          else if (result === "tries") notify("Código errado", TOO_MANY_CODES);
          else if (result === false || result === "failed") {
            notify("Não deu para salvar", SAVE_FAILED);
          }
          refreshNow.current();
        });
    },
    [notify, refreshRatings],
  );
  /**
   * Etapa 52: what changed in the couriers (the lists of the stores, the links, the requests
   * and the payments) is saved in the banco, by the area that changed it.
   */
  const saveCouriers = useCallback(
    (changes: CourierChanges, area: SupabaseArea) => {
      if (noCourierChanges(changes)) return;
      saveLive(() => saveCouriersDb(changes, area));
    },
    [saveLive],
  );

  const address = addresses.find((item) => item.id === addressId);
  // Polimento 67: "Retirar na loja" counts only where the store of the bag accepts it.
  const bagStore = cart.storeSlug ? getStore(cart.storeSlug, catalog) : undefined;
  const pickupOffered = bagStore?.pickup === true;
  const pickup = picksUp(bagStore, chosePickup);
  // Etapa 112 (docs/plano-cidades.md): the customer's city; the fee of the bairro only counts in
  // the store's city.
  const cities = useClientCities({
    address: address ?? null,
    stores: visibleStores(catalog),
    signedIn,
  });
  const district = pickup ? PICKUP : feeDistrict(bagStore, address, cities.rows, cities.list);

  const phoneJustConfirmed = useCallback(async (area: "cliente" | "entregador") => {
    const account = await loadAccount(area).catch(() => null);
    if (account) {
      setState((current) => withAccount(current, area, account));
      setConfirmedPhones((now) => ({ ...now, [area]: account.confirmedPhone }));
    }
    refreshNow.current();
  }, []);

  const placeOrder = useCallback(async () => {
    if (!signedIn || (!address && !pickup)) return null;
    const input = { cart, notes, address: address ?? null, payment, split, pickup };
    const customer = { name: profile.name, phone: profile.phone };
    // Etapa 56: the same rules the server runs again; the price that counts is the server's.
    const checked = placeCheck(input, catalog, customer, clockNow(), {
      rows: cities.rows ?? [],
      list: cities.list,
    });
    if ("problem" in checked) return null;
    // Etapa 51: the banco gives the number, the time and the delivery code, all at once.
    liveSaving.current += 1;
    liveChanges.current += 1;
    const placed = await placeOrderDb({
      cart,
      notes,
      ...(pickup || !address ? { pickup: true } : { addressId: address.id }),
      payment,
      split,
    }).catch(() => null);
    liveSaving.current -= 1;
    if (placed === null) {
      notify("Não deu para fazer o pedido", NO_CONNECTION);
      return null;
    }
    if (typeof placed === "string") {
      notify("Não deu para fazer o pedido", placeProblemText[placed]);
      refreshNow.current();
      return null;
    }
    setState((current) => ({
      ...current,
      orders: [placed, ...current.orders.filter((item) => item.number !== placed.number)],
      cart: emptyCart,
      notes: {},
      split: noSplit,
    }));
    return placed.number;
  }, [signedIn, cart, notes, address, pickup, payment, split, catalog, profile, notify, cities]);

  const updateOrder = useCallback(
    (
      orderNumber: string,
      change: (order: Order) => Order | null,
      area: SupabaseArea,
      code: string | null = null,
      withNotices = false,
    ) => {
      const order = orders.find((item) => item.number === orderNumber);
      const changed = order ? change(order) : null;
      if (!order || !changed) return null;
      // Etapa 56: the customer's notices of the step go with the change, and the banco keeps
      // them only if the change goes in.
      const created = withNotices ? stepNotices(changed) : [];
      setState((current) => ({
        ...current,
        orders: current.orders.map((item) => (item.number === orderNumber ? changed : item)),
      }));
      // Etapa 51: saved in the banco by the area that changed it; Etapa 52: the banco checks
      // the delivery code.
      saveLive(() => saveOrderDb(order, changed, area, code, created));
      return changed;
    },
    [orders, saveLive],
  );

  const cancelOrder = useCallback(
    (orderNumber: string) =>
      updateOrder(
        orderNumber,
        (order) => moveOrderRule(order, "cancelado", "cliente", clockNow()),
        "cliente",
      ) !== null,
    [updateOrder],
  );

  // Polimento 72: Cheguei and Vi, já vou entregar. Each has its own function in the banco,
  // which keeps the time; save_order does not change.
  const markArrival = useCallback(
    (orderNumber: string, key: "arrivedAt" | "arrivalSeenAt") => {
      const order = orders.find((item) => item.number === orderNumber);
      const allowed = order && (key === "arrivedAt" ? canSayArrived(order) : arrivalToSee(order));
      if (!order || !allowed) return false;
      const time = clockTime(clockNow());
      setState((current) => ({
        ...current,
        orders: current.orders.map((item) =>
          item.number === orderNumber ? { ...item, [key]: time } : item,
        ),
      }));
      saveLive(() =>
        key === "arrivedAt" ? pickupArrivedDb(orderNumber) : pickupArrivalSeenDb(orderNumber),
      );
      return true;
    },
    [orders, saveLive],
  );
  const sayArrived = useCallback(
    (orderNumber: string) => markArrival(orderNumber, "arrivedAt"),
    [markArrival],
  );
  const seeArrival = useCallback(
    (orderNumber: string) => markArrival(orderNumber, "arrivalSeenAt"),
    [markArrival],
  );

  /**
   * The customer's notices for the step the order reached (Pronto creates none), on this
   * device; on the others they come from the banco (save_order keeps them, Etapa 56).
   */
  const addNotices = useCallback((moved: Order) => {
    const created = stepNotices(moved);
    if (created.length === 0) return;
    setState((current) => ({
      ...current,
      notices: [
        ...created,
        ...current.notices.filter((item) => !created.some((n) => n.id === item.id)),
      ],
      unread: [...created.map((item) => item.id), ...current.unread],
    }));
  }, []);

  const moveOrder = useCallback(
    (
      orderNumber: string,
      to: OrderStatus,
      extra: {
        courier?: Courier;
        reason?: string;
        code?: string;
        noCodeReason?: string;
        called?: Called;
      } = {},
    ) => {
      const moved = updateOrder(
        orderNumber,
        (order) =>
          moveOrderRule(order, to, "loja", clockNow(), {
            ...extra,
            minutes: getStore(order.storeSlug)?.minutes ?? 0,
            // Etapa 29: the value of the delivery for the courier is frozen when it goes out.
            courierCents: courierValueCents(order, getStore(order.storeSlug)),
          }),
        "loja",
        extra.code ?? null,
        true,
      );
      if (!moved) return false;
      addNotices(moved);
      return true;
    },
    [updateOrder, addNotices],
  );

  const callOrder = useCallback(
    (orderNumber: string, called: Called) => {
      const before = orders.find((item) => item.number === orderNumber);
      const changed = updateOrder(orderNumber, (order) => callAgain(order, called), "loja");
      // Etapa 96 (plano do aviso do entregador): the same couriers again: the banco sees no change,
      // so the function "avisos" sends the chamado again. Changing who, the banco sends it.
      if (before && changed && callsTheSameAgain(before, changed)) {
        void callCouriersAgainDb(orderNumber);
      }
      return changed !== null;
    },
    [orders, updateOrder],
  );

  const rate = useCallback(
    (orderNumber: string, given: Partial<Record<RatingKind, RatingDraft>>) => {
      if ("cliente-loja" in given) ratingsChanged.current = true;
      return (
        updateOrder(
          orderNumber,
          (order) => rateOrder(order, given, clockNow(), getStore(order.storeSlug)),
          "loja-entregador" in given
            ? "loja"
            : "entregador-loja" in given
              ? "entregador"
              : "cliente",
        ) !== null
      );
    },
    [updateOrder],
  );

  const removeRating = useCallback(
    (orderNumber: string, kind: RatingKind, reason: string) => {
      if (kind === "cliente-loja") ratingsChanged.current = true;
      return (
        updateOrder(orderNumber, (order) => removeRatingRule(order, kind, reason), "dono") !== null
      );
    },
    [updateOrder],
  );

  const restoreRating = useCallback(
    (orderNumber: string, kind: RatingKind) => {
      if (kind === "cliente-loja") ratingsChanged.current = true;
      return updateOrder(orderNumber, (order) => restoreRatingRule(order, kind), "dono") !== null;
    },
    [updateOrder],
  );

  const reportProblem = useCallback(
    (orderNumber: string, problem: Pick<Problem, "reason" | "text" | "photo">) => {
      const report = newProblemRule(problem, clockNow());
      const orders = state.orders.map((order) =>
        order.number === orderNumber ? { ...order, problem: report } : order,
      );
      // A photo that does not fit on the device does not go in (seção 8, Fotos).
      if (report.photo && !stateFits({ ...state, orders })) return false;
      return (
        updateOrder(orderNumber, (order) => ({ ...order, problem: report }), "cliente") !== null
      );
    },
    [state, updateOrder],
  );

  const answerProblem = useCallback(
    (orderNumber: string, text: string) => {
      const answered = updateOrder(orderNumber, (order) => answerProblemRule(order, text), "dono");
      const notice = answered ? answerNoticeRule(answered, clockNow()) : null;
      if (!notice) return false;
      saveLive(() => addNoticesDb(orderNumber, [notice], "dono"));
      setState((current) => ({
        ...current,
        notices: [notice, ...current.notices.filter((item) => item.id !== notice.id)],
        unread: [notice.id, ...current.unread.filter((id) => id !== notice.id)],
      }));
      return true;
    },
    [updateOrder, saveLive],
  );

  const sendMessage = useCallback(
    (orderNumber: string, from: ChatSide, text: string) => {
      const order = orders.find((item) => item.number === orderNumber);
      if (!order) return false;
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const next = sendMessageRule(chats, order, from, text, clockTime(clockNow()), id);
      const sent = next?.[orderNumber]?.at(-1);
      if (!next || !sent) return false;
      // The customer gets a notice when the store writes.
      const notice =
        from === "loja"
          ? messageNotice(orderNumber, getStore(order.storeSlug)?.name ?? "a loja", sent)
          : null;
      setState((current) => ({
        ...current,
        chats: next,
        ...(notice
          ? { notices: [notice, ...current.notices], unread: [notice.id, ...current.unread] }
          : {}),
      }));
      // Etapa 51: the message goes to the banco; the store's message also notifies the customer.
      saveLive(async () => {
        if (!(await sendMessageDb(orderNumber, sent))) return false;
        return notice ? addNoticesDb(orderNumber, [notice], "loja") : true;
      });
      return true;
    },
    [orders, chats, saveLive],
  );

  // Etapa 50: each change of a store or an item is saved in the banco, by the conta de loja
  // that owns the store or, for the Situação da loja and the cobrança, by the dono.
  useEffect(() => {
    if (!ready || !synced.current || synced.current === savedCatalog) return;
    const rows = changedRows(synced.current, savedCatalog);
    const before = new Map(catalogRows(synced.current).stores.map((row) => [row.slug, row]));
    synced.current = savedCatalog;
    if (noChanges(rows)) return;
    const ownsIt = (slug: string) => {
      const store = getStore(slug, savedCatalog);
      return storeSignedIn && !!store && sameEmail(store.ownerEmail, storeProfile.email);
    };
    const areaOf = (slug: string): SupabaseArea => {
      const store = getStore(slug, savedCatalog);
      if (storeSignedIn && store && sameEmail(store.ownerEmail, storeProfile.email)) return "loja";
      return ownerSignedIn ? "dono" : "loja";
    };
    const byArea = new Map<SupabaseArea, CatalogRows>();
    const rowsOf = (area: SupabaseArea) => {
      const found = byArea.get(area) ?? { stores: [], items: [] };
      byArea.set(area, found);
      return found;
    };
    for (const row of rows.stores) {
      rowsOf(storeSaveArea(before.get(row.slug), row, ownsIt(row.slug), ownerSignedIn)).stores.push(
        row,
      );
    }
    for (const row of rows.items) rowsOf(areaOf(row.store_slug)).items.push(row);
    // Polimento 75: os ingredientes da cozinha go only with the conta de loja of the store.
    for (const row of rows.kitchen ?? []) {
      if (areaOf(row.store_slug) !== "loja") continue;
      const part = rowsOf("loja");
      part.kitchen = [...(part.kitchen ?? []), row];
    }
    // Etapa 98: the stores the banco has already; a store out of them is new.
    const known = new Set(before.keys());
    for (const [area, part] of byArea) {
      saving.current += 1;
      persist(() =>
        saveCatalogDb(part, area, known).finally(() => {
          saving.current -= 1;
        }),
      );
    }
  }, [ready, savedCatalog, storeSignedIn, storeProfile.email, ownerSignedIn, persist]);

  const enterWith = useCallback((area: SupabaseArea, result: AuthResult) => {
    if ("error" in result) return result.error;
    // Etapa 107: the account waits for the e-mail link; the screen says so.
    if ("confirm" in result) return CHECK_EMAIL;
    setState((current) => withAccount(current, area, result.account));
    // Polimento 66: entering with the app open also learns the phone already confirmed (before,
    // it kept the "none" of the opening and asked a code that the banco never sends again).
    setConfirmedPhones((now) => ({ ...now, [area]: result.account.confirmedPhone }));
    return null;
  }, []);

  const chooseAddress = useCallback(
    (id: string) => setState((current) => ({ ...current, addressId: id })),
    [],
  );
  const saveAddress = useCallback(
    (saved: Address) => {
      const next = addresses.some((item) => item.id === saved.id)
        ? addresses.map((item) => (item.id === saved.id ? saved : item))
        : [...addresses, saved];
      setState((current) => ({
        ...current,
        addresses: next,
        addressId: current.addressId ?? saved.id,
      }));
      if (signedIn) persist(() => saveAddressesDb(next));
    },
    [addresses, signedIn, persist],
  );
  const removeAddress = useCallback(
    (id: string) => {
      const left = addresses.filter((item) => item.id !== id);
      setState((current) => ({
        ...current,
        addresses: left,
        addressId: current.addressId === id ? (left[0]?.id ?? null) : current.addressId,
      }));
      if (signedIn) persist(() => saveAddressesDb(left));
    },
    [addresses, signedIn, persist],
  );
  const setPickup = useCallback(
    (on: boolean) => setState((current) => ({ ...current, pickup: on })),
    [],
  );

  const setPayment = useCallback(
    (next: Payment) => setState((current) => ({ ...current, payment: next })),
    [],
  );

  const unseenMessages = useCallback(
    (orderNumber: string, side: ChatSide) => unseenCount(chats, chatSeen, orderNumber, side),
    [chats, chatSeen],
  );
  const markChatSeen = useCallback(
    (orderNumber: string, side: ChatSide) => {
      // Etapa 51: the message notices read here are read in the banco too.
      if (side === "cliente" && signedIn) {
        const ids = notices
          .filter((notice) => isMessageNotice(notice, orderNumber) && unread.includes(notice.id))
          .map((notice) => notice.id);
        if (ids.length > 0) void markNoticesReadDb(ids).catch(() => false);
      }
      // Etapa 54: saved in the banco by the side that read. Only reading: a failure shows no
      // message (the next opening saves it again).
      const seenNow = markSeen(chats, chatSeen, orderNumber, side);
      const count = seenNow[orderNumber]?.[side];
      if (seenNow !== chatSeen && count !== undefined) {
        liveSaving.current += 1;
        liveChanges.current += 1;
        void saveChatSeenDb(orderNumber, side, count)
          .catch(() => false)
          .then(() => {
            liveSaving.current -= 1;
          });
      }
      setState((current) => {
        const nextSeen = markSeen(current.chats, current.chatSeen, orderNumber, side);
        const messageIds =
          side === "cliente"
            ? current.notices
                .filter((notice) => isMessageNotice(notice, orderNumber))
                .map((notice) => notice.id)
            : [];
        const nextUnread = current.unread.filter((id) => !messageIds.includes(id));
        if (nextSeen === current.chatSeen && nextUnread.length === current.unread.length) {
          return current;
        }
        return { ...current, chatSeen: nextSeen, unread: nextUnread };
      });
    },
    [signedIn, notices, unread, chats, chatSeen],
  );

  const markRead = useCallback(
    (id: string) => {
      setState((current) => ({
        ...current,
        unread: current.unread.filter((item) => item !== id),
      }));
      if (signedIn && unread.includes(id)) void markNoticesReadDb([id]).catch(() => false);
    },
    [signedIn, unread],
  );
  // Etapa 112 (docs/plano-cidades.md, D3): "O Zupz chegou na sua cidade" lives on the device and
  // joins the notices of the banco in the sininho.
  const cityNoticesNow = cities.notices;
  const readCityNotice = cities.readNotice;
  const allNotices = useMemo(
    () => (cityNoticesNow.length > 0 ? [...cityNoticesNow, ...notices] : notices),
    [cityNoticesNow, notices],
  );
  const allUnread = useMemo(() => {
    const fresh = cityNoticesNow.filter((one) => one.unread).map((one) => one.id);
    return fresh.length > 0 ? [...fresh, ...unread] : unread;
  }, [cityNoticesNow, unread]);
  const markAnyRead = useCallback(
    (id: string) => {
      if (!readCityNotice(id)) markRead(id);
    },
    [readCityNotice, markRead],
  );
  const clearCityNotices = cities.clearNotices;
  const clearNotices = useCallback(async () => {
    if (signedIn && !(await clearNoticesDb().catch(() => false))) return false;
    setState((current) => {
      const gone = new Set(current.notices.map((notice) => notice.id));
      return {
        ...current,
        notices: [],
        unread: current.unread.filter((id) => !gone.has(id)),
      };
    });
    clearCityNotices();
    return true;
  }, [signedIn, clearCityNotices]);
  const rememberSearch = useCallback((term: string) => {
    const text = term.trim();
    if (!text) return;
    setState((current) => ({
      ...current,
      recentSearches: [
        text,
        ...current.recentSearches.filter((item) => item.toLowerCase() !== text.toLowerCase()),
      ].slice(0, 5),
    }));
  }, []);

  const signIn = useCallback(
    async (email: string, password: string, robot?: RobotToken) =>
      enterWith("cliente", await signInArea("cliente", email, password, robot)),
    [enterWith],
  );
  const signInWithGoogle = useCallback((back: string) => startGoogle(back), []);
  const finishGoogleSignIn = useCallback(
    async (hash: string) =>
      enterWith("cliente", await finishGoogle(hash, currentBanco().ownerEmail)),
    [enterWith],
  );
  const signUp = useCallback(
    async (next: Profile, password: string, robot?: RobotToken) =>
      enterWith(
        "cliente",
        await signUpArea("cliente", next, password, { phoneTaken: COURIER_PHONE_TAKEN }, robot),
      ),
    [enterWith],
  );
  const signOut = useCallback(() => {
    setState((current) => ({ ...current, signedIn: false }));
    // Ajuste dos avisos (fonte da verdade 7.283): this phone stops getting the avisos of the
    // account it left. Its line goes first, while the account is still inside (the banco asks).
    void leavePush("cliente").then(() => signOutArea("cliente"));
  }, []);
  const deleteAccount = useCallback(async () => {
    if (!canDeleteAccount(orders)) return false;
    if (!(await deleteAccountDb("cliente"))) return false;
    setState((current) => ({
      ...current,
      signedIn: false,
      profile: emptyProfile,
      addresses: [],
      addressId: null,
      favorites: [],
      cart: emptyCart,
      notes: {},
      split: noSplit,
      notices: [],
      unread: [],
      orders: ordersAfterDelete(current.orders),
      customerWhatsapp: false,
    }));
    return true;
  }, [orders]);
  const saveProfile = useCallback(
    (next: Profile) => {
      setState((current) => ({ ...current, profile: cleanProfile(next) }));
      if (signedIn) persist(() => saveProfileDb("cliente", next));
    },
    [signedIn, persist],
  );
  const toggleFavorite = useCallback(
    (storeSlug: string) => {
      const on = !favorites.includes(storeSlug);
      setState((current) => ({
        ...current,
        favorites: current.favorites.includes(storeSlug)
          ? current.favorites.filter((slug) => slug !== storeSlug)
          : [...current.favorites, storeSlug],
      }));
      if (signedIn) persist(() => saveFavoriteDb(storeSlug, on));
    },
    [favorites, signedIn, persist],
  );

  const addFriend = useCallback(
    (name: string) => {
      const problem = friendNameProblem(split, name);
      if (problem) return problem;
      const id = `amigo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      setState((current) => ({ ...current, split: addFriendRule(current.split, name, id) }));
      return null;
    },
    [split],
  );
  const removeFriend = useCallback((friendId: string) => {
    setState((current) => ({ ...current, split: removeFriendRule(current.split, friendId) }));
  }, []);
  const setFriendUnits = useCallback((itemId: string, friendId: string, qty: number) => {
    setState((current) => ({
      ...current,
      split: setFriendUnitsRule(current.split, current.cart, itemId, friendId, qty),
    }));
  }, []);
  // Polimento 67: picking up at the store, no delivery to divide. Etapa 112: the same bairro as the
  // bag (the fee of the bairro only counts in the store's city).
  const setFriendPaid = useCallback(
    (friendId: string, paid: boolean) => {
      setState((current) => ({
        ...current,
        split: setFriendPaidRule(current.split, current.cart, friendId, paid, district),
      }));
    },
    [district],
  );
  const clearSplit = useCallback(() => {
    setState((current) => ({ ...current, split: noSplit }));
  }, []);

  // Store changes start from the saved catalog, never from the one with the ratings worked out.
  const changeCatalog = useCallback((change: (current: Catalog) => Catalog) => {
    setState((current) => ({ ...current, catalog: change(current.catalog) }));
  }, []);
  const setStoreOpen = useCallback(
    (slug: string, open: boolean) =>
      changeCatalog((current) => setStoreOpenRule(current, slug, open)),
    [changeCatalog],
  );
  const moveStoreStatus = useCallback(
    (slug: string, to: StoreStatus, by: "dono" | "loja", reason = "") => {
      const next = moveStoreStatusRule(savedCatalog, slug, to, by, reason);
      if (!next) return false;
      changeCatalog(() => next);
      return true;
    },
    [savedCatalog, changeCatalog],
  );
  const isOwner = ownerSignedIn;
  const ownerSignIn = useCallback(
    async (email: string, password: string, robot?: RobotToken) =>
      enterWith("dono", await signInOwner(email, password, robot)),
    [enterWith],
  );
  const ownerSignOut = useCallback(() => {
    setState((current) => ({ ...current, ownerSignedIn: false }));
    void signOutArea("dono");
  }, []);
  const storeSignIn = useCallback(
    async (email: string, password: string, robot?: RobotToken) =>
      enterWith("loja", await signInArea("loja", email, password, robot)),
    [enterWith],
  );
  const storeSignInWithGoogle = useCallback((back: string) => startGoogle(back, "loja"), []);
  const finishStoreGoogleSignIn = useCallback(
    async (hash: string) =>
      enterWith("loja", await finishGoogle(hash, currentBanco().ownerEmail, "loja")),
    [enterWith],
  );
  const storeSignUp = useCallback(
    async (next: Profile, password: string, robot?: RobotToken) =>
      enterWith(
        "loja",
        await signUpArea("loja", next, password, { phoneTaken: COURIER_PHONE_TAKEN }, robot),
      ),
    [enterWith],
  );
  const storeSignOut = useCallback(() => {
    setState((current) => ({ ...current, storeSignedIn: false }));
    // Ajuste dos avisos (fonte da verdade 7.283): this phone stops getting the pedidos novos of
    // the store it left. Its line goes first, while the store is still inside (the banco asks).
    void leavePush("loja").then(() => signOutArea("loja"));
  }, []);
  const saveStoreAccount = useCallback(
    (next: Profile) => {
      setState((current) => {
        const saved = saveStoreAccountRule(current.catalog, current.storeProfile, next);
        return { ...current, storeProfile: saved.profile, catalog: saved.catalog };
      });
      if (storeSignedIn) persist(() => saveProfileDb("loja", next));
    },
    [storeSignedIn, persist],
  );
  const panelStore = useCallback(
    (slug: string) => {
      const store = getStore(slug, catalog);
      return storeSignedIn && store && sameEmail(store.ownerEmail, storeProfile.email)
        ? store
        : undefined;
    },
    [catalog, storeSignedIn, storeProfile.email],
  );
  const saveStore = useCallback(
    (slug: string, form: StoreForm, couriers: Courier[]) => {
      const next = saveStoreRule(savedCatalog, slug, form, couriers);
      if (!next) return false;
      // A courier taken out of the list loses the link with the store (seção 15.8).
      const links = linksAfterStoreSave(courierApp, slug, couriers);
      setState((current) => ({
        ...current,
        catalog: next,
        courierApp: linksAfterStoreSave(current.courierApp, slug, couriers),
      }));
      saveCouriers(
        courierChanges(courierRows(courierApp, savedCatalog), courierRows(links, next)),
        "loja",
      );
      return true;
    },
    [savedCatalog, courierApp, saveCouriers],
  );

  // O app do entregador (Etapa 26): its own account and the link with the stores.
  const courierAccount = useMemo(
    () => courierAccountOf(courierApp, courierApp.session),
    [courierApp],
  );
  const phoneConfirmed = useCallback(
    (area: "cliente" | "entregador") =>
      // Until the banco answers, nothing asks for the code (the banco checks it anyway).
      confirmedPhones[area] === undefined ||
      isConfirmed(
        confirmedPhones[area],
        area === "cliente" ? profile.phone : (courierAccount?.phone ?? ""),
      ),
    [confirmedPhones, profile.phone, courierAccount],
  );
  const recheckPhone = useCallback(
    async (area: "cliente" | "entregador") => {
      const phone = area === "cliente" ? profile.phone : (courierAccount?.phone ?? "");
      const confirmed = await confirmedPhoneDb(area).catch(() => undefined);
      // Sem internet: what the app already knows stays.
      if (confirmed === undefined) return false;
      setConfirmedPhones((now) => ({ ...now, [area]: confirmed }));
      return isConfirmed(confirmed, phone);
    },
    [profile.phone, courierAccount],
  );
  // When the phone does not look confirmed, the banco is asked once more for that phone, so the
  // code is not asked again for a phone confirmed in the other area.
  const rechecked = useRef(new Set<string>());
  useEffect(() => {
    for (const area of ["cliente", "entregador"] as const) {
      if (phoneConfirmed(area)) continue;
      const phone = area === "cliente" ? profile.phone : (courierAccount?.phone ?? "");
      const key = `${area}:${phoneDigits(phone)}`;
      if (!phoneDigits(phone) || rechecked.current.has(key)) continue;
      rechecked.current.add(key);
      void recheckPhone(area);
    }
  }, [phoneConfirmed, recheckPhone, profile.phone, courierAccount]);
  const setCourierApp = useCallback(
    (next: { couriers: Couriers; catalog?: Catalog } | null, area: SupabaseArea) => {
      if (!next) return false;
      setState((current) => ({
        ...current,
        courierApp: next.couriers,
        catalog: next.catalog ?? current.catalog,
      }));
      // Etapa 52: saved in the banco by the store or by the courier.
      saveCouriers(
        courierChanges(
          courierRows(courierApp, savedCatalog),
          courierRows(next.couriers, next.catalog ?? savedCatalog),
        ),
        area,
      );
      return true;
    },
    [courierApp, savedCatalog, saveCouriers],
  );
  const courierSignIn = useCallback(
    async (email: string, password: string, robot?: RobotToken) =>
      enterWith("entregador", await signInCourierDb(email, password, NO_COURIER_ACCOUNT, robot)),
    [enterWith],
  );
  const courierSignInWithGoogle = useCallback(
    (back: string) => startGoogle(back, "entregador"),
    [],
  );
  const finishCourierGoogleSignIn = useCallback(
    async (hash: string) => {
      const result = await finishCourierGoogle(hash, currentBanco().ownerEmail);
      return "missing" in result ? { missing: result.missing } : enterWith("entregador", result);
    },
    [enterWith],
  );
  const completeCourierGoogleSignIn = useCallback(
    async (form: { name: string; phone: string }) =>
      enterWith(
        "entregador",
        await completeCourierGoogle(form, { phoneTaken: COURIER_PHONE_TAKEN }),
      ),
    [enterWith],
  );
  const courierSignUp = useCallback(
    async (profile: Profile, password: string, robot?: RobotToken) =>
      enterWith(
        "entregador",
        await signUpArea(
          "entregador",
          profile,
          password,
          { phoneTaken: COURIER_PHONE_TAKEN },
          robot,
        ),
      ),
    [enterWith],
  );
  const courierSignOut = useCallback(() => {
    setState((current) => ({ ...current, courierApp: signOutCourier(current.courierApp) }));
    // Etapa 95 (plano do aviso do entregador): this phone stops getting the calls of the account
    // it left. Its line goes first, while he is still inside (the banco asks for it).
    void leaveCourierPush().then(() => signOutArea("entregador"));
  }, []);
  const saveCourierAccount = useCallback(
    (profile: Profile) => {
      const result = saveCourier(courierApp, savedCatalog, profile);
      const saved = result && courierAccountOf(result.couriers, result.couriers.session);
      if (!result || !saved) return false;
      setState((current) => ({
        ...current,
        courierApp: result.couriers,
        catalog: result.catalog,
      }));
      // With a new phone, the rows of the old one go first, then the account, then the rows of
      // the new one (each courier changes only the rows of his own phone).
      const changes = courierChanges(
        courierRows(courierApp, savedCatalog),
        courierRows(result.couriers, result.catalog),
      );
      saveLive(
        async () =>
          (await saveCouriersDb(changes, "entregador", "deletes")) &&
          (await saveProfileDb("entregador", profile)) &&
          (await saveCourierDb(saved)) &&
          saveCouriersDb(changes, "entregador", "upserts"),
      );
      return true;
    },
    [courierApp, savedCatalog, saveLive],
  );
  const deleteCourierAccount = useCallback(async () => {
    // Etapa 80: the photos go first (the folder is his; the account goes after).
    if (!(await removeAllMyCourierPhotos())) return false;
    if (!(await deleteAccountDb("entregador"))) return false;
    setState((current) => ({ ...current, courierApp: deleteCourier(current.courierApp) }));
    // The banco already took out his avisos; the next account of this phone starts from nothing.
    forgetCourierPush();
    return true;
  }, []);
  const acceptInvite = useCallback(
    (slug: string) => setCourierApp(acceptInviteRule(courierApp, savedCatalog, slug), "entregador"),
    [courierApp, savedCatalog, setCourierApp],
  );
  const refuseInvite = useCallback(
    (slug: string) =>
      setCourierApp(only(refuseInviteRule(courierApp, savedCatalog, slug)), "entregador"),
    [courierApp, savedCatalog, setCourierApp],
  );
  const leaveStore = useCallback(
    (slug: string) => setCourierApp(leaveStoreRule(courierApp, savedCatalog, slug), "entregador"),
    [courierApp, savedCatalog, setCourierApp],
  );
  const requestStore = useCallback(
    (slug: string) =>
      setCourierApp(
        only(
          requestStoreRule(courierApp, savedCatalog, slug, (store) =>
            storeShows(store, savedCatalog),
          ),
        ),
        "entregador",
      ),
    [courierApp, savedCatalog, setCourierApp],
  );
  const cancelRequest = useCallback(
    (slug: string) => setCourierApp(only(cancelRequestRule(courierApp, slug)), "entregador"),
    [courierApp, setCourierApp],
  );
  const approveCourierRequest = useCallback(
    (slug: string, phone: string) =>
      setCourierApp(approveRequestRule(courierApp, savedCatalog, slug, phone), "loja"),
    [courierApp, savedCatalog, setCourierApp],
  );
  const refuseCourierRequest = useCallback(
    (slug: string, phone: string) =>
      setCourierApp(only(refuseRequestRule(courierApp, slug, phone)), "loja"),
    [courierApp, setCourierApp],
  );

  const saveCourierSwitches = useCallback(
    (next: Couriers) => {
      const account = courierAccountOf(next, next.session);
      if (account) persist(() => saveCourierDb(account));
    },
    [persist],
  );
  const setCourierAvailable = useCallback(
    (available: boolean) => {
      const next = setAvailable(courierApp, available);
      setState((current) => ({
        ...current,
        courierApp: setAvailable(current.courierApp, available),
      }));
      saveCourierSwitches(next);
    },
    [courierApp, saveCourierSwitches],
  );

  const setCourierScreenOn = useCallback(
    (screenOn: boolean) => {
      const next = setScreenOn(courierApp, screenOn);
      setState((current) => ({
        ...current,
        courierApp: setScreenOn(current.courierApp, screenOn),
      }));
      saveCourierSwitches(next);
    },
    [courierApp, saveCourierSwitches],
  );

  const pickUpOrder = useCallback(
    (orderNumber: string) => {
      const order = orders.find((item) => item.number === orderNumber);
      if (!order || !courierAccount) return false;
      const result = pickUpRule(courierApp, savedCatalog, order, courierAccount, clockNow());
      if (result === null) return false;
      if (typeof result === "string") return result;
      setState((current) => ({
        ...current,
        orders: current.orders.map((item) => (item.number === orderNumber ? result : item)),
      }));
      // Etapa 52: whoever takes it first keeps it; the banco says who was first.
      saveLive(
        () => saveOrderDb(order, result, "entregador", null, stepNotices(result)),
        TAKEN_BY_OTHER,
      );
      addNotices(result);
      return true;
    },
    [orders, courierAccount, courierApp, savedCatalog, addNotices, saveLive],
  );
  const acceptOrder = useCallback(
    (orderNumber: string) => {
      const order = orders.find((item) => item.number === orderNumber);
      if (!order || !courierAccount) return false;
      const result = acceptRule(courierApp, savedCatalog, order, courierAccount, clockNow());
      if (result === null) return false;
      if (typeof result === "string") return result;
      setState((current) => ({
        ...current,
        orders: current.orders.map((item) => (item.number === orderNumber ? result : item)),
      }));
      // Etapa 117: whoever accepts first keeps the corrida; the banco says who was first.
      saveLive(() => saveOrderDb(order, result, "entregador"), ACCEPTED_BY_OTHER);
      return true;
    },
    [orders, courierAccount, courierApp, savedCatalog, saveLive],
  );
  const declineOrder = useCallback(
    (orderNumber: string) => {
      if (!courierAccount) return false;
      const changed = updateOrder(
        orderNumber,
        (order) => declineRule(courierApp, savedCatalog, order, courierAccount, clockNow()),
        "entregador",
      );
      return changed !== null;
    },
    [courierAccount, courierApp, savedCatalog, updateOrder],
  );
  const courierArrive = useCallback(
    (orderNumber: string) => {
      if (!courierAccount) return false;
      const moved = updateOrder(
        orderNumber,
        (order) => arriveRule(order, courierAccount, clockNow()),
        "entregador",
        null,
        true,
      );
      if (moved) addNotices(moved);
      return moved !== null;
    },
    [courierAccount, updateOrder, addNotices],
  );

  const courierDeliver = useCallback(
    (orderNumber: string, code: string) => {
      if (!courierAccount) return false;
      const moved = updateOrder(
        orderNumber,
        (order) => deliverRule(order, courierAccount, code, clockNow()),
        "entregador",
        code,
        true,
      );
      if (moved) addNotices(moved);
      return moved !== null;
    },
    [courierAccount, updateOrder, addNotices],
  );

  const markCourierPaid = useCallback(
    (slug: string, phone: string, way: PayWay) =>
      setCourierApp(
        only(markPaidRule(courierApp, orders, savedCatalog, slug, phone, way, clockNow())),
        "loja",
      ),
    [courierApp, orders, savedCatalog, setCourierApp],
  );

  const undoCourierPayment = useCallback(
    (id: string) => setCourierApp(only(undoPaymentRule(courierApp, id)), "loja"),
    [courierApp, setCourierApp],
  );

  const saveStoreProfile = useCallback(
    (slug: string, form: ProfileForm): PhotoSave => {
      const next = saveStoreProfileRule(state.catalog, slug, form);
      if (!next) return { ok: false, error: null };
      if (!catalogFits(state, next)) return { ok: false, error: NO_ROOM };
      changeCatalog(() => next);
      return { ok: true, id: slug };
    },
    [state, changeCatalog],
  );
  const saveStorePlace = useCallback(
    (slug: string, form: PlaceForm) => {
      const next = saveStorePlaceRule(savedCatalog, slug, form);
      if (!next) return false;
      changeCatalog(() => next);
      return true;
    },
    [savedCatalog, changeCatalog],
  );
  const saveStoreHours = useCallback(
    (slug: string, week: WeekHours) => {
      const next = saveStoreHoursRule(savedCatalog, slug, week);
      if (!next) return false;
      changeCatalog(() => next);
      return true;
    },
    [savedCatalog, changeCatalog],
  );
  const saveStoreSections = useCallback(
    (slug: string, list: SectionEdit[]) => {
      const next = saveSectionsRule(savedCatalog, slug, list);
      if (!next) return false;
      changeCatalog(() => next);
      return true;
    },
    [savedCatalog, changeCatalog],
  );
  const createStore = useCallback(
    (form: StoreForm, place: PlaceForm) => {
      const made = createStoreRule(savedCatalog, form, place, storeProfile.email);
      if (!made) return null;
      setCurrentCatalog(made.catalog);
      changeCatalog(() => made.catalog);
      return made.slug;
    },
    [savedCatalog, changeCatalog, storeProfile.email],
  );
  const saveItem = useCallback(
    (slug: string, itemId: string | null, form: ItemForm): PhotoSave => {
      const saved = saveItemRule(state.catalog, slug, itemId, form);
      if (!saved) return { ok: false, error: null };
      if (!catalogFits(state, saved.catalog)) return { ok: false, error: NO_ROOM };
      setCurrentCatalog(saved.catalog);
      changeCatalog(() => saved.catalog);
      return { ok: true, id: saved.id };
    },
    [state, changeCatalog],
  );
  const setItemAvailable = useCallback(
    (itemId: string, available: boolean) =>
      changeCatalog((current) => setItemAvailableRule(current, itemId, available)),
    [changeCatalog],
  );
  const saveStorePayments = useCallback(
    (slug: string, payments: StorePayments) =>
      changeCatalog((current) => saveStorePaymentsRule(current, slug, payments)),
    [changeCatalog],
  );
  const saveStorePrinter = useCallback(
    (slug: string, printer: PrinterSettings) =>
      changeCatalog((current) => saveStorePrinterRule(current, slug, printer)),
    [changeCatalog],
  );
  const setNewOrderSound = useCallback(
    (slug: string, on: boolean) =>
      changeCatalog((current) => setNewOrderSoundRule(current, slug, on)),
    [changeCatalog],
  );
  const setStorePickup = useCallback(
    (slug: string, on: boolean) =>
      changeCatalog((current) => setStorePickupRule(current, slug, on)),
    [changeCatalog],
  );
  // Etapa 114: saved like the other choices of the store; Liberar and Tirar go as the dono.
  const setStoreLinkOnly = useCallback(
    (slug: string, on: boolean) =>
      changeCatalog((current) => setStoreLinkOnlyRule(current, slug, on)),
    [changeCatalog],
  );
  const setStoreLinkAllowed = useCallback(
    (slug: string, allowed: boolean) =>
      changeCatalog((current) => setStoreLinkAllowedRule(current, slug, allowed)),
    [changeCatalog],
  );
  const removeItem = useCallback(
    (itemId: string) => changeCatalog((current) => removeItemRule(current, itemId)),
    [changeCatalog],
  );

  // "Recarregar dados de teste" (Etapa 49): the example accounts in the banco de teste and every
  // example on this device. The owner stays inside; the other areas leave and enter again.
  const ownerResetDemo = useCallback(async () => {
    if (!(await reloadTestDataDb())) return false;
    await Promise.all((["cliente", "loja", "entregador"] as const).map(signOutArea));
    setPending(null);
    synced.current = null;
    setState({ ...initialState(), ownerSignedIn: true });
    void refreshCatalog();
    void refreshLive(["dono"]);
    return true;
  }, [refreshCatalog, refreshLive]);

  const closings = useMemo(
    () => closingsRule(orders, catalog, commissions, ownerSettings, clockNow(), billing),
    [orders, catalog, commissions, ownerSettings, billing],
  );
  const receiveCommission = useCallback(
    (key: string, way: CommissionWay) => {
      const closing = closings.find((one) => one.key === key);
      const next = closing && receiveClosing(commissions, closing, way, clockNow());
      if (!next) return false;
      setState((current) => ({ ...current, commissions: next }));
      // Etapa 53: saved in the banco.
      saveLive(() => saveCommissionDb(key, next[key] ?? {}, "dono"));
      return true;
    },
    [closings, commissions, saveLive],
  );
  const undoCommission = useCallback(
    (key: string) => {
      const closing = closings.find((one) => one.key === key);
      const next = closing && undoReceipt(commissions, closing);
      if (!next) return false;
      setState((current) => ({ ...current, commissions: next }));
      // Etapa 53: saved in the banco.
      saveLive(() => saveCommissionDb(key, next[key] ?? {}, "dono"));
      return true;
    },
    [closings, commissions, saveLive],
  );
  const informCommission = useCallback(
    (key: string) => {
      const closing = closings.find((one) => one.key === key);
      const next = closing && informClosingRule(commissions, closing, clockNow());
      if (!next) return false;
      setState((current) => ({ ...current, commissions: next }));
      // Etapa 53: saved in the banco.
      saveLive(() => saveCommissionDb(key, next[key] ?? {}, "loja"));
      return true;
    },
    [closings, commissions, saveLive],
  );
  const entries = useMemo(() => ledgerEntries(manualEntries, closings), [manualEntries, closings]);
  const addEntry = useCallback(
    (form: EntryForm) => {
      const id = `lanc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const entry = newEntry(form, id, clockNow());
      if (!entry) return false;
      setState((current) => ({ ...current, entries: [...current.entries, entry] }));
      saveLive(() => addEntryDb(entry));
      return true;
    },
    [saveLive],
  );
  // The received commission leaves only through Desfazer recebimento (tela 53).
  const removeEntry = useCallback(
    (id: string) => {
      if (!manualEntries.some((entry) => entry.id === id)) return false;
      setState((current) => ({
        ...current,
        entries: current.entries.filter((entry) => entry.id !== id),
      }));
      saveLive(() => removeEntryDb(id));
      return true;
    },
    [manualEntries, saveLive],
  );
  const saveOwnerSettings = useCallback(
    (form: OwnerSettings) => {
      if (Object.keys(checkSettings(form)).length > 0) return false;
      const next = cleanSettings(form);
      setState((current) => ({ ...current, ownerSettings: next }));
      saveLive(() => saveSettingsDb(next, billing));
      return true;
    },
    [billing, saveLive],
  );

  // Etapa 42: the charge of the stores (seção 16.16); the rules are in src/lib/billing.ts.
  const saveBilling = useCallback(
    (form: RuleForm, trialMonths: TrialMonths) => {
      const next = saveGeneral(billing, form, trialMonths, clockNow());
      if (!next) return false;
      setCurrentGeneral(next);
      setState((current) => ({ ...current, billing: next }));
      saveLive(() => saveSettingsDb(ownerSettings, next));
      return true;
    },
    [billing, ownerSettings, saveLive],
  );
  const saveStoreBilling = useCallback(
    (slug: string, form: StoreBillingForm) => {
      const store = getStore(slug, savedCatalog);
      const next = store ? saveStoreBillingRule(store, billing, form, clockNow()) : null;
      if (!next) return false;
      changeCatalog((current) => ({
        ...current,
        stores: current.stores.map((one) => (one.slug === slug ? { ...one, billing: next } : one)),
      }));
      return true;
    },
    [billing, savedCatalog, changeCatalog],
  );

  // Etapa 43: the base of the WhatsApp automático (seção 16.17); rules in src/lib/whatsapp.ts.
  const saveStoreWhatsapp = useCallback(
    (slug: string, whatsapp: StoreWhatsapp) =>
      changeCatalog((current) => saveStoreWhatsappRule(current, slug, whatsapp)),
    [changeCatalog],
  );
  const setCustomerWhatsapp = useCallback(
    (on: boolean) => {
      setState((current) => ({ ...current, customerWhatsapp: on }));
      if (signedIn) persist(() => saveWhatsappDb(on));
    },
    [signedIn, persist],
  );

  const value = useMemo<AppValue>(
    () => ({
      ready,
      cart,
      lines: cartLines(cart),
      // Etapa 41: the delivery fee of the chosen address's bairro.
      totals: cartTotals(cart, district),
      add,
      setQty,
      putBack,
      notes,
      setNote,
      orders,
      placeOrder,
      phoneConfirmed,
      recheckPhone,
      phoneJustConfirmed,
      testBank,
      cancelOrder,
      sayArrived,
      seeArrival,
      moveOrder,
      callOrder,
      rate,
      removeRating,
      restoreRating,
      chats,
      sendMessage,
      unseenMessages,
      markChatSeen,
      reportProblem,
      answerProblem,
      notify,
      addresses,
      address,
      chooseAddress,
      saveAddress,
      removeAddress,
      payment,
      setPayment,
      pickup,
      pickupOffered,
      setPickup,
      notices: allNotices,
      unread: allUnread,
      markRead: markAnyRead,
      clearNotices,
      cities,
      recentSearches,
      rememberSearch,
      profile,
      signedIn,
      signIn,
      isOwner,
      ownerSignIn,
      ownerSignOut,
      storeProfile,
      storeSignedIn,
      storeSignIn,
      storeSignInWithGoogle,
      finishStoreGoogleSignIn,
      storeSignUp,
      storeSignOut,
      saveStoreAccount,
      panelStore,
      courierApp,
      courierAccount,
      courierSignIn,
      courierSignInWithGoogle,
      finishCourierGoogleSignIn,
      completeCourierGoogleSignIn,
      courierSignUp,
      courierSignOut,
      saveCourierAccount,
      deleteCourierAccount,
      acceptInvite,
      refuseInvite,
      leaveStore,
      requestStore,
      cancelRequest,
      approveCourierRequest,
      refuseCourierRequest,
      setCourierAvailable,
      setCourierScreenOn,
      pickUpOrder,
      acceptOrder,
      declineOrder,
      courierArrive,
      courierDeliver,
      markCourierPaid,
      undoCourierPayment,
      signInWithGoogle,
      finishGoogleSignIn,
      signUp,
      signOut,
      deleteAccount,
      saveProfile,
      favorites,
      toggleFavorite,
      catalog,
      setStoreOpen,
      moveStoreStatus,
      saveStore,
      saveStoreProfile,
      saveStorePlace,
      saveStoreHours,
      createStore,
      saveItem,
      saveStoreSections,
      setItemAvailable,
      removeItem,
      saveStorePayments,
      saveStorePrinter,
      setNewOrderSound,
      setStorePickup,
      setStoreLinkOnly,
      setStoreLinkAllowed,
      split,
      shares: splitShares(cart, split, district),
      addFriend,
      removeFriend,
      setFriendUnits,
      setFriendPaid,
      clearSplit,
      ownerResetDemo,
      closings,
      receiveCommission,
      undoCommission,
      informCommission,
      ownerSettings,
      saveOwnerSettings,
      billing,
      saveBilling,
      saveStoreBilling,
      saveStoreWhatsapp,
      customerWhatsapp,
      setCustomerWhatsapp,
      entries,
      addEntry,
      removeEntry,
    }),
    [
      ready,
      cart,
      district,
      add,
      setQty,
      putBack,
      notes,
      setNote,
      orders,
      placeOrder,
      phoneConfirmed,
      recheckPhone,
      phoneJustConfirmed,
      testBank,
      cancelOrder,
      sayArrived,
      seeArrival,
      moveOrder,
      callOrder,
      rate,
      removeRating,
      restoreRating,
      chats,
      sendMessage,
      unseenMessages,
      markChatSeen,
      reportProblem,
      answerProblem,
      notify,
      addresses,
      address,
      chooseAddress,
      saveAddress,
      removeAddress,
      payment,
      setPayment,
      pickup,
      pickupOffered,
      setPickup,
      allNotices,
      allUnread,
      markAnyRead,
      clearNotices,
      cities,
      recentSearches,
      rememberSearch,
      profile,
      signedIn,
      signIn,
      isOwner,
      ownerSignIn,
      ownerSignOut,
      storeProfile,
      storeSignedIn,
      storeSignIn,
      storeSignInWithGoogle,
      finishStoreGoogleSignIn,
      storeSignUp,
      storeSignOut,
      saveStoreAccount,
      panelStore,
      courierApp,
      courierAccount,
      courierSignIn,
      courierSignInWithGoogle,
      finishCourierGoogleSignIn,
      completeCourierGoogleSignIn,
      courierSignUp,
      courierSignOut,
      saveCourierAccount,
      deleteCourierAccount,
      acceptInvite,
      refuseInvite,
      leaveStore,
      requestStore,
      cancelRequest,
      approveCourierRequest,
      refuseCourierRequest,
      setCourierAvailable,
      setCourierScreenOn,
      pickUpOrder,
      acceptOrder,
      declineOrder,
      courierArrive,
      courierDeliver,
      markCourierPaid,
      undoCourierPayment,
      signInWithGoogle,
      finishGoogleSignIn,
      signUp,
      signOut,
      deleteAccount,
      saveProfile,
      favorites,
      toggleFavorite,
      catalog,
      setStoreOpen,
      moveStoreStatus,
      saveStore,
      saveStoreProfile,
      saveStorePlace,
      saveStoreHours,
      createStore,
      saveItem,
      saveStoreSections,
      setItemAvailable,
      removeItem,
      saveStorePayments,
      saveStorePrinter,
      setNewOrderSound,
      setStorePickup,
      setStoreLinkOnly,
      setStoreLinkAllowed,
      split,
      addFriend,
      removeFriend,
      setFriendUnits,
      setFriendPaid,
      clearSplit,
      ownerResetDemo,
      closings,
      receiveCommission,
      undoCommission,
      informCommission,
      ownerSettings,
      saveOwnerSettings,
      billing,
      saveBilling,
      saveStoreBilling,
      saveStoreWhatsapp,
      customerWhatsapp,
      setCustomerWhatsapp,
      entries,
      addEntry,
      removeEntry,
    ],
  );

  const currentStore = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  const pendingItem = pending?.entries[0]
    ? getItem(lineItemId(pending.entries[0].itemId))
    : undefined;
  const nextStore = pendingItem ? getStore(pendingItem.storeSlug) : undefined;

  return (
    <AppContext.Provider value={value}>
      {started ? children : offline && ready ? <NoConnection onRetry={retry} /> : <Loading />}
      {started && offline && (
        <div
          role="alert"
          className="fixed inset-x-0 top-[env(safe-area-inset-top)] z-50 mx-auto flex w-full max-w-[480px] items-center gap-3 bg-foreground px-5 py-3 text-background lg:max-w-[720px] lg:rounded-b-2xl"
        >
          <WifiOff className="size-5 shrink-0" strokeWidth={2} />
          <span className="flex-1 text-[15px] font-semibold">Sem internet</span>
          <button
            type="button"
            onClick={retry}
            className="h-10 rounded-full bg-background px-4 text-[15px] font-bold text-foreground"
          >
            Tentar de novo
          </button>
        </div>
      )}

      <AlertDialog open={noticeOpen} onOpenChange={setNoticeOpen}>
        <AlertDialogContent className={dialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">{notice.title}</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {notice.text}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction className={mainButtonClass}>Entendi</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <AlertDialogContent className={dialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Trocar de loja?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Sua sacola tem itens de {currentStore?.name ?? "outra loja"}. Para pedir em{" "}
              {nextStore?.name ?? "outra loja"}, a sacola atual será esvaziada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={mainButtonClass}
              onClick={() => {
                if (!pending) return;
                setState((current) => ({
                  ...current,
                  cart: replaceCart(pending.entries),
                  notes: {},
                }));
                pending.onDone?.();
              }}
            >
              Trocar de loja
            </AlertDialogAction>
            <AlertDialogCancel className={quietButtonClass}>Manter a sacola</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppContext.Provider>
  );
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}

/** Etapa 54: the first reading of the banco, on any screen. */
function Loading() {
  // Polimento 1 (pedido do dono, 23/12/2026): the store page waits with its drawing, already with
  // the cover, the logo and the name when the server read them (a link opened directly).
  const storePage = useMatch({ from: "/loja/$slug", shouldThrow: false });
  // Polimento 17: Sobre a loja waits with its drawing too.
  const aboutPage = useMatch({ from: "/loja/$slug_/sobre", shouldThrow: false });
  // Polimento 24: the item page too, with the photo and the name of the item.
  const itemPage = useMatch({ from: "/loja/$slug_/$itemId", shouldThrow: false });
  // Polimento 32: and the bag, with its drawing.
  const bagPage = useMatch({ from: "/sacola", shouldThrow: false });
  // Polimento 37: and the order page, with the number of the order and the Z.
  const orderPage = useMatch({ from: "/pedido/$numero", shouldThrow: false });
  // Polimento 47: and Pedidos, with the title, a green card and the earlier orders.
  const ordersPage = useMatch({ from: "/pedidos", shouldThrow: false });
  // Plano de polimento, Etapa T2: Início and Buscar wait with their drawing too.
  const homePage = useMatch({ from: "/", shouldThrow: false });
  const searchPage = useMatch({ from: "/buscar", shouldThrow: false });
  // Etapa T3: the other screens of the customer and the sign-in screens, with a simple drawing.
  const pathname = useLocation({ select: (location) => location.pathname });
  const sketch = sketchOf(pathname);
  if (storePage) return <StoreSkeleton store={storePage.loaderData?.store} />;
  if (itemPage) return <ItemSkeleton item={itemPage.loaderData?.item} />;
  if (bagPage) return <BagSkeleton />;
  if (orderPage) return <OrderSkeleton numero={orderPage.params.numero} />;
  if (ordersPage) return <OrdersSkeleton />;
  // Ajuste do teste no celular (a): in the store mode, they wait with the drawing of the store page.
  if (homePage) return <StoreModeSketch normal={<HomeSkeleton />} />;
  if (searchPage) return <StoreModeSketch normal={<SearchSkeleton />} />;
  // Etapa T4: the Painel da loja, the Painel da Zupt and the courier app, with their drawing.
  if (sketch?.kind === "tela" || sketch?.kind === "entrar")
    return <ScreenSkeleton sketch={sketch} />;
  if (sketch) return <AreaSkeleton sketch={sketch} />;
  if (aboutPage) {
    return (
      <AboutSkeleton
        store={aboutPage.loaderData?.store}
        preview={isPreview(aboutPage.search.previa)}
      />
    );
  }
  return (
    <div
      role="status"
      className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center justify-center bg-background px-8 text-center"
    >
      <p className="text-lg font-semibold text-muted-foreground">Carregando…</p>
    </div>
  );
}

/** Etapa 54: the banco did not answer the first time. */
function NoConnection({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center justify-center bg-background px-8 text-center">
      <WifiOff className="size-10 text-muted-foreground" strokeWidth={2} />
      <h1 className="mt-4 text-2xl font-bold">Sem internet</h1>
      <p className="mt-2 text-base text-muted-foreground">{NO_CONNECTION}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 h-12 rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
      >
        Tentar de novo
      </button>
    </div>
  );
}
