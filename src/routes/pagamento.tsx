import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Banknote, CreditCard, QrCode, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import { useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { BackIcon, ChoiceDot, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { returnPath } from "@/lib/addresses";
import {
  cardKindShort,
  centsFromDigits,
  changeCents,
  formatBRL,
  type CardKind,
  type PaymentMethod,
} from "@/lib/cart";
import { acceptedMethods, cardKindsOf, getStore } from "@/lib/catalog";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/pagamento")({
  validateSearch: z.object({ de: linkText }),
  head: () =>
    pageHead(
      "Como vai pagar? | Zupt",
      "Escolha Pix, cartão ou dinheiro. Você paga quando o pedido chegar.",
      true,
    ),
  component: PaymentPage,
});

const methods: {
  id: PaymentMethod;
  name: string;
  text: string;
  icon: LucideIcon;
  button: string;
}[] = [
  {
    id: "pix",
    name: "Pix",
    text: "O entregador mostra o código",
    icon: QrCode,
    button: "Pagar com Pix",
  },
  {
    id: "cartao",
    name: "Cartão",
    text: "Débito ou crédito, na maquininha",
    icon: CreditCard,
    button: "Pagar com cartão",
  },
  {
    id: "dinheiro",
    name: "Dinheiro",
    text: "Pago ao entregador",
    icon: Banknote,
    button: "Pagar em dinheiro",
  },
];

function PaymentPage() {
  const { de } = Route.useSearch();
  const { payment, setPayment, totals, shares, split, cart } = useApp();
  const navigate = useNavigate();
  const [picked, setMethod] = useState<PaymentMethod>(payment.method);
  // Only the ways the bag's store accepts (Etapa 22); with the bag empty, the three.
  const store = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  const accepted = acceptedMethods(store);
  const method = accepted.includes(picked) ? picked : "pix";
  // Ideia 6: with Cartão, the kind the store's maquininha takes (the first one to start).
  const kinds = cardKindsOf(store);
  const [pickedCard, setCard] = useState<CardKind | undefined>(payment.card);
  const card = pickedCard && kinds.includes(pickedCard) ? pickedCard : kinds[0];
  const [cash, setCash] = useState(payment.cashCents ?? 0);

  // The change is worked out on what is paid at delivery: the whole order (versão 6).
  const total = shares.atDeliveryCents;
  const splitting = split.friends.length > 0;
  const hasOrder = totals.count > 0;
  const change = changeCents(total, cash);
  const cashTooLow = method === "dinheiro" && hasOrder && cash > 0 && change === null;
  const current = methods.find((item) => item.id === method);
  const button =
    method === "cartao" && card === "pix-maquininha"
      ? "Pagar com Pix na maquininha"
      : method === "cartao" && card
        ? `Pagar com ${card === "debito" ? "débito" : "crédito"}`
        : current?.button;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-32">
      <ScreenHeader title="Como vai pagar?" subtitle="Você paga quando o pedido chegar">
        <Link to={returnPath(de)} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main role="radiogroup" aria-label="Forma de pagamento" className="space-y-3.5 px-5 pt-1">
        {methods
          .filter((item) => accepted.includes(item.id))
          .map(({ id, name, text, icon: Icon }) => {
            const on = method === id;
            return (
              <div
                key={id}
                className={`rounded-[28px] border-2 bg-card p-[18px] ${on ? "border-primary" : "border-border"}`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMethod(id)}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 text-left"
                >
                  <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
                    <Icon className="size-[22px]" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 leading-snug">
                    <span className="block text-[17px] font-bold">{name}</span>
                    <span className="block text-[15px] text-muted-foreground">
                      {id === "dinheiro" && hasOrder
                        ? `${splitting ? "Você paga na entrega" : "Total do pedido"}: ${formatBRL(total)}`
                        : id === "cartao"
                          ? cardText(kinds)
                          : text}
                    </span>
                  </span>
                  <ChoiceDot chosen={on} />
                </button>

                {id === "cartao" && on && (
                  <div className="mt-[18px] border-t border-border pt-4">
                    <p id="tipo-do-cartao" className="text-[15px] font-bold">
                      Na maquininha
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="tipo-do-cartao"
                      className="mt-2.5 flex flex-wrap gap-2"
                    >
                      {kinds.map((kind) => {
                        const chosen = card === kind;
                        return (
                          <button
                            key={kind}
                            type="button"
                            role="radio"
                            aria-checked={chosen}
                            onClick={() => setCard(kind)}
                            className={`h-11 rounded-full border-2 px-4 text-[15px] font-bold ${chosen ? "border-primary bg-tint-pink text-secondary-foreground" : "border-border bg-card text-foreground"}`}
                          >
                            {cardKindShort[kind]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {id === "dinheiro" && on && (
                  <div className="mt-[18px] border-t border-border pt-4">
                    <label htmlFor="troco" className="block text-[15px] font-bold">
                      Troco para quanto?
                    </label>
                    <input
                      id="troco"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="R$ 0,00"
                      aria-describedby="troco-ajuda"
                      aria-invalid={cashTooLow ? true : undefined}
                      value={cash > 0 ? formatBRL(cash) : ""}
                      onChange={(event) => setCash(centsFromDigits(event.target.value))}
                      className={`mt-2.5 block h-[54px] w-full px-[18px] text-[17px] font-bold placeholder:font-normal ${boxClass}`}
                    />
                    <p
                      id="troco-ajuda"
                      role="status"
                      className={`mt-3 text-[15px] ${cashTooLow ? "font-semibold text-secondary-foreground" : "text-muted-foreground"}`}
                    >
                      {cash === 0
                        ? "Deixe em branco se não precisar de troco."
                        : !hasOrder
                          ? "O troco é calculado com o total da sacola."
                          : change === null
                            ? `O valor precisa cobrir ${splitting ? "o que você paga na entrega" : "o total"} de ${formatBRL(total)}.`
                            : change === 0
                              ? "Valor certo, sem troco."
                              : `O entregador leva ${formatBRL(change)} de troco`}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={cashTooLow}
          onClick={() => {
            setPayment({
              method,
              cashCents: method === "dinheiro" && cash > 0 ? cash : null,
              ...(method === "cartao" && card ? { card } : {}),
            });
            void navigate({ to: returnPath(de) });
          }}
          className="h-[58px] w-full rounded-full bg-primary text-[17px] font-bold text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
        >
          {button}
        </button>
      </div>
    </div>
  );
}

/** Ideia 6: "Débito ou crédito, na maquininha", with the kinds the store takes. */
function cardText(kinds: CardKind[]) {
  const names = kinds.map(
    (kind) => ({ debito: "débito", credito: "crédito", "pix-maquininha": "Pix" })[kind],
  );
  const list =
    names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} ou ${names.at(-1)}`;
  return `${list.charAt(0).toUpperCase()}${list.slice(1)}, na maquininha`;
}
