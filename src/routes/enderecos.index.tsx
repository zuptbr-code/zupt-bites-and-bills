import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Briefcase, House, MapPin, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import { useApp } from "@/components/AppProvider";
import { BackIcon, ChoiceDot, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { addressDetail, addressLine, returnPath } from "@/lib/addresses";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/enderecos/")({
  validateSearch: z.object({ de: linkText }),
  head: () =>
    pageHead(
      "Onde entregar? | Zupt",
      "Escolha, adicione ou edite os seus endereços de entrega.",
      true,
    ),
  component: AddressesPage,
});

function iconFor(label: string) {
  const name = label.trim().toLowerCase();
  if (name === "casa") return House;
  if (name === "trabalho") return Briefcase;
  return MapPin;
}

function AddressesPage() {
  const { de } = Route.useSearch();
  const { addresses, address, chooseAddress } = useApp();
  const navigate = useNavigate();
  const [picked, setPicked] = useState(address?.id ?? null);
  const chosen = addresses.find((item) => item.id === picked) ?? address;
  const from = de ? { de } : {};

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-32">
      <ScreenHeader title="Onde entregar?">
        <Link to={returnPath(de)} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5">
        {addresses.length === 0 && (
          <p className="mt-3 text-base text-muted-foreground">
            Você ainda não tem endereço. Adicione um para receber o pedido.
          </p>
        )}
        <div role="radiogroup" aria-label="Endereços" className="mt-2 space-y-3.5">
          {addresses.map((item) => {
            const on = chosen?.id === item.id;
            const Icon = iconFor(item.label);
            return (
              <div
                key={item.id}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 rounded-[28px] border-2 bg-card p-[18px] ${on ? "border-primary" : "border-border"}`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPicked(item.id)}
                  className="grid grid-cols-[auto_minmax(0,1fr)] gap-3.5 text-left"
                >
                  <ChoiceDot chosen={on} />
                  <span className="min-w-0 leading-snug">
                    <span className="flex items-center gap-2 text-[17px] font-bold">
                      <Icon className="size-5 shrink-0 text-brand" strokeWidth={2} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="mt-1.5 block text-base">{addressLine(item)}</span>
                    <span className="block text-[15px] text-muted-foreground">
                      {addressDetail(item)}
                    </span>
                  </span>
                </button>
                <Link
                  to="/enderecos/$id"
                  params={{ id: item.id }}
                  search={from}
                  aria-label={`Editar o endereço ${item.label}`}
                  className="flex size-11 items-center justify-center rounded-full bg-tint-mint text-brand"
                >
                  <Pencil className="size-5" strokeWidth={2} />
                </Link>
              </div>
            );
          })}
        </div>

        <Link
          to="/enderecos/$id"
          params={{ id: "novo" }}
          search={from}
          className="mt-4 flex h-14 items-center justify-center gap-2.5 rounded-full border-2 border-brand text-base font-bold text-brand"
        >
          <Plus className="size-5" strokeWidth={2.5} />
          Adicionar endereço
        </Link>
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={!chosen}
          onClick={() => {
            if (!chosen) return;
            chooseAddress(chosen.id);
            void navigate({ to: returnPath(de) });
          }}
          className="h-[58px] w-full rounded-full bg-primary text-[17px] font-bold text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
        >
          Entregar aqui
        </button>
      </div>
    </div>
  );
}
