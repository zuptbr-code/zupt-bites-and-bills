import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Phone } from "lucide-react";
import { useState, type ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { TextField, boxClass } from "@/components/Field";
import { OnOff, StoreFrame, StoreNotFound, panelBarClass } from "@/components/Panel";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { pageHead } from "@/lib/head";
import type { Store } from "@/lib/sample-data";
import {
  CUSTOMER_NOTICES,
  WELCOME_MAX,
  WHATSAPP_ON,
  botMenu,
  checkWhatsapp,
  customerMessage,
  customerNoticeName,
  newOrderMessage,
  standardWelcome,
  whatsappOf,
  type StoreWhatsapp,
} from "@/lib/whatsapp";

export const Route = createFileRoute("/painel/$slug_/whatsapp")({
  head: () =>
    pageHead(
      "WhatsApp automático | Zupz",
      "Os avisos do pedido e o atendimento automático da loja pelo WhatsApp.",
      true,
    ),
  component: StoreWhatsappPage,
});

function StoreWhatsappPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/whatsapp`} />;
  if (!store) return <StoreNotFound />;

  return <WhatsappForm key={slug} store={store} />;
}

// The example order of the previews: the texts the customer and the store get.
const example = { number: "1042", totalCents: 5890, arrival: "19:40" };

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

function Part({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="pt-5">
      <h2 className="text-[19px] font-bold">{title}</h2>
      <p className="mt-0.5 text-[15px] leading-snug text-muted-foreground">{text}</p>
      {children}
    </section>
  );
}

/**
 * Tela 68 (Etapa 43, seção 16.17): what the Zupt sends on WhatsApp in the store's name. Nothing
 * is sent until the Zupt connects the official number (after the database).
 */
function WhatsappForm({ store }: { store: Store }) {
  const { saveStoreWhatsapp, notify } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState<StoreWhatsapp>(() => whatsappOf(store));
  const [tried, setTried] = useState(false);
  const errors = tried ? checkWhatsapp(form) : {};
  const back = { to: "/painel/$slug/dados", params: { slug: store.slug } } as const;

  return (
    <StoreFrame store={store} className="pb-32">
      <ScreenHeader title="WhatsApp automático" subtitle={store.name}>
        <Link {...back} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5 pt-1">
        <p className="rounded-2xl bg-tint-mint px-4 py-3 text-[15px] leading-snug text-brand">
          A Zupz manda as mensagens pelo WhatsApp oficial, com o nome da sua loja.
          {!WHATSAPP_ON &&
            " Os envios ainda não começaram: começam quando a Zupz ligar o WhatsApp. Você já pode deixar tudo escolhido."}
        </p>

        <Part
          title="Avisos para o cliente"
          text="Só para o cliente que aceitou receber avisos pelo WhatsApp."
        >
          <ul className="mt-1 divide-y divide-border">
            {CUSTOMER_NOTICES.map((kind) => (
              <SwitchRow
                key={kind}
                title={customerNoticeName[kind]}
                text={customerMessage(kind, example, store.name, store.category)}
              >
                <OnOff
                  on={form.customer[kind]}
                  label={customerNoticeName[kind]}
                  onChange={(on) =>
                    setForm((current) => ({
                      ...current,
                      customer: { ...current.customer, [kind]: on },
                    }))
                  }
                />
              </SwitchRow>
            ))}
            <SwitchRow title="Pedido recusado ou cancelado" text="Sempre avisado, com o motivo.">
              <OnOff on label="Pedido recusado ou cancelado" disabled onChange={() => undefined} />
            </SwitchRow>
          </ul>
        </Part>

        <Part title="Avisos para a loja" text="Para não perder pedido com o painel fechado.">
          <ul className="mt-1 divide-y divide-border">
            <SwitchRow title="Pedido novo no WhatsApp" text={newOrderMessage(example)}>
              <OnOff
                on={form.newOrder}
                label="Pedido novo no WhatsApp"
                onChange={(newOrder) => setForm((current) => ({ ...current, newOrder }))}
              />
            </SwitchRow>
          </ul>
          {form.newOrder && (
            <div className="pt-1 pb-2">
              <TextField
                label="Celular que recebe"
                icon={Phone}
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                placeholder="(00) 00000-0000"
                value={form.newOrderPhone}
                error={errors.newOrderPhone}
                onChange={(event) =>
                  setForm((current) => ({ ...current, newOrderPhone: event.target.value }))
                }
              />
            </div>
          )}
        </Part>

        <Part
          title="Atendimento automático"
          text="Quando o cliente escreve, o robô responde com um menu. O que ele não souber, passa para a loja."
        >
          <ul className="mt-1 divide-y divide-border">
            <SwitchRow title="Responder sozinho" text="O robô responde a qualquer hora.">
              <OnOff
                on={form.bot}
                label="Responder sozinho"
                onChange={(bot) => setForm((current) => ({ ...current, bot }))}
              />
            </SwitchRow>
          </ul>
          {form.bot && (
            <div className="space-y-4 pt-1 pb-2">
              <div>
                <label htmlFor="boas-vindas" className="block text-[15px] font-bold">
                  Mensagem de boas-vindas (opcional)
                </label>
                <textarea
                  id="boas-vindas"
                  rows={3}
                  maxLength={WELCOME_MAX}
                  placeholder={standardWelcome(store.name)}
                  aria-invalid={errors.welcome ? true : undefined}
                  value={form.welcome}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, welcome: event.target.value }))
                  }
                  className={`mt-2 block h-[108px] w-full resize-none px-5 py-4 ${boxClass}`}
                />
                {errors.welcome ? (
                  <p
                    role="alert"
                    className="mt-1.5 text-sm font-semibold text-secondary-foreground"
                  >
                    {errors.welcome}
                  </p>
                ) : (
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {form.welcome.length} de {WELCOME_MAX} letras
                  </p>
                )}
              </div>
              <div>
                <p className="text-[15px] font-bold">Como o cliente vê</p>
                <p className="mt-2 rounded-2xl bg-background px-4 py-3 text-[15px] leading-snug whitespace-pre-line">
                  {botMenu(form, store.name, store.category)}
                </p>
              </div>
            </div>
          )}
        </Part>
      </main>

      <div className={panelBarClass}>
        <button
          type="button"
          onClick={() => {
            setTried(true);
            if (Object.keys(checkWhatsapp(form)).length > 0) return;
            saveStoreWhatsapp(store.slug, form);
            notify("Dados salvos", "O WhatsApp automático da loja foi salvo.");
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
