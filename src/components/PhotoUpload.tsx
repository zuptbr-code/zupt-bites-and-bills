import { ImagePlus, ImageOff, type LucideIcon } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { PhotoFrame } from "@/components/PhotoFrame";
import { uploadItemPhotos, uploadStorePhoto } from "@/lib/catalog-db";
import {
  ACCEPTED_PHOTOS,
  PHOTO_NOT_SENT,
  cutBigItemPhoto,
  cutPhoto,
  isFramed,
  openPhotoFile,
  type FramedKind,
  type Framing,
  type OpenPhoto,
  type PhotoKind,
} from "@/lib/upload";

/** A logo, capa or photo of the gallery waiting for the store to frame it. */
type ToFrame = { kind: FramedKind; photo: OpenPhoto; src: string };

const pillClass =
  "inline-flex h-11 w-fit items-center gap-2 rounded-full border-2 border-border bg-card px-4 text-base font-semibold text-foreground";

/**
 * "Enviar do celular": opens the gallery or the camera, makes the photo smaller and hands
 * it over to be shown at once (seção 8, Fotos). A file that is not a photo, or a photo
 * that could not be sent (Etapa 50) or kept, gives the message instead. The logo and the
 * capa are framed by the store first ("Enquadre a logo", pedido do dono, 23/12/2026), and the
 * photos of the gallery too ("Enquadre a foto", Polimento 18).
 */
export function SendPhotoButton({
  kind,
  label,
  onPhoto,
  onError,
  upload,
  text = "Enviar do celular",
  capture,
  icon: Icon = ImagePlus,
}: {
  kind: PhotoKind;
  /** Read by screen readers, e.g. "Enviar logo do celular". */
  label: string;
  onPhoto: (url: string) => void;
  onError: (message: string) => void;
  /** Etapa 80: where the photo goes (the courier's own folder), instead of the store photos. */
  upload?: (dataUrl: string) => Promise<string | null>;
  /** What the button says. */
  text?: string;
  /** Etapa 80: "user" opens the front camera of the phone (Usar a câmera). */
  capture?: "user";
  icon?: LucideIcon;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [toFrame, setToFrame] = useState<ToFrame | null>(null);

  // The photo shown in the frame is let go when the frame closes (or the screen goes away).
  useEffect(() => {
    if (!toFrame) return;
    return () => {
      toFrame.photo.done();
      URL.revokeObjectURL(toFrame.src);
    };
  }, [toFrame]);

  const send = async (
    result: ReturnType<typeof cutPhoto>,
    big: ReturnType<typeof cutBigItemPhoto> = null,
  ) => {
    if (!result.ok) return onError(result.error);
    // Etapa 50: the store photos go to the Supabase, without the limit of the phone.
    // Polimento 21: an item goes with its big photo, when there is one.
    const address = upload
      ? await upload(result.url)
      : kind === "item"
        ? await uploadItemPhotos(result.url, big?.ok ? big.url : null)
        : await uploadStorePhoto(result.url);
    return address ? onPhoto(address) : onError(PHOTO_NOT_SENT);
  };

  return (
    <>
      <input
        id={id}
        type="file"
        accept={ACCEPTED_PHOTOS}
        capture={capture}
        aria-label={label}
        disabled={busy}
        className="peer sr-only"
        onChange={async (event) => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          input.value = "";
          if (!file) return;
          setBusy(true);
          const opened = await openPhotoFile(file);
          if (!opened.ok) {
            setBusy(false);
            return onError(opened.error);
          }
          if (isFramed(kind)) {
            setBusy(false);
            return setToFrame({ kind, photo: opened.photo, src: URL.createObjectURL(file) });
          }
          const result = cutPhoto(opened.photo, kind);
          // Polimento 21: the big photo of an item, only for the top of the item page.
          const big = kind === "item" && result.ok ? cutBigItemPhoto(opened.photo) : null;
          opened.photo.done();
          await send(result, big);
          setBusy(false);
        }}
      />
      {toFrame && (
        <PhotoFrame
          kind={toFrame.kind}
          src={toFrame.src}
          width={toFrame.photo.width}
          height={toFrame.photo.height}
          onCancel={() => setToFrame(null)}
          onUse={async (framing: Framing) => {
            // Cut first: closing the frame lets the open photo go.
            const result = cutPhoto(toFrame.photo, toFrame.kind, framing);
            setToFrame(null);
            setBusy(true);
            await send(result);
            setBusy(false);
          }}
        />
      )}
      <label
        htmlFor={id}
        aria-hidden
        className={`${pillClass} cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-disabled:opacity-50`}
      >
        <Icon className="size-5 text-brand" strokeWidth={2} />
        {text}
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
