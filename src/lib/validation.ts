// Field checks for the simulated account (fonte da verdade, seção 8: "Conta").
// Each check returns the message to show, or null when the value is fine.

export type Profile = { name: string; phone: string; email: string };

export function checkName(name: string) {
  return name.trim() ? null : "Digite o seu nome.";
}

/** Only the numbers of a phone, so "(35) 99999-0000" and "35999990000" are the same. */
export function phoneDigits(phone: string) {
  return phone.replace(/\D/g, "");
}

export function checkPhone(phone: string) {
  return phoneDigits(phone).length === 11 ? null : "Digite o celular com DDD: 11 números.";
}

/** "35999990000" becomes "(35) 99999-0000". */
export function formatPhone(phone: string) {
  const digits = phoneDigits(phone);
  if (digits.length !== 11) return phone.trim();
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * While typing: the numbers take the shape "(35) 99999-0000" as they come, up to 11. A number
 * pasted with the country code (+55) loses it.
 */
export function typingPhone(phone: string) {
  let digits = phoneDigits(phone);
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  digits = digits.slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** Needs an "@" with text before it and a dot in the part after it. */
export function checkEmail(email: string) {
  const text = email.trim();
  const at = text.indexOf("@");
  const domain = text.slice(at + 1);
  const valid =
    at > 0 &&
    !/\s/.test(text) &&
    !domain.includes("@") &&
    domain.includes(".") &&
    !domain.startsWith(".") &&
    !domain.endsWith(".");
  return valid ? null : "Digite um e-mail válido, como nome@email.com.";
}

export const PASSWORD_LENGTH = 6;

export function checkPassword(password: string) {
  return password.length >= PASSWORD_LENGTH
    ? null
    : `A senha precisa ter ${PASSWORD_LENGTH} letras ou mais.`;
}

/** The messages for each wrong field of a profile; empty when everything is fine. */
export function checkProfile(profile: Profile) {
  const errors: Partial<Record<keyof Profile, string>> = {};
  const name = checkName(profile.name);
  const phone = checkPhone(profile.phone);
  const email = checkEmail(profile.email);
  if (name) errors.name = name;
  if (phone) errors.phone = phone;
  if (email) errors.email = email;
  return errors;
}

/** The profile as it is kept: no extra spaces and the phone written the same way. */
export function cleanProfile(profile: Profile): Profile {
  return {
    name: profile.name.trim(),
    phone: formatPhone(profile.phone),
    email: profile.email.trim().toLowerCase(),
  };
}

/** Where to go after signing in: only a screen of this app, otherwise the start. */
export function safeReturn(path: string | undefined) {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : "/";
}
