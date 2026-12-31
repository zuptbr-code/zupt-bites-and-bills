// Etapa 113 (docs/plano-cidades.md, seção 4): a cidade onde o entregador entrega. Fica guardada no
// celular dele (não no banco); Procurar loja mostra só as lojas dessa cidade quando a regra das
// cidades vale. Quem ainda não escolheu escolhe ao abrir Procurar loja.
import { MapPin } from "lucide-react";
import { useMemo } from "react";

import { CityDialog } from "@/components/CityPicker";
import { useCourierCity } from "@/components/useCities";
import type { City, CityRow } from "@/lib/cidades";

/** The same button as "Escolher a cidade" of the customer's Início (Etapa 112). */
const cityButtonClass =
  "mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground";

/** "Em qual cidade você entrega?": the cities liberated first; any city of the list by typing. */
export function CourierCityDialog({
  open,
  onOpenChange,
  rows,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rows: readonly CityRow[];
}) {
  const { city, choose } = useCourierCity();
  const liberated = useMemo(
    () =>
      rows
        .filter((row) => row.status === "liberada")
        .map((row): City => ({ code: row.code, name: row.name, uf: row.uf }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [rows],
  );
  return (
    <CityDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Em qual cidade você entrega?"
      current={city?.code ?? null}
      first={liberated}
      onPick={(next) => {
        choose(next);
        onOpenChange(false);
      }}
    />
  );
}

/** Procurar loja before the courier chose a city: one question, one button. */
export function ChooseCourierCity({ onChoose }: { onChoose: () => void }) {
  return (
    <div data-cidade-do-entregador="" className="mt-8 flex flex-col items-center text-center">
      <span
        aria-hidden
        className="flex size-20 items-center justify-center rounded-full bg-tint-mint text-brand"
      >
        <MapPin size={34} strokeWidth={1.5} />
      </span>
      <h2 className="mt-5 text-[19px] leading-snug font-bold">Em qual cidade você entrega?</h2>
      <p className="mt-1.5 text-base text-muted-foreground">Mostramos as lojas da sua cidade.</p>
      <button type="button" onClick={onChoose} className={cityButtonClass}>
        Escolher a cidade
      </button>
    </div>
  );
}
