// O tipo da chave Pix da Zupt (pedido do dono, 22/12/2026): CPF, CNPJ, celular, e-mail ou chave
// aleatória. Cada tipo tem o seu formato na tela, a sua conferência e o jeito certo de copiar.
import { checkEmail } from "./validation";

export type PixKeyType = "cpf" | "cnpj" | "celular" | "email" | "aleatoria";

export const pixKeyTypes: { id: PixKeyType; name: string; placeholder: string }[] = [
  { id: "cpf", name: "CPF", placeholder: "000.000.000-00" },
  { id: "cnpj", name: "CNPJ", placeholder: "00.000.000/0000-00" },
  { id: "celular", name: "Celular", placeholder: "(00) 00000-0000" },
  { id: "email", name: "E-mail", placeholder: "nome@email.com" },
  { id: "aleatoria", name: "Chave aleatória", placeholder: "Cole a chave do seu banco" },
];

export function isPixKeyType(value: unknown): value is PixKeyType {
  return pixKeyTypes.some((type) => type.id === value);
}

export function pixTypeName(type: PixKeyType) {
  return pixKeyTypes.find((item) => item.id === type)?.name ?? "";
}

const digitsOf = (text: string) => text.replace(/\D/g, "");

/** While typing: the numbers take the shape of the type (CPF, CNPJ, celular). */
export function typingPixKey(type: PixKeyType, value: string) {
  if (type === "email") return value.trim().toLowerCase();
  if (type === "aleatoria") return value.trim().toLowerCase();
  let digits = digitsOf(value);
  if (type === "celular") {
    if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
    digits = digits.slice(0, 11);
    if (!digits) return "";
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (type === "cpf") {
    digits = digits.slice(0, 11);
    const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean);
    const end = digits.slice(9);
    return parts.join(".") + (end ? `-${end}` : "");
  }
  digits = digits.slice(0, 14);
  let text = digits.slice(0, 2);
  if (digits.length > 2) text += `.${digits.slice(2, 5)}`;
  if (digits.length > 5) text += `.${digits.slice(5, 8)}`;
  if (digits.length > 8) text += `/${digits.slice(8, 12)}`;
  if (digits.length > 12) text += `-${digits.slice(12)}`;
  return text;
}

function cpfValid(digits: string) {
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  for (const size of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(digits[i]) * (size + 1 - i);
    const check = ((sum * 10) % 11) % 10;
    if (check !== Number(digits[size])) return false;
  }
  return true;
}

function cnpjValid(digits: string) {
  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) return false;
  for (const size of [12, 13]) {
    let sum = 0;
    let weight = size - 7;
    for (let i = 0; i < size; i++) {
      sum += Number(digits[i]) * weight;
      weight = weight === 2 ? 9 : weight - 1;
    }
    const rest = sum % 11;
    const check = rest < 2 ? 0 : 11 - rest;
    if (check !== Number(digits[size])) return false;
  }
  return true;
}

const RANDOM_KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** What is wrong with the key for its type, or null when it is right. */
export function checkPixKey(type: PixKeyType, key: string) {
  const text = key.trim();
  if (!text) return "Escreva a chave Pix.";
  const digits = digitsOf(text);
  if (type === "cpf") return cpfValid(digits) ? null : "Confira o CPF: os números não batem.";
  if (type === "cnpj") return cnpjValid(digits) ? null : "Confira o CNPJ: os números não batem.";
  if (type === "celular") {
    return digits.length === 11 ? null : "Digite o celular com DDD: 11 números.";
  }
  if (type === "email") return checkEmail(text);
  return RANDOM_KEY.test(text.toLowerCase())
    ? null
    : "A chave aleatória tem 32 letras e números, com tracinhos. Copie do app do seu banco.";
}

/**
 * The key as the bank app reads it when the store pastes it: CPF and CNPJ only the numbers,
 * the celular with +55, the e-mail and the chave aleatória as they are.
 */
export function pixKeyToCopy(type: PixKeyType, key: string) {
  const digits = digitsOf(key);
  if (type === "cpf" || type === "cnpj") return digits;
  if (type === "celular") return `+55${digits}`;
  return key.trim();
}

/** A key saved before the type existed: the type is worked out from how it looks. */
export function guessPixType(key: string): PixKeyType {
  const text = key.trim();
  const digits = digitsOf(text);
  if (text.includes("@")) return "email";
  if (RANDOM_KEY.test(text.toLowerCase())) return "aleatoria";
  if (digits.length === 14) return "cnpj";
  if (digits.length === 11 && cpfValid(digits)) return "cpf";
  if (digits.length === 11 || digits.length === 13) return "celular";
  return "aleatoria";
}

/** The type of the saved settings: the one chosen, or worked out for an older key. */
export function pixTypeOf(settings: { pixKey: string; pixType?: PixKeyType | undefined }) {
  return settings.pixType ?? guessPixType(settings.pixKey);
}
