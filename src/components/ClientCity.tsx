// Etapa 112 (docs/plano-cidades.md, seção 4): o app do cliente por cidade. As peças que o Início, a
// Buscar, os Favoritos, os Pedidos e a Sacola dividem: as lojas da cidade do cliente, a escolha da
// cidade (D2), a cidade do endereço antigo (D6) e a cidade ainda não liberada ou pausada (D3).
import { ChevronDown, MapPin } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { useApp } from "@/components/AppProvider";
import { CityDialog } from "@/components/CityPicker";
import { StoreRowsSkeleton } from "@/components/HomeSkeleton";
import { addressLine } from "@/lib/addresses";
import { cityLabel, type City } from "@/lib/cidades";

const cityButtonClass =
  "mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground disabled:opacity-60";

/** "Em qual cidade você está?" (D2): the cities liberated first; any city of the list by typing. */
export function ChooseCityDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { cities } = useApp();
  const liberated = useMemo(
    () =>
      (cities.rows ?? [])
        .filter((row) => row.status === "liberada")
        .map((row): City => ({ code: row.code, name: row.name, uf: row.uf }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [cities.rows],
  );
  const current = cities.client.kind === "cidade" ? cities.client.city.code : null;
  return (
    <CityDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Em qual cidade você está?"
      current={current}
      first={liberated}
      onPick={(city) => {
        cities.choose(city);
        onOpenChange(false);
      }}
    />
  );
}

/**
 * The address written by hand before Etapa 112, with a city that is not in the list (D6): the
 * customer picks it once, and the address keeps the list's name ("Londrina - PR").
 */
export function AddressCityDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { address, saveAddress } = useApp();
  return (
    <CityDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Escolha a cidade do endereço"
      onPick={(city) => {
        if (address) saveAddress({ ...address, city: cityLabel(city) });
        onOpenChange(false);
      }}
    />
  );
}

/**
 * Início, the line of the address: with no address and two or more cities liberated (D2), the
 * city chosen (or "Escolha a cidade") to change it; otherwise `children` (the address line).
 */
export function HeaderCity({ children }: { children: ReactNode }) {
  const { cities, address } = useApp();
  const [open, setOpen] = useState(false);
  const { client } = cities;
  const shows =
    !address &&
    (client.kind === "escolher" || (client.kind === "cidade" && client.from === "escolha"));
  if (!shows) return children;
  const name = client.kind === "cidade" ? cityLabel(client.city) : null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={name ? `Cidade: ${name}. Trocar` : "Escolha a cidade"}
        className="mt-3 flex h-11 w-fit max-w-full items-center gap-2 text-base font-medium"
      >
        <MapPin className="size-5 shrink-0 text-brand-pink" strokeWidth={2} />
        <span className="min-w-0 truncate">{name ?? "Escolha a cidade"}</span>
        <ChevronDown className="ml-1 size-4 shrink-0" strokeWidth={2.25} />
      </button>
      <ChooseCityDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

function Block({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div data-cidade-do-cliente="" className="mt-6 flex flex-col items-center text-center">
      <span
        aria-hidden
        className="flex size-20 items-center justify-center rounded-full bg-tint-mint text-brand"
      >
        <MapPin size={34} strokeWidth={1.5} />
      </span>
      <div role="status">
        <h3 className="mt-5 text-[19px] leading-snug font-bold">{title}</h3>
        {text && <p className="mt-1.5 text-base break-words text-muted-foreground">{text}</p>}
      </div>
      {children}
    </div>
  );
}

/** "O Zupz ainda não chegou na sua cidade", with "Me avise quando chegar" (D3). */
function NotArrived({ city }: { city: City }) {
  const { cities } = useApp();
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const name = cityLabel(city);
  return (
    <Block title="O Zupz ainda não chegou na sua cidade" text={name}>
      {cities.asked(city.code) ? (
        <p role="status" className="mt-5 text-base font-semibold text-brand">
          Pronto! Vamos avisar quando o Zupz chegar em {name}.
        </p>
      ) : (
        <button
          type="button"
          disabled={sending}
          onClick={() => {
            setSending(true);
            setFailed(false);
            void cities.ask(city).then((saved) => {
              setSending(false);
              setFailed(!saved);
            });
          }}
          className={cityButtonClass}
        >
          {sending ? "Enviando…" : "Me avise quando chegar"}
        </button>
      )}
      {failed && (
        <p role="alert" className="mt-3 text-base font-semibold text-secondary-foreground">
          Não deu para pedir o aviso. Confira a internet e tente de novo.
        </p>
      )}
    </Block>
  );
}

/**
 * In place of the stores (Início, Buscar and Favoritos) when the customer's city has none to show:
 * the city to pick (D2, D6), not liberated yet (D3) or paused; while the cities are read the first
 * time, the shapes of the stores. Null when the stores show.
 */
export function CityBlock() {
  const { cities, address } = useApp();
  const [open, setOpen] = useState(false);
  const { client } = cities;
  if (client.kind === "carregando") {
    return (
      <div role="status" aria-busy="true">
        <span className="sr-only">Carregando as lojas…</span>
        <StoreRowsSkeleton />
      </div>
    );
  }
  if (client.kind === "escolher") {
    return (
      <Block title="Em qual cidade você está?">
        <button type="button" onClick={() => setOpen(true)} className={cityButtonClass}>
          Escolher a cidade
        </button>
        <ChooseCityDialog open={open} onOpenChange={setOpen} />
      </Block>
    );
  }
  if (client.kind === "sem-cidade") {
    return (
      <Block
        title="Escolha a cidade do endereço"
        {...(address ? { text: addressLine(address) } : {})}
      >
        <button type="button" onClick={() => setOpen(true)} className={cityButtonClass}>
          Escolher a cidade
        </button>
        <AddressCityDialog open={open} onOpenChange={setOpen} />
      </Block>
    );
  }
  if (client.kind !== "cidade" || client.state === "liberada") return null;
  if (client.state === "pausada") {
    return (
      <Block
        title="O Zupz está pausado na sua cidade por enquanto."
        text={cityLabel(client.city)}
      />
    );
  }
  return <NotArrived city={client.city} />;
}
