// Etapa 111 (docs/plano-cidades.md): escolher a cidade na lista do IBGE, digitando as primeiras
// letras. A loja (cadastro e Endereço e contato) e o dono (Liberar cidade) usam a mesma janela.
import * as Dialog from "@radix-ui/react-dialog";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { useId, useRef, useState } from "react";

import { boxClass } from "@/components/Field";
import { useCityList } from "@/components/useCities";
import { isCityCode, searchCities, type City } from "@/lib/cidades";

/**
 * The window "Escolha a cidade": a field for the first letters and the cities that match (up to
 * 30), best first. Full screen on the phone, a card on the computer.
 */
export function CityDialog({
  open,
  onOpenChange,
  title = "Escolha a cidade",
  current = null,
  first = [],
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  /** The city chosen now, marked in the list. */
  current?: number | null;
  /** Etapa 112: the cities shown before anything is typed (the cities liberated). */
  first?: readonly City[];
  onPick: (city: City) => void;
}) {
  const { list, retry } = useCityList(open);
  const [text, setText] = useState("");
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const found = Array.isArray(list) ? searchCities(list, text) : [];
  const typed = text.replace(/\s/g, "").length;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setText("");
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          // The field gets the focus (and the phone opens the keyboard), not the Fechar button.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            input.current?.focus();
          }}
          className="fixed inset-0 z-50 flex flex-col bg-card pt-[env(safe-area-inset-top)] outline-hidden sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(600px,calc(100vh-48px))] sm:w-[440px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:pt-0"
        >
          <div className="flex items-center gap-3 px-5 pt-[18px] pb-3">
            {/* Etapa 113: a long question wraps on a small phone (320) instead of being cut. */}
            <Dialog.Title className="min-w-0 flex-1 text-2xl font-bold break-words">
              {title}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Fechar"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background"
            >
              <X className="size-5" strokeWidth={2.25} />
            </Dialog.Close>
          </div>
          <div className="px-5 pb-3">
            <label htmlFor={inputId} className="sr-only">
              Nome da cidade
            </label>
            <div className={`flex h-[58px] items-center gap-3 px-5 ${boxClass}`}>
              <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
              <input
                ref={input}
                id={inputId}
                type="search"
                autoComplete="off"
                maxLength={60}
                placeholder="Digite o nome da cidade"
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && found[0]) {
                    event.preventDefault();
                    onPick(found[0]);
                  }
                }}
                className="h-full min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {list === "erro" ? (
              <div role="alert" className="pt-6 text-center">
                <p className="text-base">
                  Não deu para carregar as cidades. Confira a internet e tente de novo.
                </p>
                <button
                  type="button"
                  onClick={retry}
                  className="mt-4 h-12 rounded-full border border-border bg-card px-6 text-base font-bold"
                >
                  Tentar de novo
                </button>
              </div>
            ) : list === null ? (
              <p role="status" className="pt-6 text-center text-base text-muted-foreground">
                Carregando as cidades…
              </p>
            ) : typed < 2 ? (
              <>
                <p className="pt-6 text-center text-base text-muted-foreground">
                  Digite as primeiras letras da cidade.
                </p>
                {first.length > 0 && (
                  <CityList cities={first} current={current} onPick={onPick} className="mt-3" />
                )}
              </>
            ) : found.length === 0 ? (
              <p role="status" className="pt-6 text-center text-base text-muted-foreground">
                Nenhuma cidade com esse nome.
              </p>
            ) : (
              <CityList cities={found} current={current} onPick={onPick} />
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function CityList({
  cities,
  current,
  onPick,
  className = "",
}: {
  cities: readonly City[];
  current: number | null;
  onPick: (city: City) => void;
  className?: string;
}) {
  return (
    <ul aria-label="Cidades" className={`divide-y divide-border ${className}`}>
      {cities.map((city) => (
        <li key={city.code}>
          <button
            type="button"
            onClick={() => onPick(city)}
            className="flex min-h-14 w-full items-center gap-3 py-3 text-left text-[17px]"
          >
            <span className="min-w-0 flex-1">
              <span className="font-semibold">{city.name}</span>
              <span className="text-muted-foreground"> - {city.uf}</span>
            </span>
            {city.code === current && (
              <Check
                aria-label="Escolhida"
                className="size-5 shrink-0 text-brand"
                strokeWidth={2.5}
              />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * The field "Cidade" of the store address: shows the city picked ("Londrina - PR") or "Escolha a
 * cidade", and opens the window to pick it.
 */
export function CityField({
  label,
  value,
  code,
  error,
  onPick,
}: {
  label: string;
  value: string;
  code: number | undefined;
  error?: string | undefined;
  onPick: (city: City) => void;
}) {
  const [open, setOpen] = useState(false);
  const labelId = useId();
  const picked = isCityCode(code) && value.trim() !== "";
  return (
    <div>
      <p id={labelId} className="block text-[15px] font-bold">
        {label}
      </p>
      <button
        type="button"
        // The name says the field and what is chosen: "Cidade, Londrina - PR".
        aria-labelledby={`${labelId} ${labelId}-valor`}
        aria-describedby={error ? `${labelId}-erro` : undefined}
        aria-invalid={error ? true : undefined}
        onClick={() => setOpen(true)}
        className={`mt-2 flex h-[58px] w-full items-center gap-3 px-5 text-left ${boxClass}`}
      >
        <span
          id={`${labelId}-valor`}
          className={`min-w-0 flex-1 truncate ${picked ? "" : "text-muted-foreground"}`}
        >
          {picked ? value : "Escolha a cidade"}
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
      </button>
      {error && (
        <p
          id={`${labelId}-erro`}
          role="alert"
          className="mt-1.5 text-sm font-semibold text-secondary-foreground"
        >
          {error}
        </p>
      )}
      <CityDialog
        open={open}
        onOpenChange={setOpen}
        current={picked ? code : null}
        onPick={(city) => {
          onPick(city);
          setOpen(false);
        }}
      />
    </div>
  );
}
