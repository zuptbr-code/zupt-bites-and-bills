import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bluetooth, Printer, Usb } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { OnOff, StoreFrame, StoreNotFound, panelBarClass } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import {
  PRINT_ERROR,
  connectPrinter,
  directKinds,
  disconnectPrinter,
  usePrint,
  usePrinterDevice,
  type DirectKind,
} from "@/components/usePrinter";
import { pageHead } from "@/lib/head";
import { panelWordsOf } from "@/lib/palavras";
import { MESSAGE_LENGTH, defaultPrinter, type PrinterSettings } from "@/lib/print";
import { testTicket, type Store } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/impressora")({
  head: () =>
    pageHead(
      "Impressora | Zupt",
      "A impressora térmica da loja: papel, como imprimir, vias e imprimir ao aceitar.",
      true,
    ),
  component: StorePrinterPage,
});

function StorePrinterPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/impressora`} />;
  if (!store) return <StoreNotFound />;

  return <PrinterForm key={slug} store={store} />;
}

// The ways of Ligar direto only exist in the browser (none while the page is made on the server).
const noChange = () => () => undefined;
function useDirectKinds() {
  const kinds = useSyncExternalStore(
    noChange,
    () => directKinds().join(","),
    () => "",
  );
  return kinds ? (kinds.split(",") as DirectKind[]) : [];
}

const sectionTitle = "text-[17px] font-bold";
const kindName: Record<DirectKind, string> = { bluetooth: "Bluetooth", usb: "Cabo USB" };

/** Choices side by side, like the period chips: one is always chosen. */
function Choices<T extends string | number>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T;
  options: { value: T; name: string; text?: string }[];
  onChange: (value: T) => void;
}) {
  const texts = options.some((option) => option.text);
  return (
    <fieldset className="mt-5">
      <legend className={sectionTitle}>{legend}</legend>
      <div className={`mt-2 grid gap-2 ${texts ? "sm:grid-cols-2" : "grid-cols-2"}`}>
        {options.map((option) => {
          const chosen = option.value === value;
          return (
            <label
              key={option.value}
              className={`flex min-h-12 cursor-pointer flex-col justify-center rounded-[18px] border-2 px-4 py-2.5 has-focus-visible:ring-2 has-focus-visible:ring-ring ${chosen ? "border-brand bg-tint-mint" : "border-border bg-card"}`}
            >
              <input
                type="radio"
                name={legend}
                value={String(option.value)}
                checked={chosen}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span className="text-base font-bold">{option.name}</span>
              {option.text && (
                <span className="text-[15px] leading-snug text-muted-foreground">
                  {option.text}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function SwitchRow({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3.5 py-3">
      <span className="min-w-0 leading-snug">
        <span className="block text-[17px] font-semibold">{title}</span>
        <span className="block text-[15px] text-muted-foreground">{text}</span>
      </span>
      {children}
    </li>
  );
}

/** Tela 55 (Etapa 24): the store's thermal printer. Salvar keeps and goes back. */
function PrinterForm({ store }: { store: Store }) {
  const { saveStorePrinter, notify } = useApp();
  const navigate = useNavigate();
  const { send } = usePrint();
  const kinds = useDirectKinds();
  const device = usePrinterDevice();
  const [printer, setPrinter] = useState<PrinterSettings>(store.printer ?? defaultPrinter);
  // Etapa C5 (plano das telas do cliente): the words of the store's category.
  const words = panelWordsOf(store.category);
  const [searching, setSearching] = useState(false);
  const back = { to: "/painel/$slug/dados", params: { slug: store.slug } } as const;
  const change = (part: Partial<PrinterSettings>) =>
    setPrinter((current) => ({ ...current, ...part }));

  const search = async (kind: DirectKind) => {
    setSearching(true);
    try {
      const chosen = await connectPrinter(kind);
      notify("Impressora ligada", `${chosen.name} está pronta para imprimir.`);
    } catch (error) {
      // Closing the browser's list without choosing is not an error.
      if (!(error instanceof DOMException && error.name === "NotFoundError")) {
        notify("Não deu para ligar", PRINT_ERROR);
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <StoreFrame store={store} className="pb-32">
      <ScreenHeader title="Impressora" subtitle={store.name}>
        <Link {...back} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5 pt-1 pb-2">
        <Choices
          legend="Largura do papel"
          value={printer.paper}
          options={[
            { value: 58, name: "58 mm" },
            { value: 80, name: "80 mm" },
          ]}
          onChange={(paper) => change({ paper })}
        />

        <Choices
          legend="Como imprimir"
          value={printer.mode}
          options={[
            {
              value: "janela",
              name: "Janela de impressão",
              text: "Funciona com qualquer impressora instalada no computador ou no celular.",
            },
            {
              value: "direto",
              name: "Ligar direto",
              text: "Bluetooth ou cabo USB, sem a janela.",
            },
          ]}
          onChange={(mode) => change({ mode })}
        />

        {printer.mode === "direto" && (
          <section
            aria-label="Procurar impressora"
            className="mt-3 rounded-3xl bg-background p-[18px]"
          >
            {kinds.length === 0 ? (
              <p role="status" className="text-base font-semibold">
                Este aparelho não liga direto na impressora. Use a janela de impressão.
              </p>
            ) : device ? (
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
                  <Printer className="size-[22px]" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 leading-snug">
                  <span className="block text-[15px] text-muted-foreground">Impressora ligada</span>
                  <span className="block truncate text-[17px] font-semibold">{device}</span>
                </span>
                <button
                  type="button"
                  onClick={disconnectPrinter}
                  className="flex h-11 items-center rounded-full border border-border bg-card px-4 text-[15px] font-bold"
                >
                  Desligar
                </button>
              </div>
            ) : (
              <>
                <h2 className={sectionTitle}>Procurar impressora</h2>
                <p className="mt-0.5 text-[15px] text-muted-foreground">
                  Ligue a impressora e escolha como ela está ligada.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {kinds.map((kind) => {
                    const Icon = kind === "usb" ? Usb : Bluetooth;
                    return (
                      <button
                        key={kind}
                        type="button"
                        disabled={searching}
                        onClick={() => void search(kind)}
                        className="flex h-12 items-center justify-center gap-2 rounded-full border-2 border-brand bg-card text-base font-bold text-brand disabled:opacity-50"
                      >
                        <Icon className="size-5" strokeWidth={2} />
                        {kindName[kind]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        <Choices
          legend="Vias"
          value={printer.copies}
          options={[
            { value: 1, name: "1 via", text: "Uma comanda." },
            { value: 2, name: "2 vias iguais", text: "A mesma comanda duas vezes." },
            // Polimento 63: one for the kitchen, without prices, and one to staple to the order.
            // Etapa C5: "Separação + entrega" in Mercado, Farmácia and Pet (the same choice).
            { value: "cozinha", name: words.copiesName, text: words.copiesText },
          ]}
          onChange={(copies) => change({ copies })}
        />

        {/* Polimento 80: taller letters, easier to read from a distance. */}
        <Choices
          legend="Tamanho da letra"
          value={printer.size}
          options={[
            { value: "normal", name: "Normal", text: "Como sempre foi." },
            {
              value: "grande",
              name: "Grande",
              text: "Letras mais altas, mais fáceis de ler de longe. Gasta mais papel.",
            },
          ]}
          onChange={(size) => change({ size })}
        />

        <ul className="mt-4 divide-y divide-border border-y border-border">
          <SwitchRow
            title="Imprimir ao aceitar o pedido"
            text="Ao tocar em Aceitar, a comanda já sai."
          >
            <OnOff
              on={printer.printOnAccept}
              label="Imprimir ao aceitar o pedido"
              onChange={(printOnAccept) => change({ printOnAccept })}
            />
          </SwitchRow>
          <SwitchRow
            title="Imprimir sem acentos"
            text="Para impressora que troca as letras com acento."
          >
            <OnOff
              on={printer.noAccents}
              label="Imprimir sem acentos"
              onChange={(noAccents) => change({ noAccents })}
            />
          </SwitchRow>
          {/* Etapa C5: only a store of comida has a kitchen. */}
          {words.kitchen && (
            <SwitchRow
              title="Ingredientes na via da cozinha"
              text="Cada item sai com os ingredientes que a loja escreveu em Itens, para quem está aprendendo a montar."
            >
              <OnOff
                on={printer.ingredients}
                label="Ingredientes na via da cozinha"
                onChange={(ingredients) => change({ ingredients })}
              />
            </SwitchRow>
          )}
        </ul>

        {/* Polimento 79: a frase da loja, at the end of the via do cliente. */}
        <div className="mt-5">
          <label htmlFor="frase-da-loja" className="block text-[15px] font-bold">
            Frase no fim da via do cliente
          </label>
          <p id="frase-da-loja-ajuda" className="mt-1 text-sm text-muted-foreground">
            Sai no fim da comanda e da via da entrega {words.notInFirst}. Deixe em branco para não
            sair.
          </p>
          <textarea
            id="frase-da-loja"
            data-frase-da-loja
            aria-describedby="frase-da-loja-ajuda"
            rows={2}
            maxLength={MESSAGE_LENGTH}
            placeholder="Ex.: Obrigado pela preferência! Siga @suapizzaria"
            value={printer.message}
            onChange={(event) => change({ message: event.target.value })}
            className={`mt-2 block h-[84px] w-full resize-none px-5 py-4 ${boxClass}`}
          />
          <p className="mt-1.5 text-sm text-muted-foreground">
            {printer.message.length} de {MESSAGE_LENGTH} letras
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            void send(
              testTicket(
                store.name,
                clockNow(),
                printer.ingredients,
                words.kitchen,
                store.category,
              ),
              printer,
            )
          }
          className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full border-2 border-border bg-card text-[17px] font-bold"
        >
          <Printer className="size-5" strokeWidth={2} />
          Imprimir teste
        </button>

        <section className="mt-5 rounded-3xl bg-background p-[18px]">
          <h2 className={sectionTitle}>Ajuda</h2>
          <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-[15px] leading-snug">
            <li>
              No computador, a impressora precisa estar instalada (janela de impressão) ou ligada no
              cabo ou no Bluetooth (ligar direto).
            </li>
            <li>
              No Android, use o app de impressão da marca da impressora (janela de impressão) ou
              ligue direto.
            </li>
            <li>No iPhone, só a janela de impressão.</li>
          </ul>
        </section>
      </main>

      <div className={panelBarClass}>
        <button
          type="button"
          onClick={() => {
            saveStorePrinter(store.slug, printer);
            notify("Dados salvos", "A impressora da loja foi guardada.");
            void navigate(back);
          }}
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </StoreFrame>
  );
}
