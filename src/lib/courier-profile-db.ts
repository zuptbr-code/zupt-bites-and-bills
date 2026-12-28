// Etapa 80 (plano do perfil do entregador): o perfil do entregador no banco. Fica à parte do
// cadastro de hoje (courier_profiles), em courier_details e courier_pix, e a foto no lugar fechado
// "entregadores" (uma pasta por entregador). O que o banco não tiver ainda (o banco de verdade
// antes da mudança) volta como null: o app esconde a foto, o veículo e a chave, e o resto
// funciona como antes.
import { photoBytes } from "./catalog-db";
import { clockNow } from "./clock";
import { cleanDetails, isVehicle, NO_DETAILS, type CourierDetails } from "./courier-profile";
import { supabaseFor, type SupabaseArea } from "./supabase";

export const COURIER_PHOTOS = "entregadores";

/** Quanto tempo a foto abre (como as fotos de problema do pedido). */
const PHOTO_SECONDS = 3600;

type DetailsRow = {
  user_id?: string;
  photo: string | null;
  vehicle: string | null;
  vehicle_model: string | null;
  plate: string | null;
};

export function detailsOfRow(row: DetailsRow | null): CourierDetails {
  if (!row) return NO_DETAILS;
  return {
    photo: row.photo || null,
    vehicle: isVehicle(row.vehicle) ? row.vehicle : null,
    vehicleModel: row.vehicle_model ?? "",
    plate: row.plate ?? "",
  };
}

export function rowOfDetails(userId: string, details: CourierDetails) {
  const clean = cleanDetails(details);
  return {
    user_id: userId,
    photo: clean.photo,
    vehicle: clean.vehicle,
    vehicle_model: clean.vehicleModel || null,
    plate: clean.plate || null,
    updated_at: clockNow().toISOString(),
  };
}

export type MyCourierProfile = {
  userId: string;
  details: CourierDetails;
  pixKey: string;
  /** Quando a conta de entregador foi criada ("Entregador desde"). */
  since: string | null;
};

async function myId() {
  const { data } = await supabaseFor("entregador").auth.getSession();
  return data.session?.user.id ?? null;
}

/** O perfil do entregador que entrou, ou null sem conta ou sem as partes novas no banco. */
export async function loadMyCourierProfile(): Promise<MyCourierProfile | null> {
  try {
    const userId = await myId();
    if (!userId) return null;
    const db = supabaseFor("entregador");
    const [details, pix, profile] = await Promise.all([
      db
        .from("courier_details")
        .select("photo, vehicle, vehicle_model, plate")
        .eq("user_id", userId)
        .maybeSingle(),
      db.from("courier_pix").select("pix_key").eq("user_id", userId).maybeSingle(),
      db.from("courier_profiles").select("created_at").eq("user_id", userId).maybeSingle(),
    ]);
    if (details.error || pix.error) return null;
    return {
      userId,
      details: detailsOfRow(details.data as DetailsRow | null),
      pixKey: (pix.data as { pix_key: string } | null)?.pix_key ?? "",
      since: (profile.data as { created_at: string } | null)?.created_at ?? null,
    };
  } catch {
    return null;
  }
}

/** Guarda o perfil (o veículo, o modelo, a placa e o caminho da foto). */
export async function saveMyCourierDetails(userId: string, details: CourierDetails) {
  try {
    const saved = await supabaseFor("entregador")
      .from("courier_details")
      .upsert(rowOfDetails(userId, details), { onConflict: "user_id" });
    return !saved.error;
  } catch {
    return false;
  }
}

/** Guarda a chave Pix; vazia, a chave sai. */
export async function saveMyPixKey(userId: string, pixKey: string) {
  try {
    const db = supabaseFor("entregador").from("courier_pix");
    const key = pixKey.trim();
    const saved = key
      ? await db.upsert(
          { user_id: userId, pix_key: key, updated_at: clockNow().toISOString() },
          { onConflict: "user_id" },
        )
      : await db.delete().eq("user_id", userId);
    return !saved.error;
  } catch {
    return false;
  }
}

/** Manda a foto para a pasta do entregador e devolve o caminho dela, ou null. */
export async function uploadMyCourierPhoto(userId: string, dataUrl: string) {
  const photo = photoBytes(dataUrl);
  if (!photo) return null;
  const name = `${userId}/${crypto.randomUUID()}.jpg`;
  try {
    const { error } = await supabaseFor("entregador")
      .storage.from(COURIER_PHOTOS)
      .upload(name, photo.bytes, { contentType: photo.type, upsert: false });
    return error ? null : name;
  } catch {
    return null;
  }
}

/** Apaga fotos da pasta do entregador (a antiga, depois de trocar ou tirar). */
export async function removeCourierPhotoFiles(names: string[]) {
  const mine = names.filter(Boolean);
  if (mine.length === 0) return true;
  try {
    const { error } = await supabaseFor("entregador").storage.from(COURIER_PHOTOS).remove(mine);
    return !error;
  } catch {
    return false;
  }
}

/** "Excluir minha conta": apaga todas as fotos da pasta dele, antes de a conta sair. */
export async function removeAllMyCourierPhotos() {
  try {
    const userId = await myId();
    if (!userId) return true;
    const { data, error } = await supabaseFor("entregador")
      .storage.from(COURIER_PHOTOS)
      .list(userId, { limit: 100 });
    // The banco without the Etapa 80 parts has no photos to delete.
    if (error) return /not found/i.test(error.message);
    return removeCourierPhotoFiles((data ?? []).map((file) => `${userId}/${file.name}`));
  } catch {
    return false;
  }
}

/** Um endereço que abre a foto por 1 hora, para quem pode ver; ou null. */
export async function courierPhotoUrl(photo: string | null, area: SupabaseArea) {
  if (!photo) return null;
  try {
    const { data, error } = await supabaseFor(area)
      .storage.from(COURIER_PHOTOS)
      .createSignedUrl(photo, PHOTO_SECONDS);
    return error ? null : data.signedUrl;
  } catch {
    return null;
  }
}
