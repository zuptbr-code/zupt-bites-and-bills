import { clockNow } from "@/lib/clock";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Bike, Camera, MapPin, PackageCheck, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import { useApp } from "@/components/AppProvider";
import {
  CourierAlerts,
  CourierEmpty,
  CourierFrame,
  CourierLoading,
  CourierSignIn,
  MapDialog,
  courierMainButton,
} from "@/components/Courier";
import { OnOff } from "@/components/Panel";
import { CourierAvatar } from "@/components/CourierAvatar";
import { CourierWaiting } from "@/components/CourierPush";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useMyCourierProfile } from "@/components/useMyCourierProfile";
import { formatBRL } from "@/lib/cart";
import { getStore } from "@/lib/catalog";
import {
  DECLINED_BY_HIM,
  acceptedByHim,
  chargeText,
  earnCents,
  linkedStoresOf,
  readyLong,
  readyMinutes,
  toPickUp,
  withMe,
} from "@/lib/courier";
import { pageHead } from "@/lib/head";
import { storeMapAddress } from "@/lib/maps";
import { acceptedOf, districtOf, statusName, type Order } from "@/lib/orders";

export const Route = createFileRoute("/entregador/")({
  validateSearch: z.object({ aba: linkText }),
  head: () =>
    pageHead("Entregas | App do entregador", "As entregas das lojas onde você trabalha.", true),
  component: DeliveriesPage,
});

const tabs = [
  { id: "pegar", name: "Para pegar" },
  { id: "comigo", name: "Comigo" },
] as const;

/**
 * Etapa 80 (plano do perfil do entregador): "Olá, Rafael" with his photo in a circle. Without a
 * photo, a camera with "Pôr foto" opens the Conta. Without the Etapa 80 parts in the banco, the
 * top is as before.
 */
function DeliveriesHeader({ name, email }: { name: string; email: string }) {
  const { state } = useMyCourierProfile(email);
  const firstName = name.split(" ")[0] ?? name;
  return (
    <ScreenHeader title={`Olá, ${firstName}`} subtitle="Entregas">
      {state.status === "ready" &&
        (state.photoUrl ? (
          <Link to="/entregador/conta" aria-label="Sua conta" className="shrink-0">
            <CourierAvatar name={name} photoUrl={state.photoUrl} className="size-12" />
          </Link>
        ) : (
          <Link
            to="/entregador/conta"
            className="flex size-12 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-border text-brand"
          >
            <Camera aria-hidden className="size-5" strokeWidth={2} />
            <span className="text-[10px] leading-none font-bold">Pôr foto</span>
          </Link>
        ))}
    </ScreenHeader>
  );
}

/**
 * Tela 58 — Entregas (Etapas 26 and 27): Disponível, Para pegar and Comigo. Without a linked
 * store (and nothing with him), the way to Lojas.
 */
function DeliveriesPage() {
  const { aba } = Route.useSearch();
  const { ready, orders, courierApp, courierAccount, catalog, setCourierAvailable } = useApp();
  const [taken, setTaken] = useState<string | null>(null);
  const now = useNow();
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back="/entregador" />;
  const linked = linkedStoresOf(courierApp, catalog, courierAccount);
  const toPick = toPickUp(courierApp, catalog, orders, courierAccount);
  const mine = withMe(orders, courierAccount);
  const tab = aba === "comigo" ? "comigo" : "pegar";
  const available = courierAccount.available;

  if (linked.length === 0 && mine.length === 0) {
    return (
      <CourierFrame active="entregas">
        <DeliveriesHeader name={courierAccount.name} email={courierAccount.email} />
        <CourierEmpty icon={Store} text="Você ainda não trabalha com nenhuma loja pelo app.">
          <Link to="/entregador/lojas" className={`mt-7 ${courierMainButton}`}>
            Ver lojas
          </Link>
        </CourierEmpty>
      </CourierFrame>
    );
  }

  const counts = { pegar: toPick.length, comigo: mine.length };

  return (
    <CourierFrame active="entregas">
      <DeliveriesHeader name={courierAccount.name} email={courierAccount.email} />
      <CourierAlerts withView={false} />
      <div className="px-5">
        <div
          className={`flex items-center justify-between gap-3 rounded-3xl p-4 ${available ? "bg-tint-mint" : "bg-background"}`}
        >
          <span className="text-[17px] font-bold">{available ? "Disponível" : "Indisponível"}</span>
          <OnOff on={available} label="Disponível" onChange={setCourierAvailable} />
        </div>
      </div>

      <nav
        aria-label="Entregas"
        className="sticky top-[env(safe-area-inset-top)] z-10 mt-3 grid grid-cols-2 border-b border-border bg-card px-3"
      >
        {tabs.map((item) => {
          const active = item.id === tab;
          return (
            <Link
              key={item.id}
              to="/entregador"
              search={{ aba: item.id }}
              replace
              aria-current={active ? "page" : undefined}
              className={`flex h-[66px] min-w-0 flex-col items-center justify-center gap-1 border-b-[3px] text-[14px] whitespace-nowrap ${active ? "border-primary font-bold text-foreground" : "border-transparent font-medium text-muted-foreground"}`}
            >
              <span
                className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-sm font-bold ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
              >
                {counts[item.id]}
              </span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <main className="px-5">
        {taken && (
          <p role="alert" className="mt-4 rounded-3xl bg-tint-pink p-4 text-base font-semibold">
            {taken}
          </p>
        )}
        {tab === "pegar" ? (
          !available ? (
            <CourierEmpty
              icon={Bike}
              text="Você está indisponível. Ligue o Disponível para receber chamados."
            />
          ) : toPick.length === 0 ? (
            // Etapa 95 (D1): with the aviso off on this phone, the phrase says so, with "Ligar aviso".
            <CourierWaiting />
          ) : (
            <ul className="mt-4 space-y-3">
              {toPick.map((order) => (
                <PickUpCard
                  key={order.number}
                  order={order}
                  now={now}
                  mine={acceptedByHim(order, courierAccount)}
                  onTaken={setTaken}
                />
              ))}
            </ul>
          )
        ) : mine.length === 0 ? (
          <CourierEmpty icon={PackageCheck} text="Nenhuma entrega com você agora." />
        ) : (
          <ul className="mt-4 space-y-3">
            {mine.map((order) => (
              <WithMeCard key={order.number} order={order} />
            ))}
          </ul>
        )}
      </main>
    </CourierFrame>
  );
}

/** The clock for "Pronto há 3 min", every 30 seconds. */
function useNow() {
  const [now, setNow] = useState(() => clockNow());
  useEffect(() => {
    const timer = setInterval(() => setNow(clockNow()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function PickUpCard({
  order,
  now,
  mine,
  onTaken,
}: {
  order: Order;
  now: Date;
  /** Etapa 117: he accepted this corrida (then Peguei o pedido; before, Aceitar). */
  mine: boolean;
  onTaken: (message: string | null) => void;
}) {
  const { pickUpOrder, acceptOrder, declineOrder } = useApp();
  const navigate = useNavigate();
  const [map, setMap] = useState(false);
  const store = getStore(order.storeSlug);
  const storeMap = storeMapAddress(store?.address ?? null);
  const district = districtOf(order);
  const earn = earnCents(order, store);
  const minutes = readyMinutes(order, now);
  const pick = () => {
    const result = pickUpOrder(order.number);
    if (result === true) {
      onTaken(null);
      void navigate({ to: "/entregador/entrega/$numero", params: { numero: order.number } });
    } else if (typeof result === "string") {
      onTaken(result);
    }
  };
  // Etapa 117 (plano do "Aceitar" e "Recusar", caminho B): first he accepts the corrida; the
  // customer hears nothing until Peguei o pedido.
  const acceptIt = () => {
    const result = acceptOrder(order.number);
    onTaken(typeof result === "string" ? result : null);
  };
  const declineIt = () => {
    if (declineOrder(order.number)) onTaken(DECLINED_BY_HIM);
  };
  const accepted = mine ? acceptedOf(order) : null;
  return (
    <li className="rounded-3xl border border-border bg-card p-4">
      <Link
        to="/entregador/entrega/$numero"
        params={{ numero: order.number }}
        className="block leading-snug"
      >
        <span className="block text-[17px] font-bold">
          {store?.name ?? "Loja"}
          {store?.address?.district && (
            <span className="font-medium text-muted-foreground"> · {store.address.district}</span>
          )}
        </span>
        <span className="block text-[15px] font-semibold">Pedido {order.number}</span>
        {district && (
          <span className="block text-[15px] text-muted-foreground">Cliente em {district}</span>
        )}
        {earn !== null && (
          <span className="mt-1 block text-[17px] font-bold">Você ganha {formatBRL(earn)}</span>
        )}
        <span className="block text-[15px] text-muted-foreground">{chargeText(order)}</span>
        {/* Etapa 84 (P8): from 10 minutes, pink: the store is waiting. */}
        <span
          className={`mt-1.5 inline-flex h-7 items-center rounded-full px-3 text-sm font-semibold ${readyLong(minutes) ? "bg-primary text-primary-foreground" : "bg-tint-cream text-brand"}`}
        >
          Pronto há {minutes} min
        </span>
        {accepted && (
          <span className="mt-1.5 ml-1.5 inline-flex h-7 items-center rounded-full bg-tint-mint px-3 text-sm font-semibold text-brand">
            Você aceitou às {accepted.at}
          </span>
        )}
      </Link>
      {mine ? (
        <button type="button" onClick={pick} className={`mt-3 ${courierMainButton}`}>
          Peguei o pedido
        </button>
      ) : (
        <>
          <button type="button" onClick={acceptIt} className={`mt-3 ${courierMainButton}`}>
            Aceitar
          </button>
          <button
            type="button"
            onClick={declineIt}
            className="mt-2 flex h-12 w-full items-center justify-center rounded-full border border-border bg-card text-base font-bold"
          >
            Não posso agora
          </button>
        </>
      )}
      {/* Etapa 28: the store's address in Google Maps or Waze. */}
      {storeMap && (
        <>
          <button
            type="button"
            onClick={() => setMap(true)}
            className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-base font-bold"
          >
            <MapPin className="size-5" strokeWidth={2.25} />
            Abrir a loja no mapa
          </button>
          <MapDialog open={map} onOpenChange={setMap} address={storeMap} />
        </>
      )}
    </li>
  );
}

function WithMeCard({ order }: { order: Order }) {
  const store = getStore(order.storeSlug);
  return (
    <li>
      <Link
        to="/entregador/entrega/$numero"
        params={{ numero: order.number }}
        className="block rounded-3xl border border-border bg-card p-4 leading-snug"
      >
        <span className="block text-[17px] font-bold">{store?.name ?? "Loja"}</span>
        <span className="block text-[15px] font-semibold">Pedido {order.number}</span>
        {districtOf(order) && (
          <span className="block text-[15px] text-muted-foreground">
            Cliente em {districtOf(order)}
          </span>
        )}
        <span className="mt-1.5 inline-flex h-7 items-center rounded-full bg-tint-mint px-3 text-sm font-semibold text-brand">
          {statusName[order.status]}
        </span>
      </Link>
    </li>
  );
}
