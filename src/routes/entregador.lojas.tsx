import { Link, createFileRoute } from "@tanstack/react-router";
import { Phone, Plus, Store as StoreIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { CallDialog } from "@/components/Chat";
import {
  CourierAlerts,
  CourierEmpty,
  CourierFrame,
  CourierLoading,
  CourierSignIn,
  courierQuietButton,
} from "@/components/Courier";
import { Picture } from "@/components/Picture";
import { ScreenHeader } from "@/components/ScreenHeader";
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
import {
  inviteNotice,
  invitesOf,
  linkedStoresOf,
  requestsSentOf,
  unpaidCents,
} from "@/lib/courier";
import { formatBRL } from "@/lib/cart";
import { pageHead } from "@/lib/head";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/entregador/lojas")({
  head: () => pageHead("Lojas | App do entregador", "As lojas onde você trabalha pelo app.", true),
  component: CourierStoresPage,
});

/** "Bairro, cidade" of the store, when it has an address. */
function placeOf(store: Store) {
  return store.address ? `${store.address.district}, ${store.address.city}` : "";
}

/** Tela 62 — Lojas (entregador), Etapa 26: Convites, Minhas lojas and Pedidos enviados. */
function CourierStoresPage() {
  const { ready, courierApp, courierAccount, catalog } = useApp();
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back="/entregador/lojas" />;
  const invites = invitesOf(courierApp, catalog, courierAccount);
  const linked = linkedStoresOf(courierApp, catalog, courierAccount);
  const sent = requestsSentOf(courierApp, catalog, courierAccount);
  const empty = invites.length + linked.length + sent.length === 0;

  const askButton = (
    <Link
      to="/entregador/lojas/procurar"
      className="mt-6 flex h-[58px] w-full items-center justify-center gap-2 rounded-full border-2 border-border bg-card text-[17px] font-bold"
    >
      <Plus className="size-5" strokeWidth={2.5} />
      Pedir para entrar numa loja
    </Link>
  );

  return (
    <CourierFrame active="lojas">
      <ScreenHeader title="Lojas" />
      <CourierAlerts />
      {empty ? (
        <CourierEmpty
          icon={StoreIcon}
          text="Você ainda não trabalha com nenhuma loja pelo app. Peça para entrar numa loja ou espere o convite."
        >
          {askButton}
        </CourierEmpty>
      ) : (
        <main className="space-y-7 px-5 pt-1">
          {invites.length > 0 && (
            <Section title="Convites">
              {invites.map((store) => (
                <InviteCard key={store.slug} store={store} />
              ))}
            </Section>
          )}
          {linked.length > 0 && (
            <Section title="Minhas lojas">
              {linked.map((store) => (
                <LinkedCard key={store.slug} store={store} />
              ))}
            </Section>
          )}
          {sent.length > 0 && (
            <Section title="Pedidos enviados">
              {sent.map((store) => (
                <SentCard key={store.slug} store={store} />
              ))}
            </Section>
          )}
          {askButton}
        </main>
      )}
    </CourierFrame>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-3 space-y-3">{children}</ul>
    </section>
  );
}

/** The store's photo, name and place, with its buttons below. */
function StoreCard({
  store,
  note,
  notice,
  children,
}: {
  store: Store;
  note?: string;
  /** Polimento 62: a short notice between the store and its buttons. */
  notice?: { id: string; text: string };
  children: ReactNode;
}) {
  const place = placeOf(store);
  return (
    <li className="rounded-3xl bg-background p-4">
      <div className="flex items-center gap-3.5">
        <Picture
          src={store.photo}
          alt={store.alt}
          width={56}
          height={56}
          loading="lazy"
          className="size-14 shrink-0 rounded-[16px] object-cover"
        />
        <div className="min-w-0 leading-snug">
          <h3 className="truncate text-[17px] font-bold">{store.name}</h3>
          {place && <p className="truncate text-[15px] text-muted-foreground">{place}</p>}
          {note && <p className="text-[15px] font-semibold text-secondary-foreground">{note}</p>}
        </div>
      </div>
      {notice && (
        <p
          id={notice.id}
          data-aviso-convite=""
          className="mt-3 rounded-2xl bg-tint-cream px-3.5 py-2.5 text-[15px] leading-snug"
        >
          {notice.text}
        </p>
      )}
      <div className="mt-3.5 flex flex-wrap gap-2">{children}</div>
    </li>
  );
}

function InviteCard({ store }: { store: Store }) {
  const { acceptInvite, refuseInvite } = useApp();
  const noticeId = `aviso-do-convite-${store.slug}`;
  return (
    <StoreCard store={store} notice={{ id: noticeId, text: inviteNotice(store.name) }}>
      <button
        type="button"
        aria-describedby={noticeId}
        onClick={() => acceptInvite(store.slug)}
        className="flex h-12 flex-1 items-center justify-center rounded-full bg-primary px-5 text-base font-bold text-primary-foreground"
      >
        Aceitar
      </button>
      <button
        type="button"
        onClick={() => refuseInvite(store.slug)}
        className={`flex-1 ${courierQuietButton}`}
      >
        Recusar
      </button>
    </StoreCard>
  );
}

function LinkedCard({ store }: { store: Store }) {
  const { leaveStore, orders, courierApp, catalog, courierAccount } = useApp();
  // Etapa 29: what the store still has to pay him stays for both after he leaves.
  const owed = courierAccount
    ? unpaidCents(orders, courierApp.payments, catalog, store.slug, courierAccount.phone)
    : 0;
  const [calling, setCalling] = useState(false);
  const [leaving, setLeaving] = useState(false);
  return (
    <StoreCard store={store}>
      {store.phone && (
        <button
          type="button"
          onClick={() => setCalling(true)}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-secondary px-4 text-base font-bold whitespace-nowrap text-secondary-foreground"
        >
          <Phone className="size-5" strokeWidth={2.25} />
          Ligar para a loja
        </button>
      )}
      <button
        type="button"
        onClick={() => setLeaving(true)}
        className={`flex-1 whitespace-nowrap ${courierQuietButton}`}
      >
        Sair da loja
      </button>
      {store.phone && (
        <CallDialog
          open={calling}
          onOpenChange={setCalling}
          title="Ligar para a loja"
          name={store.name}
          phone={store.phone}
        />
      )}
      <AlertDialog open={leaving} onOpenChange={setLeaving}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Sair da {store.name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              A loja tira você da lista de entregadores dela.
              {owed > 0 && ` A loja ainda vai te pagar ${formatBRL(owed)}.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={appMainButtonClass}
              onClick={() => leaveStore(store.slug)}
            >
              Confirmar
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </StoreCard>
  );
}

function SentCard({ store }: { store: Store }) {
  const { cancelRequest } = useApp();
  return (
    <StoreCard store={store} note="Aguardando a loja">
      <button
        type="button"
        onClick={() => cancelRequest(store.slug)}
        className={`flex-1 ${courierQuietButton}`}
      >
        Cancelar pedido
      </button>
    </StoreCard>
  );
}
