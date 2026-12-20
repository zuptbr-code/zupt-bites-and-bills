import { Link, createFileRoute } from "@tanstack/react-router";
import { Package, Store } from "lucide-react";

import { useApp } from "@/components/AppProvider";
import {
  CourierEmpty,
  CourierFrame,
  CourierLoading,
  CourierSignIn,
  courierMainButton,
} from "@/components/Courier";
import { ScreenHeader } from "@/components/ScreenHeader";
import { linkedStoresOf } from "@/lib/courier";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/entregador/")({
  head: () =>
    pageHead("Entregas | App do entregador", "As entregas das lojas onde você trabalha.", true),
  component: DeliveriesPage,
});

/**
 * Tela 58 — Entregas (Etapa 26): without a linked store, the way to Lojas. Para pegar, Comigo
 * and Disponível come in Etapa 27.
 */
function DeliveriesPage() {
  const { ready, courierApp, courierAccount, catalog } = useApp();
  if (!ready) return <CourierLoading />;
  if (!courierAccount) return <CourierSignIn back="/entregador" />;
  const firstName = courierAccount.name.split(" ")[0] ?? courierAccount.name;
  const linked = linkedStoresOf(courierApp, catalog, courierAccount);

  return (
    <CourierFrame active="entregas">
      <ScreenHeader title={`Olá, ${firstName}`} subtitle="Entregas" />
      {linked.length === 0 ? (
        <CourierEmpty icon={Store} text="Você ainda não trabalha com nenhuma loja pelo app.">
          <Link to="/entregador/lojas" className={`mt-7 ${courierMainButton}`}>
            Ver lojas
          </Link>
        </CourierEmpty>
      ) : (
        <CourierEmpty icon={Package} text="Nenhuma entrega para pegar agora." />
      )}
    </CourierFrame>
  );
}
