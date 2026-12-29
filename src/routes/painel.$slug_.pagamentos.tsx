import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Banknote, CreditCard, QrCode, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { OnOff, StoreFrame, StoreNotFound, panelBarClass } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { CARD_KINDS, cardKindShort } from "@/lib/cart";
import { DEFAULT_CARD_KINDS, NO_CARD_KIND, cardKindsOf } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import type { Store, StorePayments } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/pagamentos")({
  head: () =>
    pageHead(
      "Formas de pagamento | Zupz",
      "Pix, cartão e dinheiro: as formas de pagamento que a loja aceita.",
      true,
    ),
  component: StorePaymentsPage,
});

function StorePaymentsPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/pagamentos`} />;
  if (!store) return <StoreNotFound />;

  return <PaymentsForm key={slug} store={store} />;
}

function PaymentRow({
  icon: Icon,
  name,
  text,
  children,
}: {
  icon: LucideIcon;
  name: string;
  text?: string;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 py-[11px]">
      <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
        <Icon className="size-[22px]" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 leading-snug">
        <span className="block text-[17px] font-semibold">{name}</span>
        {text && <span className="block text-[15px] text-muted-foreground">{text}</span>}
      </span>
      {children}
    </li>
  );
}

/**
 * Tela 54 (Etapa 22): Pix always on; Cartão and Dinheiro on or off; Salvar keeps and goes back.
 * Ideia 6 (28/12/2026): with Cartão on, what the maquininha takes (débito, crédito, Pix na
 * maquininha), at least one.
 */
function PaymentsForm({ store }: { store: Store }) {
  const { saveStorePayments, notify } = useApp();
  const navigate = useNavigate();
  const [payments, setPayments] = useState<StorePayments>(() => ({
    ...store.payments,
    cartoes: store.payments.cartao ? cardKindsOf(store) : DEFAULT_CARD_KINDS,
  }));
  const cards = payments.cartoes ?? DEFAULT_CARD_KINDS;
  const noKind = payments.cartao && cards.length === 0;
  const back = { to: "/painel/$slug/dados", params: { slug: store.slug } } as const;

  return (
    <StoreFrame store={store} className="pb-32">
      <ScreenHeader title="Formas de pagamento" subtitle={store.name}>
        <Link {...back} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5 pt-1">
        <ul className="divide-y divide-border">
          <PaymentRow icon={QrCode} name="Pix" text="O Pix é sempre aceito.">
            <OnOff on label="Pix" disabled onChange={() => undefined} />
          </PaymentRow>
          <PaymentRow icon={CreditCard} name="Cartão">
            <OnOff
              on={payments.cartao}
              label="Cartão"
              onChange={(cartao) => setPayments((current) => ({ ...current, cartao }))}
            />
          </PaymentRow>
          {payments.cartao && (
            <li className="pt-1 pb-4 pl-[58px]">
              <p id="maquininha" className="text-[15px] font-bold">
                A maquininha aceita
              </p>
              <div
                role="group"
                aria-labelledby="maquininha"
                aria-describedby={noKind ? "maquininha-erro" : undefined}
                className="mt-2 flex flex-wrap gap-2"
              >
                {CARD_KINDS.map((kind) => {
                  const on = cards.includes(kind);
                  return (
                    <button
                      key={kind}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() =>
                        setPayments((current) => {
                          const now = current.cartoes ?? DEFAULT_CARD_KINDS;
                          const next = on ? now.filter((one) => one !== kind) : [...now, kind];
                          return {
                            ...current,
                            cartoes: CARD_KINDS.filter((one) => next.includes(one)),
                          };
                        })
                      }
                      className={`h-11 rounded-full border-2 px-4 text-[15px] font-bold ${on ? "border-primary bg-tint-pink text-secondary-foreground" : "border-border bg-card text-foreground"}`}
                    >
                      {cardKindShort[kind]}
                    </button>
                  );
                })}
              </div>
              {noKind && (
                <p
                  id="maquininha-erro"
                  role="alert"
                  className="mt-2 text-sm font-semibold text-secondary-foreground"
                >
                  {NO_CARD_KIND}
                </p>
              )}
            </li>
          )}
          <PaymentRow icon={Banknote} name="Dinheiro">
            <OnOff
              on={payments.dinheiro}
              label="Dinheiro"
              onChange={(dinheiro) => setPayments((current) => ({ ...current, dinheiro }))}
            />
          </PaymentRow>
        </ul>
      </main>

      <div className={panelBarClass}>
        <button
          type="button"
          disabled={noKind}
          onClick={() => {
            if (noKind) return;
            saveStorePayments(store.slug, payments);
            notify("Dados salvos", "O app do cliente já mostra o que mudou.");
            void navigate(back);
          }}
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
        >
          Salvar
        </button>
      </div>
    </StoreFrame>
  );
}
