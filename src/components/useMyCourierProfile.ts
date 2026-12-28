import { useCallback, useEffect, useState } from "react";

import type { CourierDetails } from "@/lib/courier-profile";
import {
  courierPhotoUrl,
  loadMyCourierProfile,
  removeCourierPhotoFiles,
  saveMyCourierDetails,
  saveMyPixKey,
  uploadMyCourierPhoto,
  type MyCourierProfile,
} from "@/lib/courier-profile-db";

/**
 * Etapa 80 (plano do perfil do entregador): o perfil do entregador que entrou (a foto, o veículo
 * e a chave Pix), lido do banco ao abrir a tela. "off": o banco ainda não tem as partes novas (ou
 * não respondeu); a tela esconde o que é novo e o resto funciona como antes.
 */
export type MyProfileState =
  | { status: "loading" }
  | { status: "off" }
  | { status: "ready"; profile: MyCourierProfile; photoUrl: string | null };

export function useMyCourierProfile(account: string | null | undefined) {
  const [state, setState] = useState<MyProfileState>({ status: "loading" });

  useEffect(() => {
    if (!account) return;
    let live = true;
    setState({ status: "loading" });
    void (async () => {
      const profile = await loadMyCourierProfile();
      if (!live) return;
      if (!profile) return setState({ status: "off" });
      const photoUrl = await courierPhotoUrl(profile.details.photo, "entregador");
      if (live) setState({ status: "ready", profile, photoUrl });
    })();
    return () => {
      live = false;
    };
  }, [account]);

  const profile = state.status === "ready" ? state.profile : null;

  /** Guarda o veículo, o modelo, a placa e a chave Pix. */
  const save = useCallback(
    async (details: CourierDetails, pixKey: string) => {
      if (!profile) return false;
      const next = { ...details, photo: profile.details.photo };
      const saved =
        (await saveMyCourierDetails(profile.userId, next)) &&
        (await saveMyPixKey(profile.userId, pixKey));
      if (!saved) return false;
      setState((now) =>
        now.status === "ready"
          ? { ...now, profile: { ...now.profile, details: next, pixKey: pixKey.trim() } }
          : now,
      );
      return true;
    },
    [profile],
  );

  /** Manda a foto nova (já enquadrada e menor), guarda o caminho e apaga a antiga. */
  const setPhoto = useCallback(
    async (dataUrl: string) => {
      if (!profile) return null;
      const name = await uploadMyCourierPhoto(profile.userId, dataUrl);
      if (!name) return null;
      const next = { ...profile.details, photo: name };
      if (!(await saveMyCourierDetails(profile.userId, next))) {
        await removeCourierPhotoFiles([name]);
        return null;
      }
      const old = profile.details.photo;
      if (old && old !== name) void removeCourierPhotoFiles([old]);
      // The photo just sent shows at once, without asking the banco again.
      setState((now) =>
        now.status === "ready"
          ? { ...now, profile: { ...now.profile, details: next }, photoUrl: dataUrl }
          : now,
      );
      return name;
    },
    [profile],
  );

  /** "Tirar a foto": o perfil fica sem foto e o arquivo sai da pasta. */
  const removePhoto = useCallback(async () => {
    if (!profile?.details.photo) return true;
    const old = profile.details.photo;
    const next = { ...profile.details, photo: null };
    if (!(await saveMyCourierDetails(profile.userId, next))) return false;
    void removeCourierPhotoFiles([old]);
    setState((now) =>
      now.status === "ready"
        ? { ...now, profile: { ...now.profile, details: next }, photoUrl: null }
        : now,
    );
    return true;
  }, [profile]);

  return { state, save, setPhoto, removePhoto };
}
