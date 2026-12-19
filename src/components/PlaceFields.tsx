import { Phone } from "lucide-react";

import { TextField } from "@/components/Field";
import { placeFields, type PlaceForm } from "@/lib/catalog";

/** Endereço e contato: the store address and phone (tela 37 and Cadastrar loja, passo 2). */
export function PlaceFields({
  form,
  errors,
  onChange,
}: {
  form: PlaceForm;
  errors: Partial<Record<keyof PlaceForm, string>>;
  onChange: (field: keyof PlaceForm, value: string) => void;
}) {
  return (
    <>
      {placeFields.map((field) => (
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
      ))}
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
