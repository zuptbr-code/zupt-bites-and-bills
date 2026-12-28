// Etapa 80 (plano do perfil do entregador, docs/plano-perfil-entregador.md): a foto, o veículo
// (com o modelo e a cor), a placa e a chave Pix do entregador. Tudo opcional, como a foto: ele
// trabalha sem. Só a placa é pedida quando ele escolhe moto ou carro (o banco confere o mesmo).
import { PIX_KEY_LENGTH } from "./finance";
import type { Order } from "./orders";
import { phoneDigits } from "./validation";

export type Vehicle = "moto" | "bicicleta" | "carro" | "a-pe";

export const VEHICLES: { id: Vehicle; name: string }[] = [
  { id: "moto", name: "Moto" },
  { id: "bicicleta", name: "Bicicleta" },
  { id: "carro", name: "Carro" },
  { id: "a-pe", name: "A pé" },
];

/** O perfil do entregador: o caminho da foto no lugar fechado, o veículo, o modelo e a placa. */
export type CourierDetails = {
  photo: string | null;
  vehicle: Vehicle | null;
  vehicleModel: string;
  plate: string;
};

export const NO_DETAILS: CourierDetails = {
  photo: null,
  vehicle: null,
  vehicleModel: "",
  plate: "",
};

export const MODEL_LENGTH = 40;

export const PHOTO_HINT =
  "Foto do rosto, de frente, sem capacete e sem óculos escuros, para o cliente reconhecer você.";
export const ADD_PHOTO_NUDGE = "Adicione sua foto: o cliente confia mais.";
export const PIX_HINT = "As lojas onde você trabalha usam esta chave para pagar você.";
export const MODEL_PLACEHOLDER = "Ex.: Honda CG preta";

export const PLATE_MISSING = "Digite a placa.";
export const PLATE_WRONG = "Digite a placa como ABC1234 ou ABC1D23.";
export const MODEL_TOO_LONG = `Use até ${MODEL_LENGTH} letras.`;
export const PIX_TOO_LONG = `A chave Pix tem até ${PIX_KEY_LENGTH} letras.`;

export function isVehicle(value: unknown): value is Vehicle {
  return VEHICLES.some((one) => one.id === value);
}

/** Moto e carro têm placa. */
export function needsPlate(vehicle: Vehicle | null) {
  return vehicle === "moto" || vehicle === "carro";
}

/** A pé não tem modelo. */
export function hasModel(vehicle: Vehicle | null) {
  return vehicle !== null && vehicle !== "a-pe";
}

/** A placa só com letras e números, em maiúsculas, como o banco guarda ("abc-1d23" → "ABC1D23"). */
export function cleanPlate(text: string) {
  return text
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 7);
}

/** Placa do Brasil: a antiga (ABC1234) ou a do Mercosul (ABC1D23). */
export function isPlate(text: string) {
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(text);
}

/** O que é guardado: sem modelo a pé, sem placa fora de moto e carro, sem espaços sobrando. */
export function cleanDetails(details: CourierDetails): CourierDetails {
  const vehicle = details.vehicle;
  const model = details.vehicleModel.trim().replace(/\s+/g, " ");
  return {
    photo: details.photo,
    vehicle,
    vehicleModel: hasModel(vehicle) ? model : "",
    plate: needsPlate(vehicle) ? cleanPlate(details.plate) : "",
  };
}

export type DetailsErrors = { vehicleModel?: string; plate?: string; pixKey?: string };

export function detailsErrors(details: CourierDetails, pixKey: string): DetailsErrors {
  const clean = cleanDetails(details);
  const errors: DetailsErrors = {};
  if (clean.vehicleModel.length > MODEL_LENGTH) errors.vehicleModel = MODEL_TOO_LONG;
  if (needsPlate(clean.vehicle)) {
    if (!clean.plate) errors.plate = PLATE_MISSING;
    else if (!isPlate(clean.plate)) errors.plate = PLATE_WRONG;
  }
  if (pixKey.trim().length > PIX_KEY_LENGTH) errors.pixKey = PIX_TOO_LONG;
  return errors;
}

/** "Moto · Honda CG preta · ABC1D23", "Bicicleta", "A pé"; vazio sem veículo. */
export function vehicleText(details: CourierDetails | null, withPlate = true) {
  if (!details?.vehicle) return "";
  const name = VEHICLES.find((one) => one.id === details.vehicle)?.name ?? "";
  const parts = [name];
  if (hasModel(details.vehicle) && details.vehicleModel.trim()) {
    parts.push(details.vehicleModel.trim());
  }
  if (withPlate && needsPlate(details.vehicle) && details.plate) parts.push(details.plate);
  return parts.join(" · ");
}

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** "Entregador desde dezembro de 2026", do dia em que a conta de entregador foi criada. */
export function courierSince(createdAt: string | null) {
  if (!createdAt) return "";
  const day = new Date(createdAt);
  if (Number.isNaN(day.getTime())) return "";
  return `Entregador desde ${MONTHS[day.getMonth()]} de ${day.getFullYear()}`;
}

/** Quantas entregas ele fez (entregues por ele). */
export function deliveriesDone(orders: Order[], phone: string) {
  const mine = phoneDigits(phone);
  if (!mine) return 0;
  return orders.filter(
    (order) => order.status === "entregue" && phoneDigits(order.courier?.phone ?? "") === mine,
  ).length;
}

/** "1 entrega", "12 entregas". */
export function deliveriesText(count: number) {
  return count === 1 ? "1 entrega" : `${count} entregas`;
}

/** A primeira letra do nome, para o círculo sem foto. */
export function initialOf(name: string) {
  return (name.trim().charAt(0) || "?").toUpperCase();
}
