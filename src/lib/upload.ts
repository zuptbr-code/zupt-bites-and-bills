// Photos sent from the phone ("Enviar do celular", fonte da verdade, seção 8, "Fotos enviadas
// do celular"). Each photo is made smaller before it is kept. Etapa 50: the store photos (logo,
// capa and items) go to the Supabase (src/lib/catalog-db.ts); the photo of a problem stays on
// the device until the orders go to the banco (Etapa 51).

export type PhotoKind = "logo" | "capa" | "item" | "relato";

export const NOT_A_PHOTO = "Escolha uma foto.";
export const NO_ROOM = "Não deu para guardar a foto. Tente outra foto.";
export const PHOTO_NOT_SENT = "Não deu para enviar a foto. Confira a internet e tente de novo.";

/** Etapa 50: the photos of the store go to the Supabase; the others stay on the device. */
export function photoGoesToBanco(kind: PhotoKind) {
  return kind !== "relato";
}

export const LOGO_SIZE = 256;
export const COVER_WIDTH = 960;
export const ITEM_SIDE = 600;

/** The part of the photo to keep (sx, sy, sw, sh) and the size it is kept at. */
export type PhotoCut = {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  width: number;
  height: number;
};

/**
 * Logo: the middle square, at 256 × 256. Capa: up to 960 wide. Item and relato: up to 600
 * on the longer side. A photo already smaller keeps its size (only the logo is always 256).
 */
export function photoCut(kind: PhotoKind, width: number, height: number): PhotoCut {
  if (kind === "logo") {
    const side = Math.min(width, height);
    return {
      sx: Math.round((width - side) / 2),
      sy: Math.round((height - side) / 2),
      sw: side,
      sh: side,
      width: LOGO_SIZE,
      height: LOGO_SIZE,
    };
  }
  const scale =
    kind === "capa"
      ? Math.min(1, COVER_WIDTH / width)
      : Math.min(1, ITEM_SIDE / Math.max(width, height));
  return {
    sx: 0,
    sy: 0,
    sw: width,
    sh: height,
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function isPhotoFile(file: { type: string }) {
  return file.type.startsWith("image/");
}

export type PhotoResult = { ok: true; url: string } | { ok: false; error: string };

type Drawable = { source: CanvasImageSource; width: number; height: number; done: () => void };

async function openPhoto(file: File): Promise<Drawable> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        done: () => bitmap.close(),
      };
    } catch {
      // Some phones cannot open every photo this way: try the older way below.
    }
  }
  const address = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = address;
    await image.decode();
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      done: () => URL.revokeObjectURL(address),
    };
  } catch (error) {
    URL.revokeObjectURL(address);
    throw error;
  }
}

/** Opens the chosen file and returns the smaller photo, ready to keep. */
export async function reducePhoto(file: File, kind: PhotoKind): Promise<PhotoResult> {
  if (!isPhotoFile(file)) return { ok: false, error: NOT_A_PHOTO };
  let photo: Drawable;
  try {
    photo = await openPhoto(file);
  } catch {
    return { ok: false, error: NOT_A_PHOTO };
  }
  try {
    if (photo.width < 1 || photo.height < 1) return { ok: false, error: NOT_A_PHOTO };
    const cut = photoCut(kind, photo.width, photo.height);
    const canvas = document.createElement("canvas");
    canvas.width = cut.width;
    canvas.height = cut.height;
    const pen = canvas.getContext("2d");
    if (!pen) return { ok: false, error: NO_ROOM };
    // A photo with see-through parts gets a white background.
    pen.fillStyle = "#ffffff";
    pen.fillRect(0, 0, cut.width, cut.height);
    pen.drawImage(photo.source, cut.sx, cut.sy, cut.sw, cut.sh, 0, 0, cut.width, cut.height);
    return { ok: true, url: canvas.toDataURL("image/jpeg", 0.82) };
  } catch {
    return { ok: false, error: NO_ROOM };
  } finally {
    photo.done();
  }
}
