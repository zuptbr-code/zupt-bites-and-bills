import { ImagePlus, ImageOff } from "lucide-react";
import { useId, useState } from "react";

import { uploadStorePhoto } from "@/lib/catalog-db";
import { deviceStore, roomFor } from "@/lib/storage";
import {
  NO_ROOM,
  PHOTO_NOT_SENT,
  photoGoesToBanco,
  reducePhoto,
  type PhotoKind,
} from "@/lib/upload";

const pillClass =
  "inline-flex h-11 w-fit items-center gap-2 rounded-full border-2 border-border bg-card px-4 text-base font-semibold text-foreground";

/**
 * "Enviar do celular": opens the gallery or the camera, makes the photo smaller and hands
 * it over to be shown at once (seção 8, Fotos). A file that is not a photo, or a photo
 * that could not be sent (Etapa 50) or kept, gives the message instead.
 */
export function SendPhotoButton({
  kind,
  label,
  onPhoto,
  onError,
}: {
  kind: PhotoKind;
  /** Read by screen readers, e.g. "Enviar logo do celular". */
  label: string;
  onPhoto: (url: string) => void;
  onError: (message: string) => void;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        id={id}
        type="file"
        accept="image/*"
        aria-label={label}
        disabled={busy}
        className="peer sr-only"
        onChange={async (event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          input.value = "";
          if (!file) return;
          setBusy(true);
          const result = await reducePhoto(file, kind);
          if (!result.ok) {
            setBusy(false);
            return onError(result.error);
          }
          // Etapa 50: the store photos go to the Supabase, without the limit of the phone.
          if (photoGoesToBanco(kind)) {
            const address = await uploadStorePhoto(result.url);
            setBusy(false);
            return address ? onPhoto(address) : onError(PHOTO_NOT_SENT);
          }
          setBusy(false);
          if (!roomFor(deviceStore(), result.url)) return onError(NO_ROOM);
          onPhoto(result.url);
        }}
      />
      <label
        htmlFor={id}
        aria-hidden
        className={`${pillClass} cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-disabled:opacity-50`}
      >
        <ImagePlus className="size-5 text-brand" strokeWidth={2} />
        Enviar do celular
      </label>
    </>
  );
}

/** "Sem foto": back to the Z drawing. */
export function NoPhotoButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={pillClass}>
      <ImageOff className="size-5 text-muted-foreground" strokeWidth={2} />
      Sem foto
    </button>
  );
}

export function PhotoError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
      {message}
    </p>
  );
}
