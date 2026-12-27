// Impressora térmica (Etapa 24): the print window and Ligar direto (Bluetooth or USB cable,
// Chrome or Edge). The comanda itself comes from `src/lib/print.ts`; this file only sends it.
import { useCallback, useSyncExternalStore } from "react";

import { useApp } from "@/components/AppProvider";
import { historyText } from "@/lib/customer-history";
import type { Order } from "@/lib/orders";
import {
  defaultPrinter,
  escposPages,
  ticketHtmlPages,
  ticketOf,
  ticketPages,
  withStoreMessage,
  type PrintVia,
  type PrinterSettings,
  type Ticket,
} from "@/lib/print";
import type { Store } from "@/lib/sample-data";

// The parts of WebUSB and Web Bluetooth the app uses (they are not in TypeScript's DOM types).
type UsbEndpoint = { endpointNumber: number; direction: "in" | "out"; type: string };
type UsbInterface = {
  interfaceNumber: number;
  alternates: { interfaceClass: number; endpoints: UsbEndpoint[] }[];
};
type UsbDevice = {
  productName?: string;
  manufacturerName?: string;
  opened: boolean;
  configuration: { interfaces: UsbInterface[] } | null;
  open(): Promise<void>;
  close(): Promise<void>;
  selectConfiguration(value: number): Promise<void>;
  claimInterface(value: number): Promise<void>;
  transferOut(endpoint: number, data: Uint8Array): Promise<unknown>;
};
type Usb = {
  requestDevice(options: { filters: object[] }): Promise<UsbDevice>;
  getDevices(): Promise<UsbDevice[]>;
};
type BtCharacteristic = {
  properties: { write: boolean; writeWithoutResponse: boolean };
  writeValue(data: Uint8Array): Promise<void>;
  writeValueWithoutResponse?(data: Uint8Array): Promise<void>;
};
type BtDevice = {
  name?: string;
  gatt?: {
    connected: boolean;
    connect(): Promise<{
      getPrimaryServices(): Promise<{ getCharacteristics(): Promise<BtCharacteristic[]> }[]>;
    }>;
    disconnect(): void;
  };
};
type Bluetooth = {
  requestDevice(options: {
    acceptAllDevices: boolean;
    optionalServices: string[];
  }): Promise<BtDevice>;
};

export type DirectKind = "usb" | "bluetooth";

/** The services thermal printers usually offer over Bluetooth. */
const printerServices = [
  "000018f0-0000-1000-8000-00805f9b34fb",
  "0000ff00-0000-1000-8000-00805f9b34fb",
  "0000ffe0-0000-1000-8000-00805f9b34fb",
  "0000fee7-0000-1000-8000-00805f9b34fb",
  "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  "49535343-fe7d-4ae5-8fa9-9fafd205e455",
];

const nav = () =>
  (typeof navigator === "undefined" ? {} : navigator) as { usb?: Usb; bluetooth?: Bluetooth };

/** Which ways of Ligar direto this browser has (none on the iPhone and some browsers). */
export function directKinds(): DirectKind[] {
  const browser = nav();
  return [
    ...(browser.bluetooth ? (["bluetooth"] as const) : []),
    ...(browser.usb ? (["usb"] as const) : []),
  ];
}

type Connected = { kind: DirectKind; name: string; write: (data: Uint8Array) => Promise<void> };

// The printer this device chose: remembered on the device (seção 14.8), not in the store.
const REMEMBER_KEY = "zupt:impressora";
let connected: Connected | null = null;
let remembered: { kind: DirectKind; name: string } | null = null;
let rememberedRead = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

function readRemembered() {
  if (rememberedRead) return remembered;
  rememberedRead = true;
  try {
    const raw = JSON.parse(localStorage.getItem(REMEMBER_KEY) ?? "null") as {
      kind?: unknown;
      name?: unknown;
    } | null;
    if (raw && (raw.kind === "usb" || raw.kind === "bluetooth") && typeof raw.name === "string") {
      remembered = { kind: raw.kind, name: raw.name };
    }
  } catch {
    remembered = null;
  }
  return remembered;
}

function remember(value: { kind: DirectKind; name: string } | null) {
  remembered = value;
  rememberedRead = true;
  try {
    if (value) localStorage.setItem(REMEMBER_KEY, JSON.stringify(value));
    else localStorage.removeItem(REMEMBER_KEY);
  } catch {
    // Without storage the printer is only kept until the panel closes.
  }
  changed();
}

const usbName = (device: UsbDevice) =>
  device.productName || device.manufacturerName || "Impressora USB";

async function openUsb(device: UsbDevice): Promise<Connected> {
  if (!device.opened) await device.open();
  if (!device.configuration) await device.selectConfiguration(1);
  const interfaces = device.configuration?.interfaces ?? [];
  // The printer interface (class 7) first, then any interface that can receive data.
  const sorted = [...interfaces].sort(
    (a, b) =>
      Number(b.alternates[0]?.interfaceClass === 7) - Number(a.alternates[0]?.interfaceClass === 7),
  );
  for (const one of sorted) {
    const out = one.alternates[0]?.endpoints.find(
      (endpoint) => endpoint.direction === "out" && endpoint.type === "bulk",
    );
    if (!out) continue;
    await device.claimInterface(one.interfaceNumber);
    return {
      kind: "usb",
      name: usbName(device),
      write: async (data) => {
        for (let start = 0; start < data.length; start += 4096) {
          await device.transferOut(out.endpointNumber, data.slice(start, start + 4096));
        }
      },
    };
  }
  throw new Error("A impressora não recebe dados");
}

async function openBluetooth(device: BtDevice): Promise<Connected> {
  if (!device.gatt) throw new Error("Sem Bluetooth");
  const server = await device.gatt.connect();
  for (const service of await server.getPrimaryServices()) {
    for (const characteristic of await service.getCharacteristics()) {
      const { write, writeWithoutResponse } = characteristic.properties;
      if (!write && !writeWithoutResponse) continue;
      return {
        kind: "bluetooth",
        name: device.name || "Impressora Bluetooth",
        write: async (data) => {
          // Bluetooth sends small pieces at a time.
          for (let start = 0; start < data.length; start += 100) {
            const piece = data.slice(start, start + 100);
            if (writeWithoutResponse && characteristic.writeValueWithoutResponse) {
              await characteristic.writeValueWithoutResponse(piece);
            } else {
              await characteristic.writeValue(piece);
            }
          }
        },
      };
    }
  }
  throw new Error("A impressora não recebe dados");
}

/** Procurar impressora: the browser's list opens; the chosen printer stays connected. */
export async function connectPrinter(kind: DirectKind): Promise<Connected> {
  const browser = nav();
  const next =
    kind === "usb"
      ? await openUsb(await browser.usb!.requestDevice({ filters: [] }))
      : await openBluetooth(
          await browser.bluetooth!.requestDevice({
            acceptAllDevices: true,
            optionalServices: printerServices,
          }),
        );
  connected = next;
  remember({ kind: next.kind, name: next.name });
  return next;
}

/** Desligar: forgets the printer on this device. */
export function disconnectPrinter() {
  connected = null;
  remember(null);
}

/** After the panel opens again: a USB printer already allowed connects alone; else the list. */
async function currentPrinter(): Promise<Connected> {
  if (connected) return connected;
  const saved = readRemembered();
  const browser = nav();
  if (saved?.kind === "usb" && browser.usb) {
    const known = (await browser.usb.getDevices()).find((device) => usbName(device) === saved.name);
    if (known) {
      connected = await openUsb(known);
      changed();
      return connected;
    }
  }
  const kinds = directKinds();
  const kind = saved && kinds.includes(saved.kind) ? saved.kind : kinds[0];
  if (!kind) throw new Error("Sem ligar direto");
  return connectPrinter(kind);
}

/** The connected (or remembered) printer, for tela 55. */
export function usePrinterDevice() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => (connected ? connected.name : (readRemembered()?.name ?? null)),
    () => null,
  );
}

/** Janela de impressão: the comanda alone in the page, then the browser's print window. */
function printInWindow(ticket: Ticket, printer: PrinterSettings, via?: PrintVia) {
  document.getElementById("zupt-comanda")?.remove();
  document.getElementById("zupt-comanda-estilo")?.remove();
  // Polimento 63: one page per via ("Cozinha + entrega" prints two different ones).
  const page = ticketHtmlPages(
    ticketPages(ticket, printer, via),
    printer.paper,
    printer.size === "grande",
  );
  const style = document.createElement("style");
  style.id = "zupt-comanda-estilo";
  style.textContent = `#zupt-comanda{display:none}@media print{body>*:not(#zupt-comanda){display:none!important}#zupt-comanda{display:block}html,body{margin:0;padding:0;background:#fff}}${page.css}`;
  const box = document.createElement("div");
  box.id = "zupt-comanda";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = page.html;
  document.head.appendChild(style);
  document.body.appendChild(box);
  window.print();
}

export const PRINT_ERROR = "Não deu para imprimir. Confira se a impressora está ligada.";

/** True when the person closed the browser's list without choosing a printer. */
const closedList = (error: unknown) =>
  error instanceof DOMException && (error.name === "NotFoundError" || error.name === "AbortError");

/**
 * Prints a comanda the way tela 55 says. Without a printer saved, or Ligar direto on a device
 * that does not have it, the print window. An error shows the message of seção 14.8.
 */
export function usePrint() {
  const { notify, orders } = useApp();
  const send = useCallback(
    async (plain: Ticket, settings: PrinterSettings | null, via?: PrintVia) => {
      const printer = settings ?? defaultPrinter;
      // Polimento 79: the store's frase at the end of the via do cliente.
      const ticket = withStoreMessage(plain, printer);
      if (printer.mode !== "direto" || directKinds().length === 0) {
        printInWindow(ticket, printer, via);
        return true;
      }
      try {
        const device = await currentPrinter();
        await device.write(
          escposPages(ticketPages(ticket, printer, via), printer.size === "grande"),
        );
        return true;
      } catch (error) {
        if (connected && !closedList(error)) connected = null;
        if (!closedList(error)) notify("Não deu para imprimir", PRINT_ERROR);
        return false;
      }
    },
    [notify],
  );
  // Polimento 73: the comanda says whether the customer is new or how long since the last one.
  const printOrder = useCallback(
    (order: Order, store: Store, via?: PrintVia) =>
      send(
        ticketOf(
          order,
          store.name,
          historyText(order, orders),
          store.printer?.ingredients === true,
          store.category,
        ),
        store.printer,
        via,
      ),
    [send, orders],
  );
  return { send, printOrder };
}
