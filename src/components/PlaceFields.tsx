import { Phone } from "lucide-react";
import { useEffect } from "react";

import { CityField } from "@/components/CityPicker";
import { TextField } from "@/components/Field";
import { placeFields, type PlaceForm, type PlaceTextField } from "@/lib/catalog";
import { cityFromText, cityLabel, needsCityList } from "@/lib/cidades";
import { loadCityList } from "@/lib/cidades-lista";

/** Endereço e contato: the store address and phone (tela 37 and Cadastrar loja, passo 2). */
export function PlaceFields({
  form,
  errors,
  onChange,
  onCity,
}: {
  form: PlaceForm;
  errors: Partial<Record<keyof PlaceForm, string>>;
  onChange: (field: PlaceTextField | "phone", value: string) => void;
  /** Etapa 111: the city picked in the list, with its number. */
  onCity: (city: Pick<PlaceForm, "city" | "cityCode">) => void;
}) {
  // Etapa 111: a city written by hand before ("Pouso Alegre") comes picked when only one city of
  // the list has that name; otherwise the store picks it.
  const oldCity = needsCityList(form) ? form.city : "";
  useEffect(() => {
    if (!oldCity) return;
    let alive = true;
    loadCityList().then(
      (list) => {
        const city = cityFromText(list, oldCity);
        if (alive && city) onCity({ city: cityLabel(city), cityCode: city.code });
      },
      () => {},
    );
    return () => {
      alive = false;
    };
    // Only when the old city changes; `onCity` is a new function at each screen update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [oldCity]);

  return (
    <>
      {placeFields.map((field) =>
        field.name === "city" ? (
          <CityField
            key={field.name}
            label={field.label}
            value={form.city}
            code={form.cityCode}
            error={errors.city}
            onPick={(city) => onCity({ city: cityLabel(city), cityCode: city.code })}
          />
        ) : (
          <TextField
            key={field.name}
            label={field.required ? field.label : `${field.label} (opcional)`}
            placeholder={field.placeholder}
            maxLength={field.max}
            autoComplete="off"
            value={form[field.name]}
            error={errors[field.name]}
            onChange={(event) => onChange(field.name, event.target.value)}
          />
        ),
      )}
      <TextField
        label="Celular da loja"
        icon={Phone}
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        placeholder="(00) 00000-0000"
        value={form.phone}
        error={errors.phone}
        onChange={(event) => onChange("phone", event.target.value)}
      />
    </>
  );
}
