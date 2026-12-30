// Etapa 49 (B1, plano do banco): as contas de verdade no banco do Zupt.
// Cada área (cliente, loja, entregador, dono) entra com a sua própria sessão (F14). As telas
// continuam lendo o mesmo estado do app; aqui ficam a ida e a volta com o banco.
import { clockNow } from "./clock";
import type { SupabaseClient } from "@supabase/supabase-js";

import { NOT_OWNER, OWNER_EMAIL_TAKEN, STORE_EMAIL_TAKEN_SIGN_UP, TERMS_VERSION } from "./account";
import { bancoUrl, currentBanco } from "./bancos";
import { exampleCouriersPayload } from "./couriers-db";
import { exampleMoneyPayload } from "./money-db";
import { exampleOrdersPayload } from "./orders-db";
import {
  customer,
  sampleCourierDetails,
  sampleNoticesFor,
  sampleOrdersFor,
  type Address,
} from "./sample-data";
import { ROBOT_FAILED, isRobotError, type RobotToken } from "./robots";
import { recoveryClient, supabaseFor, type SupabaseArea } from "./supabase";
import { cleanProfile, type Profile } from "./validation";
import {
  confirmedOf,
  PHONE_IN_OTHER_ACCOUNT,
  phoneForCode,
  readOwnerCodes,
  WAIT_TO_RESEND,
  WRONG_CODE,
  type OwnerCode,
} from "./phone-code";

export const WRONG_LOGIN = "E-mail ou senha errados.";
export const WEAK_PASSWORD = "Use uma senha com 8 ou mais, com letras e números.";
export const NO_CONNECTION =
  "Não deu para falar com o Zupz agora. Confira a internet e tente de novo.";
export const SAVE_FAILED = "Não deu para salvar no Zupz. Confira a internet e tente de novo.";
export const ACCOUNT_EXISTS = STORE_EMAIL_TAKEN_SIGN_UP;
export const TOO_MANY = "Muitas tentativas seguidas. Espere um pouco e tente de novo.";

/**
 * "Entrar com Google" (pedido do dono, 22/12/2026): o botão aparece sozinho quando o banco tem
 * o Google ligado (a chave do Google é posta pelo dono no Supabase, decisão H). Só na área do
 * cliente.
 */
export async function googleReady(): Promise<boolean> {
  try {
    const banco = currentBanco();
    const response = await fetch(`${bancoUrl(banco)}/auth/v1/settings`, {
      headers: { apikey: banco.publishableKey },
    });
    if (!response.ok) return false;
    const settings = (await response.json()) as { external?: { google?: boolean } };
    return settings.external?.google === true;
  } catch {
    return false;
  }
}

/**
 * Goes to the Google screen; it comes back to `back` with the entrada in the address. Acerto A5:
 * also for the Painel da loja (area "loja").
 */
export async function startGoogle(
  back: string,
  area: "cliente" | "loja" | "entregador" = "cliente",
): Promise<string | null> {
  const { error } = await client(area).auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: back, queryParams: { prompt: "select_account" } },
  });
  return error ? NO_CONNECTION : null;
}

/** Whether the address is the way back from the Google screen. */
export function isGoogleReturn(hash: string) {
  const values = new URLSearchParams(hash.replace(/^#/, ""));
  return values.has("access_token") || values.has("error_description");
}

export const GOOGLE_FAILED = "Não deu para entrar com o Google. Tente de novo.";

// --- Etapa 107 do plano final: confirmar o e-mail no cadastro ------------------------------

/** Not shown: what a sign-up gives when the account was made and waits for the e-mail link. */
export const CHECK_EMAIL = "confira-o-email";
/** Entering an account whose e-mail was not confirmed yet (the link goes again). */
export const EMAIL_NOT_CONFIRMED =
  "Falta confirmar o seu e-mail. Mandamos o link de novo: abra o seu e-mail e toque nele.";
/** Back from an e-mail link that no longer works. */
export const LINK_EXPIRED =
  "Esse link não vale mais. Entre com o seu e-mail e a senha para receber outro.";

/** Where the e-mail link brings each area back: its Entrar, which finishes the entrada. */
export const CONFIRM_RETURN: Record<"cliente" | "loja" | "entregador", string> = {
  cliente: "/entrar",
  loja: "/painel/entrar",
  entregador: "/entregador/entrar",
};

function backTo(area: "cliente" | "loja" | "entregador"): { emailRedirectTo?: string } {
  return typeof window === "undefined"
    ? {}
    : { emailRedirectTo: window.location.origin + CONFIRM_RETURN[area] };
}

/** The message for a way back that failed: an e-mail link, or the Google screen. */
export function returnFailed(hash: string) {
  const values = new URLSearchParams(hash.replace(/^#/, ""));
  const code = values.get("error_code") ?? "";
  return code === "otp_expired" || values.get("type") === "signup" ? LINK_EXPIRED : GOOGLE_FAILED;
}

/**
 * Back from Google: keeps the entrada of the cliente, gives the account the cliente area,
 * records the acceptance of the terms (the phrase under the button) and loads the account.
 * Acerto A5: the same for the Painel da loja (area "loja").
 */
export async function finishGoogle(
  hash: string,
  ownerEmail: string,
  area: "cliente" | "loja" = "cliente",
): Promise<AuthResult> {
  const values = new URLSearchParams(hash.replace(/^#/, ""));
  const access_token = values.get("access_token");
  const refresh_token = values.get("refresh_token");
  if (!access_token || !refresh_token) return { error: returnFailed(hash) };
  const db = client(area);
  const session = await db.auth.setSession({ access_token, refresh_token }).catch(() => null);
  const user = session?.data.user;
  if (!session || session.error || !user) return { error: returnFailed(hash) };
  // The owner's e-mail belongs only to the Painel da Zupt (Etapa 16).
  if ((user.email ?? "").toLowerCase() === ownerEmail.toLowerCase()) {
    await signOutArea(area);
    return { error: OWNER_EMAIL_TAKEN };
  }
  const role = await db.rpc("add_my_role", { area });
  const accepted = await db.rpc("accept_terms", { p_version: TERMS_VERSION });
  if (role.error || accepted.error) {
    await signOutArea(area);
    return { error: NO_CONNECTION };
  }
  return load(area);
}

/**
 * Entrar com Google no app do entregador (pedido do dono, 28/12/2026). Back from Google: keeps the
 * entrada of the entregador and records the acceptance of the terms. Whoever is already a courier
 * enters; a new one stays signed in and gets `missing`, with the name of the Google account,
 * to type the name and the celular (the stores find the courier by it) in Falta pouco.
 */
export type CourierGoogleResult = AuthResult | { missing: { name: string } };

export async function finishCourierGoogle(
  hash: string,
  ownerEmail: string,
): Promise<CourierGoogleResult> {
  const values = new URLSearchParams(hash.replace(/^#/, ""));
  const access_token = values.get("access_token");
  const refresh_token = values.get("refresh_token");
  if (!access_token || !refresh_token) return { error: returnFailed(hash) };
  const db = client("entregador");
  const session = await db.auth.setSession({ access_token, refresh_token }).catch(() => null);
  const user = session?.data.user;
  if (!session || session.error || !user) return { error: returnFailed(hash) };
  // The owner's e-mail belongs only to the Painel da Zupt (Etapa 16).
  if ((user.email ?? "").toLowerCase() === ownerEmail.toLowerCase()) {
    await signOutArea("entregador");
    return { error: OWNER_EMAIL_TAKEN };
  }
  const accepted = await db.rpc("accept_terms", { p_version: TERMS_VERSION });
  if (accepted.error) {
    await signOutArea("entregador");
    return { error: NO_CONNECTION };
  }
  const result = await load("entregador");
  if ("account" in result && !result.account.courier) {
    const meta = (user.user_metadata ?? {}) as { full_name?: unknown; name?: unknown };
    const name = typeof meta.full_name === "string" ? meta.full_name : meta.name;
    return { missing: { name: typeof name === "string" ? name.trim() : "" } };
  }
  return result;
}

/**
 * Falta pouco (Google do entregador): the name and the celular of the new courier. The celular
 * of another courier is refused, as in Criar conta.
 */
export async function completeCourierGoogle(
  form: Pick<Profile, "name" | "phone">,
  messages: { phoneTaken: string },
): Promise<AuthResult> {
  const profile = cleanProfile({ ...form, email: "" });
  const db = client("entregador");
  const taken = await db.rpc("courier_phone_taken", { p_phone: profile.phone });
  if (taken.error) return { error: NO_CONNECTION };
  if (taken.data === true) return { error: messages.phoneTaken };
  const added = await db.rpc("become_courier", { p_name: profile.name, p_phone: profile.phone });
  if (added.error) return { error: NO_CONNECTION };
  return load("entregador");
}

/** A conta com os dados que estão no banco. */
export type AccountData = {
  userId: string;
  profile: Profile;
  roles: string[];
  addresses: Address[];
  whatsapp: boolean;
  courier: { name: string; phone: string; available: boolean; screenOn: boolean } | null;
  /** Etapa 50: the customer's favorite stores, in the order they were marked. */
  favorites: string[];
  /** Etapa 57: the phone confirmed by code (only its numbers), or null. */
  confirmedPhone: string | null;
};

type ProfileRow = { name: string | null; phone: string | null; email: string | null };
type AddressRow = {
  id: string;
  label: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  reference: string | null;
  position: number | null;
};

/** The profile of the banco, never with a missing field. */
export function profileOfRow(row: ProfileRow | null, email: string): Profile {
  return {
    name: row?.name ?? "",
    phone: row?.phone ?? "",
    email: (row?.email || email).trim().toLowerCase(),
  };
}

/** The addresses in the order the person put them. */
export function addressesOfRows(rows: AddressRow[]): Address[] {
  return [...rows]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((row) => ({
      id: row.id,
      label: row.label ?? "",
      street: row.street ?? "",
      number: row.number ?? "",
      complement: row.complement ?? "",
      district: row.district ?? "",
      city: row.city ?? "",
      reference: row.reference ?? "",
    }));
}

/** The rows of the addresses, with their place in the list. */
export function addressRows(userId: string, addresses: Address[]) {
  return addresses.map((address, position) => ({
    user_id: userId,
    id: address.id,
    label: address.label,
    street: address.street,
    number: address.number,
    complement: address.complement,
    district: address.district,
    city: address.city,
    reference: address.reference,
    position,
    updated_at: clockNow().toISOString(),
  }));
}

/**
 * Etapa 108 do plano final: the banco refused a new courier account because the celular is
 * already another courier's (the check right before creating the account, in
 * `supabase/migrations/20261230070000_celular_do_entregador.sql`).
 */
export const COURIER_PHONE_REFUSED = "courier_phone_taken";

export function isCourierPhoneTaken(error: { message?: string | undefined } | null) {
  return (error?.message ?? "").includes(COURIER_PHONE_REFUSED);
}

/** What to show for a failed sign-in or sign-up, in the app's words. */
export function authMessage(
  error: {
    message?: string | undefined;
    code?: string | undefined;
    status?: number | undefined;
  } | null,
) {
  if (!error) return null;
  const code = error.code ?? "";
  const text = (error.message ?? "").toLowerCase();
  if (code === "invalid_credentials" || text.includes("invalid login")) return WRONG_LOGIN;
  if (code === "user_already_exists" || text.includes("already registered")) return ACCOUNT_EXISTS;
  if (code === "email_not_confirmed" || text.includes("email not confirmed")) {
    return EMAIL_NOT_CONFIRMED;
  }
  // Etapa 57: only when the owner turned on the protection against robots.
  if (isRobotError(error)) return ROBOT_FAILED;
  // The banco also asks for a razoável password (8 or more, letters and numbers).
  if (code === "weak_password" || text.includes("password should")) return WEAK_PASSWORD;
  if (
    code === "over_request_rate_limit" ||
    code === "over_email_send_rate_limit" ||
    error.status === 429
  ) {
    return TOO_MANY;
  }
  return NO_CONNECTION;
}

function client(area: SupabaseArea): SupabaseClient {
  return supabaseFor(area);
}

/**
 * Etapa 57: the token of the box "Não sou um robô", only when the box is on. Without the box,
 * nothing more is sent to the Supabase, as before.
 */
async function robotOptions(robot: RobotToken | undefined) {
  if (!robot) return undefined;
  const captchaToken = await robot();
  return captchaToken ? { captchaToken } : undefined;
}

/** Reads the account of the area's session, or null when nobody entered there. */
export async function loadAccount(area: SupabaseArea): Promise<AccountData | null> {
  const db = client(area);
  const { data } = await db.auth.getSession();
  const user = data.session?.user;
  if (!user) return null;
  const [profile, roles, addresses, consent, courier, favorites] = await Promise.all([
    db.from("profiles").select("name, phone, email").eq("id", user.id).maybeSingle(),
    db.from("user_roles").select("role").eq("user_id", user.id),
    db
      .from("addresses")
      .select("id, label, street, number, complement, district, city, reference, position")
      .eq("user_id", user.id),
    db
      .from("consents")
      .select("accepted")
      .eq("user_id", user.id)
      .eq("kind", "whatsapp")
      .maybeSingle(),
    db
      .from("courier_profiles")
      .select("name, phone, available, screen_on")
      .eq("user_id", user.id)
      .maybeSingle(),
    db
      .from("favorite_stores")
      .select("store_slug")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
  ]);
  if (
    profile.error ||
    roles.error ||
    addresses.error ||
    consent.error ||
    courier.error ||
    favorites.error
  ) {
    throw new Error(NO_CONNECTION);
  }
  const c = courier.data as {
    name: string;
    phone: string;
    available: boolean;
    screen_on: boolean;
  } | null;
  return {
    userId: user.id,
    profile: profileOfRow(profile.data as ProfileRow | null, user.email ?? ""),
    roles: (roles.data ?? []).map((row: { role: string }) => row.role),
    addresses: addressesOfRows((addresses.data ?? []) as AddressRow[]),
    whatsapp: (consent.data as { accepted: boolean } | null)?.accepted === true,
    courier: c
      ? { name: c.name, phone: c.phone, available: c.available, screenOn: c.screen_on }
      : null,
    favorites: (favorites.data ?? []).map((row: { store_slug: string }) => row.store_slug),
    confirmedPhone: confirmedOf(user),
  };
}

export type AuthResult =
  | { error: string }
  | { account: AccountData }
  // Etapa 107: the account was made; it enters by the link sent to this e-mail.
  | { confirm: string };

async function enter(area: SupabaseArea, email: string, password: string, robot?: RobotToken) {
  const options = await robotOptions(robot);
  const { error } = await client(area).auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
    ...(options ? { options } : {}),
  });
  const message = authMessage(error);
  // Etapa 107: the right password and the e-mail not confirmed yet: the link goes again (the
  // banco says it only after the password is right, and sends at most one a minute).
  if (message === EMAIL_NOT_CONFIRMED && area !== "dono") {
    await client(area)
      .auth.resend({ type: "signup", email: email.trim().toLowerCase(), options: backTo(area) })
      .catch(() => null);
  }
  return message;
}

async function load(area: SupabaseArea): Promise<AuthResult> {
  try {
    const account = await loadAccount(area);
    return account ? { account } : { error: NO_CONNECTION };
  } catch {
    return { error: NO_CONNECTION };
  }
}

/** Entrar (cliente ou loja): a conta entra e ganha o papel da área, se ainda não tinha. */
export async function signInArea(
  area: "cliente" | "loja",
  email: string,
  password: string,
  robot?: RobotToken,
): Promise<AuthResult> {
  const error = await enter(area, email, password, robot);
  if (error) return { error };
  const role = await client(area).rpc("add_my_role", { area });
  if (role.error) {
    await signOutArea(area);
    return { error: NO_CONNECTION };
  }
  return load(area);
}

/** Entrar (dono): só a conta com o papel de dono. */
export async function signInOwner(
  email: string,
  password: string,
  robot?: RobotToken,
): Promise<AuthResult> {
  const error = await enter("dono", email, password, robot);
  if (error) return { error };
  const result = await load("dono");
  if ("account" in result && !result.account.roles.includes("dono")) {
    await signOutArea("dono");
    return { error: NOT_OWNER };
  }
  return result;
}

/** Entrar (entregador): só a conta com o cadastro de entregador. */
export async function signInCourier(
  email: string,
  password: string,
  noCourierAccount: string,
  robot?: RobotToken,
): Promise<AuthResult> {
  const error = await enter("entregador", email, password, robot);
  if (error) return { error };
  const result = await load("entregador");
  if ("account" in result && !result.account.courier) {
    await signOutArea("entregador");
    return { error: noCourierAccount };
  }
  return result;
}

/**
 * Criar conta (cliente, loja ou entregador). Um e-mail que já tem conta entra com a senha
 * dela e ganha a área nova (uma conta por pessoa, decisão C); com outra senha, pede Entrar.
 */
export async function signUpArea(
  area: "cliente" | "loja" | "entregador",
  form: Profile,
  password: string,
  messages: { phoneTaken: string },
  robot?: RobotToken,
): Promise<AuthResult> {
  const profile = cleanProfile(form);
  const email = form.email.trim().toLowerCase();
  const db = client(area);
  // Etapa 108 do plano final: no visitor asks the banco whether a celular is a courier's. For a
  // new courier account, the banco itself checks it right before creating the account.
  const robotSent = await robotOptions(robot);
  const { data, error } = await db.auth.signUp({
    email,
    password,
    options: {
      data: { area, name: profile.name, phone: profile.phone },
      ...backTo(area),
      ...robotSent,
    },
  });
  if (area === "entregador" && isCourierPhoneTaken(error)) return { error: messages.phoneTaken };
  const message = authMessage(error);
  if (message && message !== ACCOUNT_EXISTS) return { error: message };
  // Etapa 107: a new account with the e-mail to confirm comes with no entrada; the link sent
  // brings it back to the Entrar of this area, which finishes it (the role, the terms). An e-mail
  // that already had an account comes with no identity, and goes on as before.
  if (!message && !data.session && (data.user?.identities?.length ?? 0) > 0) {
    return { confirm: email };
  }
  if (message === ACCOUNT_EXISTS || !data.session) {
    // The e-mail already has an account: it enters with its own password (with the box on, a
    // new token: each one is good for one try only).
    const wrong = await enter(area, email, password, robot);
    if (wrong) return { error: wrong === WRONG_LOGIN ? ACCOUNT_EXISTS : wrong };
    // Etapa 108: the account that already exists asks, now inside it, whether the celular is
    // another courier's (as in Falta pouco).
    if (area === "entregador") {
      const taken = await db.rpc("courier_phone_taken", { p_phone: profile.phone });
      if (taken.error || taken.data === true) {
        await signOutArea(area);
        return { error: taken.error ? NO_CONNECTION : messages.phoneTaken };
      }
    }
    const added =
      area === "entregador"
        ? await db.rpc("become_courier", { p_name: profile.name, p_phone: profile.phone })
        : await db.rpc("add_my_role", { area });
    if (added.error) {
      await signOutArea(area);
      return { error: NO_CONNECTION };
    }
  }
  // Etapa 58 (LGPD): the acceptance of the Termos and the Política, with the version and the
  // date of the server.
  const accepted = await db.rpc("accept_terms", { p_version: TERMS_VERSION });
  if (accepted.error) {
    await signOutArea(area);
    return { error: NO_CONNECTION };
  }
  return load(area);
}

/** Sair só desta área: as outras continuam como estão (F14). */
export async function signOutArea(area: SupabaseArea) {
  try {
    await client(area).auth.signOut({ scope: "local" });
  } catch {
    // Sem internet: a entrada guardada some do aparelho mesmo assim.
  }
}

async function userId(area: SupabaseArea) {
  const { data } = await client(area).auth.getSession();
  return data.session?.user.id ?? null;
}

/** Saves name, phone and e-mail. A new e-mail also changes the e-mail used to enter. */
export async function saveProfileDb(area: SupabaseArea, next: Profile) {
  const db = client(area);
  const id = await userId(area);
  if (!id) return false;
  const profile = cleanProfile(next);
  const email = next.email.trim().toLowerCase();
  const { data } = await db.auth.getUser();
  if (data.user && data.user.email !== email) {
    const changed = await db.auth.updateUser({ email });
    if (changed.error) return false;
  }
  const saved = await db
    .from("profiles")
    .update({
      name: profile.name,
      phone: profile.phone,
      email,
      updated_at: clockNow().toISOString(),
    })
    .eq("id", id);
  return !saved.error;
}

/** Saves the whole list of addresses of the customer. */
export async function saveAddressesDb(addresses: Address[]) {
  const db = client("cliente");
  const id = await userId("cliente");
  if (!id) return false;
  const keep = addresses.map((address) => address.id);
  const removed = await db
    .from("addresses")
    .delete()
    .eq("user_id", id)
    .not("id", "in", `(${keep.map((one) => `"${one.replaceAll('"', "")}"`).join(",")})`);
  if (removed.error) return false;
  if (addresses.length === 0) return true;
  const saved = await db.from("addresses").upsert(addressRows(id, addresses));
  return !saved.error;
}

/** O aceite dos avisos pelo WhatsApp, com a data. */
export async function saveWhatsappDb(accepted: boolean) {
  const id = await userId("cliente");
  if (!id) return false;
  const saved = await client("cliente")
    .from("consents")
    .upsert({ user_id: id, kind: "whatsapp", accepted, decided_at: clockNow().toISOString() });
  return !saved.error;
}

/** O cadastro do entregador: nome, celular, Disponível e tela acesa. */
export async function saveCourierDb(courier: {
  name: string;
  phone: string;
  available: boolean;
  screenOn: boolean;
}) {
  const id = await userId("entregador");
  if (!id) return false;
  const saved = await client("entregador")
    .from("courier_profiles")
    .update({
      name: courier.name,
      phone: courier.phone,
      available: courier.available,
      screen_on: courier.screenOn,
      updated_at: clockNow().toISOString(),
    })
    .eq("user_id", id);
  return !saved.error;
}

/** "Excluir minha conta": apaga os dados daquela área; sem área nenhuma, a conta some. */
export async function deleteAccountDb(area: "cliente" | "entregador") {
  const deleted = await client(area).rpc("delete_my_account", { area });
  if (deleted.error) return false;
  await signOutArea(area);
  return true;
}

/** "Recarregar dados de teste" (Painel da Zupt): só o dono, só no banco de teste. */
/**
 * "Recarregar dados de teste": the example accounts, stores and items (Etapas 49 and 50) and,
 * from Etapa 51, the example orders and notices of today, made by the app.
 */
export async function reloadTestDataDb(today: Date = clockNow()) {
  const reloaded = await client("dono").rpc("reload_test_data", {
    p_orders: exampleOrdersPayload(sampleOrdersFor(today), customer.email),
    p_notices: sampleNoticesFor(today),
    p_notices_email: customer.email,
    p_couriers: exampleCouriersPayload(today),
    p_money: exampleMoneyPayload(today),
  });
  if (reloaded.error) return false;
  // Etapa 80: Rafael's vehicle and chave Pix, without the photo. The banco without the Etapa 80
  // parts (the function is missing there) still reloads the rest.
  const details = await client("dono").rpc("seed_test_courier_details", {
    p_details: [sampleCourierDetails],
  });
  return !details.error || details.error.code === "PGRST202";
}

/**
 * Etapa 59: whether the banco is the banco de teste. Only there the app shows the boxes
 * "Para testar" and "Recarregar dados de teste". Without an answer, it is not.
 */
export async function isTestBankDb() {
  try {
    const { data, error } = await client("cliente")
      .from("app_settings")
      .select("value")
      .eq("key", "banco_de_teste")
      .maybeSingle();
    return !error && (data as { value: unknown } | null)?.value === true;
  } catch {
    return false;
  }
}

/** "Esqueci a senha": manda o e-mail com o link para criar outra senha. */
export async function sendPasswordReset(email: string, back: string, robot?: RobotToken) {
  const options = await robotOptions(robot);
  const { error } = await client("cliente").auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: back,
    ...options,
  });
  return error ? authMessage(error) : null;
}

/** Whether the address is the link of the e-mail of "Esqueci a senha". */
export function isPasswordLink(hash: string) {
  return new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery";
}

/** Saves the new password with the link of the e-mail. */
export async function saveNewPassword(password: string) {
  const db = recoveryClient();
  const { data } = await db.auth.getSession();
  if (!data.session) return "O link do e-mail venceu. Peça outro em Esqueci a senha.";
  const { error } = await db.auth.updateUser({ password });
  if (error) return authMessage(error);
  await db.auth.signOut({ scope: "local" });
  return null;
}

// --- Etapa 57: o celular confirmado por código -------------------------------------------

/** Sends the code of 6 numbers to the phone. Null when it went, or why not. */
export async function sendPhoneCode(area: SupabaseArea, phone: string): Promise<string | null> {
  const to = phoneForCode(phone);
  if (!to) return "Digite o celular com DDD: 11 números.";
  const { error } = await client(area).auth.updateUser({ phone: to });
  if (!error) return null;
  const text = `${error.message} ${(error as { code?: string }).code ?? ""}`.toLowerCase();
  if (text.includes("phone_exists") || text.includes("already been registered")) {
    return PHONE_IN_OTHER_ACCOUNT;
  }
  if (text.includes("rate") || text.includes("seconds") || error.status === 429) {
    return WAIT_TO_RESEND;
  }
  return NO_CONNECTION;
}

/** Confirms the code. Null when the phone was confirmed, or why not. */
export async function confirmPhoneCode(
  area: SupabaseArea,
  phone: string,
  code: string,
): Promise<string | null> {
  const to = phoneForCode(phone);
  if (!to) return WRONG_CODE;
  const { error } = await client(area).auth.verifyOtp({
    phone: to,
    token: code,
    type: "phone_change",
  });
  if (!error) return null;
  if (error.status === 429) return TOO_MANY;
  return error.status && error.status < 500 ? WRONG_CODE : NO_CONNECTION;
}

/** The phone confirmed in the account of this area (only its numbers), or null. */
export async function confirmedPhoneDb(area: SupabaseArea) {
  const { data } = await client(area).auth.getUser();
  return data.user ? confirmedOf(data.user) : null;
}

/** Etapa F4: the codes of the last 10 minutes, for the dono only (null: no connection). */
export async function phoneCodesForOwner(): Promise<OwnerCode[] | null> {
  const { data, error } = await client("dono").rpc("phone_codes_for_owner");
  return error ? null : readOwnerCodes(data);
}

/** "Para testar" (banco de teste only): the last code sent to this account. */
export async function testPhoneCode(area: SupabaseArea) {
  const { data, error } = await client(area).rpc("test_sms_code");
  return error || typeof data !== "string" ? null : data;
}
