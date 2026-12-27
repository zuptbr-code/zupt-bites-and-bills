// Impressora térmica (Etapa 24, seção 14.8): the comanda, its width, without accents and the
// commands of the thermal printers (ESC/POS). Pure functions: the screens only send the result.
import { changeCents, formatBRL, formatFee, paymentLabelOf, type Payment } from "./cart";
import { getItem } from "./catalog";
import { orderDateTime } from "./finance";
import { panelWordsOf } from "./palavras";
import { chargeAtDelivery, type Order, type Place } from "./orders";
import { weightText } from "./weight";

export type PaperWidth = 58 | 80;
export type PrintMode = "janela" | "direto";

/**
 * Vias (tela 55): 1 comanda, the same comanda twice, or (Polimento 63) "Cozinha + entrega":
 * one for the kitchen, without prices, and a full one to staple to the order.
 */
export type Copies = 1 | 2 | "cozinha";

/** What the store saves on tela 55. */
export type PrinterSettings = {
  paper: PaperWidth;
  mode: PrintMode;
  copies: Copies;
  printOnAccept: boolean;
  noAccents: boolean;
  /** Polimento 75: os ingredientes de cada item na via da cozinha (off at first). */
  ingredients: boolean;
  /** Polimento 79: a frase da loja no fim da via do cliente ("" = none). */
  message: string;
  /** Polimento 80: "grande" prints every letter twice as tall (same letters per line). */
  size: LetterSize;
};

export type LetterSize = "normal" | "grande";

/** Polimento 79: the most letters of the store's frase. */
export const MESSAGE_LENGTH = 120;

/** Tela 55 starts at 58 mm, the print window, one copy and both switches off. */
export const defaultPrinter: PrinterSettings = {
  paper: 58,
  mode: "janela",
  copies: 1,
  printOnAccept: false,
  noAccents: false,
  ingredients: false,
  message: "",
  size: "normal",
};

/** A saved printer, or null when the value is missing or damaged. */
export function readPrinter(value: unknown): PrinterSettings | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<Record<keyof PrinterSettings, unknown>>;
  return {
    paper: raw.paper === 80 ? 80 : 58,
    mode: raw.mode === "direto" ? "direto" : "janela",
    copies: raw.copies === 2 || raw.copies === "cozinha" ? raw.copies : 1,
    printOnAccept: raw.printOnAccept === true,
    noAccents: raw.noAccents === true,
    ingredients: raw.ingredients === true,
    message: typeof raw.message === "string" ? raw.message.trim().slice(0, MESSAGE_LENGTH) : "",
    size: raw.size === "grande" ? "grande" : "normal",
  };
}

/** 58 mm = 32 letters per line; 80 mm = 48 letters. */
export function lineWidth(paper: PaperWidth) {
  return paper === 80 ? 48 : 32;
}

/** The text of the row in Configurações da loja. */
export function printerText(printer: PrinterSettings | null) {
  if (!printer) return "Não configurada";
  return `${printer.paper} mm, ${printer.mode === "direto" ? "ligar direto" : "janela de impressão"}`;
}

/** Signs most thermal printers do not have, swapped for plain ones. */
const plainSigns: Record<string, string> = {
  "—": "-",
  "–": "-",
  "·": "-",
  "•": "-",
  "“": '"',
  "”": '"',
  "‘": "'",
  "’": "'",
  "…": "...",
  "×": "x",
  "\u00a0": " ",
};

function plain(text: string) {
  return text.replace(/[—–·•“”‘’…×\u00a0]/g, (sign) => plainSigns[sign] ?? sign);
}

/** Imprimir sem acentos: "ã" becomes "a", "ç" becomes "c" and so on. */
export function withoutAccents(text: string) {
  return plain(text)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[º°]/g, "o")
    .replace(/ª/g, "a")
    .replace(/[^\x20-\x7e]/g, "?");
}

/** What does not fit goes to the line below; a word longer than the line is cut. */
export function wrapText(text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ").filter(Boolean)) {
    let rest = word;
    while (rest.length > width) {
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(rest.slice(0, width));
      rest = rest.slice(width);
    }
    if (!rest) continue;
    if (!line) line = rest;
    else if (line.length + 1 + rest.length <= width) line = `${line} ${rest}`;
    else {
      lines.push(line);
      line = rest;
    }
  }
  if (line || lines.length === 0) lines.push(line);
  return lines;
}

/** One line of the comanda; `big` is printed twice as wide and tall. */
export type TicketLine = { text: string; bold?: boolean; big?: boolean };

/** Everything the comanda shows, already read from the order. */
export type Ticket = {
  storeName: string;
  number: string;
  /** "19/12/2026 19:10" */
  when: string;
  customer: { name: string; phone: string };
  address: string;
  /** Polimento 63: the full address, for the via da entrega (orders placed before have none). */
  place?: Place;
  items: {
    qty: number;
    /** Etapa 46: the weight of an item sold by weight. */
    grams?: number;
    name: string;
    cents: number;
    options?: string;
    note?: string;
    /** Polimento 75: only when "Ingredientes na via da cozinha" is on. */
    ingredients?: string;
  }[];
  itemsCents: number;
  deliveryCents: number;
  totalCents: number;
  payment: Payment;
  /** What the courier charges when the order arrives (0 = "PAGO"). */
  chargeCents: number;
  /** Polimento 68: the customer picks the order up at the store (no address, no courier). */
  pickup?: true;
  /** Polimento 73: "CLIENTE NOVO: 1º pedido na loja" or "8º pedido. O último foi há 25 dias". */
  history?: string;
  /** Polimento 76: the time the store promised ("19:40"), once it accepted the order. */
  readyBy?: string;
  /** Polimento 79: a frase da loja, at the end of the via do cliente (never the kitchen's). */
  storeMessage?: string;
  /** Etapa C5: a store of Mercado, Farmácia or Pet: the first via is "SEPARAÇÃO". */
  separation?: true;
};

/** The comanda of an order. The delivery code never goes in it: only the customer knows it. */
export function ticketOf(
  order: Order,
  storeName: string,
  history?: string | null,
  /** Polimento 75: "Ingredientes na via da cozinha" is on. */
  ingredients = false,
  /** Etapa C5: the store's category (Mercado, Farmácia and Pet have no kitchen). */
  category?: string,
): Ticket {
  const kitchen = panelWordsOf(category).kitchen;
  return {
    storeName,
    number: order.number,
    when: orderDateTime(order),
    customer: { name: order.customer?.name ?? "Cliente", phone: order.customer?.phone ?? "" },
    address: order.address,
    ...(order.place ? { place: { ...order.place } } : {}),
    items: order.lines.map((line) => {
      const item = getItem(line.itemId);
      return {
        qty: line.qty,
        ...(line.grams ? { grams: line.grams } : {}),
        name: item?.name ?? "Item",
        cents: (line.unitCents ?? item?.priceCents ?? 0) * line.qty,
        ...(line.options ? { options: line.options } : {}),
        ...(line.note ? { note: line.note } : {}),
        ...(ingredients && kitchen && item?.kitchen ? { ingredients: item.kitchen } : {}),
      };
    }),
    itemsCents: order.itemsCents,
    deliveryCents: order.deliveryCents,
    totalCents: order.totalCents,
    payment: order.payment,
    chargeCents: chargeAtDelivery(order),
    ...(order.pickup ? { pickup: true as const } : {}),
    ...(history ? { history } : {}),
    ...(order.arrival ? { readyBy: order.arrival } : {}),
    ...(kitchen ? {} : { separation: true as const }),
  };
}

/**
 * Polimento 76: the line of the via da cozinha. On a pickup, the order has to be ready at the
 * time the customer was promised; on a delivery, that is the time it reaches the customer.
 */
export function readyByText(ticket: Pick<Ticket, "readyBy" | "pickup">): string | null {
  if (!ticket.readyBy) return null;
  return ticket.pickup ? `PRONTO ATÉ ${ticket.readyBy}` : `CHEGA AO CLIENTE ÀS ${ticket.readyBy}`;
}

// Money never breaks across two lines ("R$" and the value stay together).
const money = (cents: number) => formatBRL(cents).replace(" ", "\u00a0");

const center = (text: string, width: number) =>
  `${" ".repeat(Math.max(0, Math.floor((width - text.length) / 2)))}${text}`;

/** "Itens ........ R$ 52,30": the name on the left and the value on the right. */
function sides(left: string, right: string, width: number): string[] {
  const room = width - right.length - 1;
  if (room < 4) return [...wrapText(left, width), right.padStart(width)];
  const lines = wrapText(left, room);
  const last = lines.pop() ?? "";
  return [...lines, `${last.padEnd(room)} ${right}`];
}

/**
 * The comanda (seção 14.8), wrapped for the paper: the store, the order, the day and time,
 * ENTREGAR PARA, the items, the totals, the payment and, in big letters, what to charge.
 */
export function ticketLines(
  ticket: Ticket,
  paper: PaperWidth,
  noAccents = false,
  /** Polimento 63: "entrega" is the via to staple, with the full address and the reference. */
  kind: "comanda" | "entrega" = "comanda",
): TicketLine[] {
  const width = lineWidth(paper);
  const rule: TicketLine = { text: "-".repeat(width) };
  const out: TicketLine[] = [];
  const add = (text: string, style: Omit<TicketLine, "text"> = {}) => {
    for (const line of wrapText(text, style.big ? width / 2 : width))
      out.push({ text: line, ...style });
  };
  const centered = (text: string, style: Omit<TicketLine, "text"> = {}) => {
    const room = style.big ? width / 2 : width;
    for (const line of wrapText(text, room)) out.push({ text: center(line, room), ...style });
  };

  const pickup = ticket.pickup === true;
  if (kind === "entrega") {
    centered(pickup ? "VIA DA RETIRADA" : "VIA DA ENTREGA", { bold: true });
    out.push(rule);
  }
  // Polimento 68: picking up at the store, it says so in big letters, and no address.
  if (pickup) {
    centered("RETIRADA NA LOJA", { big: true, bold: true });
    out.push(rule);
  }
  centered(ticket.storeName, { bold: true });
  centered(`Pedido ${ticket.number}`, { bold: true });
  centered(ticket.when);
  out.push(rule);
  add(pickup ? "CLIENTE" : "ENTREGAR PARA", { bold: true });
  add(ticket.customer.name);
  if (ticket.customer.phone) add(ticket.customer.phone);
  if (ticket.history) add(ticket.history, { bold: true });
  if (pickup) {
    add("Vem buscar na loja. Confira o código do pedido.");
  } else if (kind === "entrega" && ticket.place) {
    for (const line of fullAddress(ticket.place)) add(line);
  } else add(ticket.address);
  out.push(rule);
  for (const item of ticket.items) {
    for (const text of sides(
      `${item.grams ? weightText(item.grams) : `${item.qty}x`} ${item.name}`,
      money(item.cents),
      width,
    )) {
      out.push({ text });
    }
    // Etapa 40: each option on its own line, under the item.
    for (const part of item.options ? item.options.split(" · ") : []) {
      for (const text of wrapText(part, width - 2)) out.push({ text: `  ${text}` });
    }
    if (item.note) {
      for (const text of wrapText(`Obs.: ${item.note}`, width - 2)) out.push({ text: `  ${text}` });
    }
    // Polimento 75: with 1 via (or 2 iguais) the comanda also goes to the kitchen.
    if (item.ingredients && kind === "comanda") {
      for (const text of wrapText(`Ingredientes: ${item.ingredients}`, width - 2)) {
        out.push({ text: `  ${text}` });
      }
    }
  }
  out.push(rule);
  for (const text of sides("Itens", money(ticket.itemsCents), width)) out.push({ text });
  if (!pickup) {
    for (const text of sides("Taxa de entrega", formatFee(ticket.deliveryCents), width)) {
      out.push({ text });
    }
  }
  for (const text of sides("Total", money(ticket.totalCents), width))
    out.push({ text, bold: true });
  out.push(rule);
  // Polimento 78: on a pickup, "Pix na retirada" (as the bag says, Polimento 70).
  add(`Pagamento: ${paymentLabelOf(ticket.payment.method, pickup)}`);
  if (ticket.payment.method === "dinheiro" && ticket.payment.cashCents) {
    const change = changeCents(ticket.chargeCents, ticket.payment.cashCents);
    if (change) add(`Troco para ${money(ticket.payment.cashCents)}: levar ${money(change)}`);
  }
  out.push({ text: "" });
  const charge = pickup ? "COBRAR NA RETIRADA" : "COBRAR NA ENTREGA";
  add(ticket.chargeCents > 0 ? `${charge}: ${money(ticket.chargeCents)}` : "PAGO", {
    big: true,
    bold: true,
  });
  out.push({ text: "" });
  out.push(rule);
  // Polimento 79: the store's own frase, above the Zupt's.
  if (ticket.storeMessage?.trim()) {
    centered(ticket.storeMessage.trim(), { bold: true });
    out.push({ text: "" });
  }
  centered("Pedido feito pelo Zupt");

  return finish(out, noAccents);
}

function finish(out: TicketLine[], noAccents: boolean) {
  return out.map((line) => ({
    ...line,
    text: noAccents ? withoutAccents(line.text) : line.text.replace(/\u00a0/g, " "),
  }));
}

/** Polimento 63: "Rua, 12, apto 3", "Centro - Pouso Alegre" and "Referência: …". */
export function fullAddress(place: Place): string[] {
  const street = [place.street, place.number, place.complement].filter(Boolean).join(", ");
  const district = [place.district, place.city].filter(Boolean).join(" - ");
  return [street, district, place.reference ? `Referência: ${place.reference}` : ""].filter(
    Boolean,
  );
}

/**
 * Polimento 63: the via da cozinha. The number of the order big, the time and the items in big
 * letters, with the options and the observations stand out ("SEM CEBOLA"). No price, address
 * or phone.
 */
export function kitchenLines(ticket: Ticket, paper: PaperWidth, noAccents = false): TicketLine[] {
  const width = lineWidth(paper);
  const half = width / 2;
  const rule: TicketLine = { text: "-".repeat(width) };
  const out: TicketLine[] = [];
  const centered = (text: string, style: Omit<TicketLine, "text"> = {}) => {
    const room = style.big ? half : width;
    for (const line of wrapText(text, room)) out.push({ text: center(line, room), ...style });
  };
  // Etapa C5: a store of Mercado, Farmácia or Pet separates the products.
  centered(ticket.separation ? "SEPARAÇÃO" : "COZINHA", { bold: true });
  out.push(rule);
  centered(`Pedido ${ticket.number}`, { big: true, bold: true });
  centered(ticket.when);
  // Polimento 74: the customer's first name, to call the order (no phone, no address).
  const first = firstNameOf(ticket.customer.name);
  if (first) centered(`Cliente: ${first}`, { bold: true });
  // Polimento 68: the kitchen also knows the customer comes to fetch it.
  if (ticket.pickup) centered("RETIRADA NA LOJA", { bold: true });
  // Polimento 73: whether the customer is new or how long since the last purchase.
  if (ticket.history) centered(ticket.history, { bold: true });
  // Polimento 76: by when the order has to be ready.
  const ready = readyByText(ticket);
  if (ready) centered(ready, { bold: true });
  out.push(rule);
  for (const item of ticket.items) {
    const name = `${item.grams ? weightText(item.grams) : `${item.qty}x`} ${item.name}`;
    for (const text of wrapText(name, half)) out.push({ text, big: true, bold: true });
    for (const part of item.options ? item.options.split(" · ") : []) {
      for (const text of wrapText(`> ${part}`, width)) out.push({ text, bold: true });
    }
    if (item.note) {
      for (const text of wrapText(item.note.toUpperCase(), half)) {
        out.push({ text, big: true, bold: true });
      }
    }
    // Polimento 75: the ingredients, in normal letters, for whoever is learning to make it.
    if (item.ingredients) {
      for (const text of wrapText(`Ingredientes: ${item.ingredients}`, width)) out.push({ text });
    }
    out.push({ text: "" });
  }
  // Polimento 77: to check that nothing was left out.
  centered(itemCountText(ticket.items), { bold: true });
  out.push(rule);
  return finish(out, noAccents);
}

/** Polimento 77: "Total: 3 itens"; an item sold by weight counts as one. */
export function itemCountText(items: Pick<Ticket["items"][number], "qty" | "grams">[]) {
  const count = items.reduce((sum, item) => sum + (item.grams ? 1 : Math.max(1, item.qty)), 0);
  return `Total: ${count} ${count === 1 ? "item" : "itens"}`;
}

/** Polimento 74: "Marina Souza" is "Marina"; the "Cliente" of an unknown customer is none. */
export function firstNameOf(name: string): string | null {
  const first = name.trim().split(/\s+/)[0] ?? "";
  if (!first || name.trim() === "Cliente") return null;
  return first;
}

/** Polimento 81: "Imprimir pedido" asks which via: both, only the kitchen's or only the other. */
export type PrintVia = "duas" | "cozinha" | "entrega";

/**
 * Polimento 81: the vias of "Imprimir pedido"; a pickup has the via da retirada. Etapa C5: a store
 * of Mercado, Farmácia or Pet has "Só a da separação".
 */
export function printVias(pickup: boolean, category?: string): { via: PrintVia; name: string }[] {
  return [
    { via: "duas", name: "As duas vias" },
    { via: "cozinha", name: panelWordsOf(category).onlyFirst },
    { via: "entrega", name: pickup ? "Só a da retirada" : "Só a da entrega" },
  ];
}

/** Polimento 79: the comanda with the store's frase, when tela 55 has one. */
export function withStoreMessage(
  ticket: Ticket,
  printer: Pick<PrinterSettings, "message">,
): Ticket {
  const message = (printer.message ?? "").trim();
  return message ? { ...ticket, storeMessage: message } : ticket;
}

/** The pages to print, one per via, as the store chose on tela 55. */
export function ticketPages(
  ticket: Ticket,
  printer: Pick<PrinterSettings, "paper" | "noAccents" | "copies">,
  /** Polimento 81: Imprimir pedido with the via chosen; left out, as tela 55 says. */
  via?: PrintVia,
): TicketLine[][] {
  if (via === "cozinha") return [kitchenLines(ticket, printer.paper, printer.noAccents)];
  if (via === "entrega") {
    return [ticketLines(ticket, printer.paper, printer.noAccents, "entrega")];
  }
  if (printer.copies === "cozinha" || via === "duas") {
    return [
      kitchenLines(ticket, printer.paper, printer.noAccents),
      ticketLines(ticket, printer.paper, printer.noAccents, "entrega"),
    ];
  }
  const one = ticketLines(ticket, printer.paper, printer.noAccents);
  return printer.copies === 2 ? [one, one] : [one];
}

/** The comanda as plain text (big lines once, as they are). */
export function ticketText(lines: TicketLine[]) {
  return lines.map((line) => line.text).join("\n");
}

// Code page 850 (Multilingual Latin 1), which thermal printers know: the letters of Portuguese.
const cp850: Record<string, number> = {
  Ç: 0x80,
  ü: 0x81,
  é: 0x82,
  â: 0x83,
  ä: 0x84,
  à: 0x85,
  ç: 0x87,
  ê: 0x88,
  è: 0x8a,
  î: 0x8c,
  ì: 0x8d,
  É: 0x90,
  ô: 0x93,
  ö: 0x94,
  ò: 0x95,
  û: 0x96,
  ù: 0x97,
  á: 0xa0,
  í: 0xa1,
  ó: 0xa2,
  ú: 0xa3,
  ñ: 0xa4,
  Ñ: 0xa5,
  ª: 0xa6,
  º: 0xa7,
  Á: 0xb5,
  Â: 0xb6,
  À: 0xb7,
  ã: 0xc6,
  Ã: 0xc7,
  Ê: 0xd2,
  Í: 0xd6,
  Ó: 0xe0,
  Ô: 0xe2,
  õ: 0xe4,
  Õ: 0xe5,
  Ú: 0xe9,
  "°": 0xf8,
};

/** The text in code page 850; a sign the printer does not have becomes "?". */
export function encodeCp850(text: string): number[] {
  const bytes: number[] = [];
  for (const sign of plain(text)) {
    const code = sign.charCodeAt(0);
    if (code >= 0x20 && code <= 0x7e) bytes.push(code);
    else bytes.push(cp850[sign] ?? withoutAccents(sign).charCodeAt(0));
  }
  return bytes;
}

const ESC = 0x1b;
const GS = 0x1d;
const LF = 0x0a;

/**
 * The commands of the thermal printers (ESC/POS) for Ligar direto: start, code page 850,
 * the lines (bold and big when asked), feed the paper and cut it (a printer without a cutter
 * ignores the cut). With 2 copies, the same comanda twice.
 */
export function escposBytes(lines: TicketLine[], copies: 1 | 2 = 1): Uint8Array {
  return escposPages(copies === 2 ? [lines, lines] : [lines]);
}

/** Polimento 63: each page (via) printed and cut, one after the other. */
export function escposPages(
  pages: TicketLine[][],
  /** Polimento 80: "Letra grande": the other lines twice as tall (0x01), as wide as before. */
  tall = false,
): Uint8Array {
  const all: number[] = [];
  const normal = tall ? 0x01 : 0x00;
  for (const lines of pages) {
    all.push(ESC, 0x40, ESC, 0x74, 2);
    for (const line of lines) {
      all.push(ESC, 0x45, line.bold ? 1 : 0, GS, 0x21, line.big ? 0x11 : normal);
      all.push(...encodeCp850(line.text), LF);
    }
    all.push(ESC, 0x45, 0, GS, 0x21, 0x00, ESC, 0x64, 4, GS, 0x56, 0x42, 0x00);
  }
  return Uint8Array.from(all);
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Janela de impressão: the comanda as a page in the size of the paper (a printable area of
 * 48 mm on 58 mm paper and 72 mm on 80 mm), one page per copy.
 */
export function ticketHtml(lines: TicketLine[], paper: PaperWidth, copies: 1 | 2 = 1) {
  return ticketHtmlPages(copies === 2 ? [lines, lines] : [lines], paper);
}

/** Polimento 63: one page per via; the paper is as tall as the longest via. */
export function ticketHtmlPages(
  pages: TicketLine[][],
  paper: PaperWidth,
  /** Polimento 80: "Letra grande": the other lines twice as tall, as wide as before. */
  taller = false,
) {
  const area = paper === 80 ? 72 : 48;
  const width = lineWidth(paper);
  const html = pages
    .map((lines) => {
      const body = lines
        .map(
          (line) =>
            `<div class="${[line.bold && "b", line.big && "g"].filter(Boolean).join(" ")}">${escapeHtml(line.text) || "&nbsp;"}</div>`,
        )
        .join("");
      return `<div class="comanda">${body}</div>`;
    })
    .join("");
  // One letter of Courier is 0.6 of its size: the line fits the printable area exactly.
  const letter = area / width / 0.6;
  // The page is as tall as the comanda (2 mm above, 6 mm below), so no blank paper comes out.
  const tall =
    8 +
    Math.max(
      ...pages.map((lines) =>
        lines.reduce((sum, line) => sum + letter * (line.big ? 2.3 : taller ? 2.5 : 1.25), 0),
      ),
    );
  return {
    css: `@page{size:${paper}mm ${Math.ceil(tall + 2)}mm;margin:0}#zupt-comanda .comanda{box-sizing:content-box;width:${area}mm;padding:2mm ${(paper - area) / 2}mm 6mm;font:${letter.toFixed(3)}mm/1.25 "Courier New",Courier,monospace;color:#000;background:#fff;white-space:pre;break-after:page}#zupt-comanda .comanda:last-child{break-after:auto}#zupt-comanda .b{font-weight:700}#zupt-comanda .g{font-size:2em;line-height:1.15}${taller ? "#zupt-comanda .comanda>div:not(.g){line-height:2.5;transform:scaleY(2);transform-origin:center}" : ""}`,
    html,
  };
}
