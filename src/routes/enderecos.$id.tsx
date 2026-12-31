import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { CityField } from "@/components/CityPicker";
import { TextField } from "@/components/Field";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ScreenNotFound } from "@/components/ScreenMessage";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { straightToBag } from "@/lib/addresses";
import { addressCityError, cityFromText, cityLabel } from "@/lib/cidades";
import { loadCityList } from "@/lib/cidades-lista";
import { pageHead } from "@/lib/head";
import type { Address } from "@/lib/sample-data";

export const Route = createFileRoute("/enderecos/$id")({
  validateSearch: z.object({ de: linkText }),
  head: () => pageHead("Endereço | Zupz", "Adicione ou edite um endereço de entrega.", true),
  component: AddressFormPage,
});

type FieldName = Exclude<keyof Address, "id">;

const fields: {
  name: FieldName;
  label: string;
  placeholder: string;
  required: boolean;
  max: number;
}[] = [
  { name: "label", label: "Apelido", placeholder: "Ex.: Casa", required: true, max: 30 },
  { name: "street", label: "Rua", placeholder: "Nome da rua ou avenida", required: true, max: 80 },
  { name: "number", label: "Número", placeholder: "Ex.: 120", required: true, max: 10 },
  {
    name: "complement",
    label: "Complemento",
    placeholder: "Apartamento, bloco, sala",
    required: false,
    max: 40,
  },
  { name: "district", label: "Bairro", placeholder: "Nome do bairro", required: true, max: 50 },
  { name: "city", label: "Cidade", placeholder: "Nome da cidade", required: true, max: 50 },
  {
    name: "reference",
    label: "Referência",
    placeholder: "Ex.: perto da praça",
    required: false,
    max: 60,
  },
];

const blank: Address = {
  id: "",
  label: "",
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  reference: "",
};

function AddressFormPage() {
  const { id } = Route.useParams();
  const { de } = Route.useSearch();
  const { addresses, saveAddress, removeAddress, chooseAddress } = useApp();
  const navigate = useNavigate();
  const isNew = id === "novo";
  const existing = addresses.find((item) => item.id === id);
  const [form, setForm] = useState<Address>(existing ?? blank);
  // Etapa 112 (docs/plano-cidades.md): the city comes from the list ("Londrina - PR"), saved as
  // that name; its number stays only here, to know it was picked.
  const [cityCode, setCityCode] = useState<number | undefined>(undefined);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const from = de ? { de } : {};
  // A city written by hand before ("Pouso Alegre") comes picked when only one city of the list
  // has that name; otherwise the customer picks it.
  const oldCity = existing?.city.trim() ?? "";
  useEffect(() => {
    if (!oldCity) return;
    let alive = true;
    loadCityList().then(
      (list) => {
        const city = cityFromText(list, oldCity);
        if (!alive || !city) return;
        setForm((current) =>
          current.city === oldCity || current.city.trim() === oldCity
            ? { ...current, city: cityLabel(city) }
            : current,
        );
        setCityCode((current) => current ?? city.code);
      },
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [oldCity]);

  if (!isNew && !existing) {
    return (
      <ScreenNotFound title="Endereço não encontrado" text="Este endereço não está na sua lista." />
    );
  }

  const backToList = () => void navigate({ to: "/enderecos", search: from });

  const save = () => {
    const clean = { ...form };
    const found: Partial<Record<FieldName, string>> = {};
    for (const field of fields) {
      clean[field.name] = form[field.name].trim().slice(0, field.max);
      if (field.required && !clean[field.name])
        found[field.name] = `Preencha ${field.label.toLowerCase()}.`;
    }
    const cityError = addressCityError(clean.city, cityCode);
    if (cityError) found.city = cityError;
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const saved = { ...clean, id: isNew ? `endereco-${Date.now()}` : id };
    saveAddress(saved);
    // Polimento 59: the first address, added from the bag, is chosen and the bag opens again.
    if (straightToBag(isNew, de, addresses.length)) {
      chooseAddress(saved.id);
      void navigate({ to: "/sacola" });
      return;
    }
    backToList();
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title={isNew ? "Novo endereço" : "Editar endereço"}>
        <Link to="/enderecos" search={from} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <form
        id="endereco"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="space-y-4 px-5 pt-2"
      >
        {fields.map((field) =>
          field.name === "city" ? (
            <CityField
              key={field.name}
              label={field.label}
              value={form.city}
              code={cityCode}
              error={errors.city}
              onPick={(city) => {
                setForm((current) => ({ ...current, city: cityLabel(city) }));
                setCityCode(city.code);
              }}
            />
          ) : (
            <TextField
              key={field.name}
              label={field.required ? field.label : `${field.label} (opcional)`}
              placeholder={field.placeholder}
              maxLength={field.max}
              value={form[field.name]}
              error={errors[field.name]}
              onChange={(event) =>
                setForm((current) => ({ ...current, [field.name]: event.target.value }))
              }
            />
          ),
        )}

        {!isNew && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="flex h-12 items-center gap-2.5 text-base font-bold text-secondary-foreground"
              >
                <Trash2 className="size-5" strokeWidth={2} />
                Apagar endereço
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className={appDialogClass}>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Apagar endereço?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  {existing?.label} sai da sua lista de endereços.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => {
                    removeAddress(id);
                    backToList();
                  }}
                >
                  Apagar
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Manter</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </form>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="submit"
          form="endereco"
          className="h-[58px] w-full rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar endereço
        </button>
      </div>
    </div>
  );
}
