// Photos sent from the phone ("Enviar do celular", fonte da verdade, seção 8, "Fotos enviadas
// do celular"). Each photo is made smaller before it is kept. Etapa 50: the store photos (logo,
// capa and items) go to the Supabase (src/lib/catalog-db.ts); Etapa 51: the photo of a problem
// too.

export type PhotoKind = "logo" | "capa" | "item" | "relato";

/** The kinds of photo the app opens on every phone (pedido do dono, 23/12/2026). */
export const PHOTO_FORMATS = "JPG, PNG ou WEBP";
/** For the file input: the phone offers only these (the iPhone turns its own photos into JPG). */
export const ACCEPTED_PHOTOS = "image/jpeg,image/png,image/webp";

export const NOT_A_PHOTO = `Escolha uma foto ${PHOTO_FORMATS}.`;

/** Under "Logo" and "Capa" in the Perfil da loja: the shape, the size and the formats. */
export const LOGO_HINT = `Foto quadrada, de pelo menos 256 × 256. ${PHOTO_FORMATS}. Depois de escolher, você enquadra.`;
export const COVER_HINT = `Foto deitada, no formato 16 por 9 (como 1920 × 1080). ${PHOTO_FORMATS}. Depois de escolher, você enquadra.`;
export const NO_ROOM = "Não deu para guardar a foto. Tente outra foto.";
export const PHOTO_NOT_SENT = "Não deu para enviar a foto. Confira a internet e tente de novo.";

export const LOGO_SIZE = 256;
export const COVER_WIDTH = 960;
/** The capa is always 16 × 9 (960 × 540), the same shape everywhere it shows. */
export const COVER_HEIGHT = 540;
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

/** The photos the store frames before they are kept (pedido do dono, 23/12/2026). */
export type FramedKind = "logo" | "capa";

export function isFramed(kind: PhotoKind): kind is FramedKind {
  return kind === "logo" || kind === "capa";
}

/** Width ÷ height of the frame: the logo is square, the capa 16 × 9. */
export function frameShape(kind: FramedKind) {
  return kind === "logo" ? 1 : COVER_WIDTH / COVER_HEIGHT;
}

export const FRAME_MAX_ZOOM = 3;

/**
 * How the store framed the photo: zoom from 1 (the whole width or height fits) to 3, and the
 * middle of the frame as a part of the photo's width and height (0.5 is the middle).
 */
export type Framing = { zoom: number; x: number; y: number };

export const FRAMED_IN_THE_MIDDLE: Framing = { zoom: 1, x: 0.5, y: 0.5 };

const within = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, Number.isFinite(value) ? value : (low + high) / 2));

/**
 * The part of the photo inside the frame, not rounded (the frame on the screen uses it as it
 * is). The frame never goes past the edge of the photo.
 */
export function frameBox(kind: FramedKind, width: number, height: number, framing: Framing) {
  const shape = frameShape(kind);
  const zoom = within(framing.zoom, 1, FRAME_MAX_ZOOM);
  const fullWidth = Math.min(width, height * shape);
  const sw = fullWidth / zoom;
  const sh = fullWidth / shape / zoom;
  const middleX = within(framing.x * width, sw / 2, width - sw / 2);
  const middleY = within(framing.y * height, sh / 2, height - sh / 2);
  return { sx: middleX - sw / 2, sy: middleY - sh / 2, sw, sh };
}

/** The framing moved back inside the photo (after a drag that went past the edge). */
export function keepInside(
  kind: FramedKind,
  width: number,
  height: number,
  framing: Framing,
): Framing {
  const box = frameBox(kind, width, height, framing);
  return {
    zoom: within(framing.zoom, 1, FRAME_MAX_ZOOM),
    x: (box.sx + box.sw / 2) / width,
    y: (box.sy + box.sh / 2) / height,
  };
}

/** Logo at 256 × 256 and capa at 960 × 540, from what is inside the frame. */
export function framedCut(
  kind: FramedKind,
  width: number,
  height: number,
  framing: Framing,
): PhotoCut {
  const box = frameBox(kind, width, height, framing);
  const sw = Math.max(1, Math.min(width, Math.round(box.sw)));
  const sh = Math.max(1, Math.min(height, Math.round(box.sh)));
  return {
    sx: within(Math.round(box.sx), 0, width - sw),
    sy: within(Math.round(box.sy), 0, height - sh),
    sw,
    sh,
    width: kind === "logo" ? LOGO_SIZE : COVER_WIDTH,
    height: kind === "logo" ? LOGO_SIZE : COVER_HEIGHT,
  };
}

/**
 * Logo and capa: what is inside the frame (in the middle when nobody moved it), at 256 × 256
 * and 960 × 540. Item and relato: up to 600 on the longer side; a smaller photo keeps its size.
 */
export function photoCut(
  kind: PhotoKind,
  width: number,
  height: number,
  framing: Framing = FRAMED_IN_THE_MIDDLE,
): PhotoCut {
  if (isFramed(kind)) return framedCut(kind, width, height, framing);
  const scale = Math.min(1, ITEM_SIDE / Math.max(width, height));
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

/** A photo opened from the phone, ready to be cut. Call done() when it is not needed anymore. */
export type OpenPhoto = {
  source: CanvasImageSource;
  width: number;
  height: number;
  done: () => void;
};

async function openPhoto(file: File): Promise<OpenPhoto> {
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

/** Opens the chosen file, or says why it is not a photo the app can use. */
export async function openPhotoFile(
  file: File,
): Promise<{ ok: true; photo: OpenPhoto } | { ok: false; error: string }> {
  if (!isPhotoFile(file)) return { ok: false, error: NOT_A_PHOTO };
  let photo: OpenPhoto;
  try {
    photo = await openPhoto(file);
  } catch {
    return { ok: false, error: NOT_A_PHOTO };
  }
  if (photo.width < 1 || photo.height < 1) {
    photo.done();
    return { ok: false, error: NOT_A_PHOTO };
  }
  return { ok: true, photo };
}

/** Opens the chosen file and returns the smaller photo, ready to keep. */
export async function reducePhoto(
  file: File,
  kind: PhotoKind,
  framing: Framing = FRAMED_IN_THE_MIDDLE,
): Promise<PhotoResult> {
  const opened = await openPhotoFile(file);
  if (!opened.ok) return opened;
  try {
    return cutPhoto(opened.photo, kind, framing);
  } finally {
    opened.photo.done();
  }
}

/** Cuts an open photo (the caller closes it) and returns it as a small JPG. */
export function cutPhoto(
  photo: OpenPhoto,
  kind: PhotoKind,
  framing: Framing = FRAMED_IN_THE_MIDDLE,
): PhotoResult {
  try {
    const cut = photoCut(kind, photo.width, photo.height, framing);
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
  }
}
