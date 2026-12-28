// Photos sent from the phone ("Enviar do celular", fonte da verdade, seção 8, "Fotos enviadas
// do celular"). Each photo is made smaller before it is kept. Etapa 50: the store photos (logo,
// capa and items) go to the Supabase (src/lib/catalog-db.ts); Etapa 51: the photo of a problem
// too.

// Etapa 80 (plano do perfil do entregador): "rosto" is the photo of the courier, square.
export type PhotoKind = "logo" | "capa" | "item" | "relato" | "galeria" | "rosto";

/** The kinds of photo the app opens on every phone (pedido do dono, 23/12/2026). */
export const PHOTO_FORMATS = "JPG, PNG ou WEBP";
/** For the file input: the phone offers only these (the iPhone turns its own photos into JPG). */
export const ACCEPTED_PHOTOS = "image/jpeg,image/png,image/webp";

export const NOT_A_PHOTO = `Escolha uma foto ${PHOTO_FORMATS}.`;

/** Under "Logo" and "Capa" in the Perfil da loja: the shape, the size and the formats. */
export const LOGO_HINT = `Foto quadrada, de pelo menos 256 × 256. ${PHOTO_FORMATS}. Depois de escolher, você enquadra.`;
export const COVER_HINT = `Foto deitada, no formato 16 por 9 (como 1920 × 1080). ${PHOTO_FORMATS}. Depois de escolher, você enquadra.`;
/** Polimento 18: under "Fotos da loja" in the Perfil da loja. */
export const GALLERY_HINT = galleryHintFor("a fachada, a cozinha, a equipe, o ambiente");

/**
 * Etapa T9 do polimento (27/12/2026): the hint of the photos with the words of the store's
 * category (in Mercado, Farmácia and Pet, "os produtos" in place of "a cozinha").
 */
export function galleryHintFor(what: string) {
  return `Até 6 fotos deitadas, no formato 4 por 3: ${what}. ${PHOTO_FORMATS}. Depois de escolher, você enquadra.`;
}
export const NO_ROOM = "Não deu para guardar a foto. Tente outra foto.";
export const PHOTO_NOT_SENT = "Não deu para enviar a foto. Confira a internet e tente de novo.";

export const LOGO_SIZE = 256;
/** Etapa 80: the photo of the courier, square, sharp enough to be seen bigger by the customer. */
export const FACE_SIZE = 512;
/**
 * The capa is always 16 × 9, the same shape everywhere it shows. Polimento 8 (7.42): kept at
 * 1440 × 810 (it was 960 × 540), three times the 480 the page is wide at most, so it stays sharp
 * on the phones with the best screens. Only a capa sent from now on is kept at the new size.
 */
export const COVER_WIDTH = 1440;
export const COVER_HEIGHT = 810;
export const ITEM_SIDE = 600;
/**
 * Polimento 21 (7.55): a photo of an item sent from now on is kept twice. The small one (600 on
 * the longer side) stays in the list of the store, light; the big one, up to 1440 on the longer
 * side (three times the 480 the page is wide at most), only for the top of the item page.
 */
export const ITEM_BIG_SIDE = 1440;
/**
 * Polimento 18: the photos of the gallery are 4 × 3, kept at 1200 × 900, sharp on the best
 * screens across the whole width of the page.
 */
export const GALLERY_WIDTH = 1200;
export const GALLERY_HEIGHT = 900;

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
export type FramedKind = "logo" | "capa" | "galeria" | "rosto";

export function isFramed(kind: PhotoKind): kind is FramedKind {
  return kind === "logo" || kind === "capa" || kind === "galeria" || kind === "rosto";
}

/** The size a framed photo is kept at: logo 256 × 256, capa 1440 × 810, galeria 1200 × 900. */
function framedSize(kind: FramedKind) {
  if (kind === "logo") return { width: LOGO_SIZE, height: LOGO_SIZE };
  if (kind === "rosto") return { width: FACE_SIZE, height: FACE_SIZE };
  if (kind === "capa") return { width: COVER_WIDTH, height: COVER_HEIGHT };
  return { width: GALLERY_WIDTH, height: GALLERY_HEIGHT };
}

/** Width ÷ height of the frame: the logo is square, the capa 16 × 9, the galeria 4 × 3. */
export function frameShape(kind: FramedKind) {
  const { width, height } = framedSize(kind);
  return width / height;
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

/** Logo at 256 × 256, capa at 1440 × 810 and galeria at 1200 × 900, from inside the frame. */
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
    ...framedSize(kind),
  };
}

/**
 * Logo, capa and galeria: what is inside the frame (in the middle when nobody moved it), at
 * 256 × 256, 1440 × 810 and 1200 × 900. Item and relato: up to 600 on the longer side; a
 * smaller photo keeps its size.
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

/**
 * Polimento 21: the big photo of an item, up to 1440 on the longer side, or null when the photo
 * sent is not bigger than the small one (then the small one is already all there is).
 */
export function bigItemCut(width: number, height: number): PhotoCut | null {
  const longer = Math.max(width, height);
  if (!(longer > ITEM_SIDE)) return null;
  const scale = Math.min(1, ITEM_BIG_SIDE / longer);
  return {
    sx: 0,
    sy: 0,
    sw: width,
    sh: height,
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Polimento 21: the names of the two photos of an item in the Supabase. The small one says that
 * a big one was kept with it; a photo kept before (or without the big one) has neither.
 */
export const SMALL_ITEM_PHOTO = "-pequena.jpg";
export const BIG_ITEM_PHOTO = "-grande.jpg";

/** The address of the big photo of an item, or null when only the small one was kept. */
export function bigPhotoOf(photo: string | undefined): string | null {
  if (!photo || !/^https:\/\/[^?#]+\/fotos\/lojas\/[^/?#]+-pequena\.jpg$/.test(photo)) return null;
  return photo.slice(0, -SMALL_ITEM_PHOTO.length) + BIG_ITEM_PHOTO;
}

/** The most the photo storage takes is 2 MB; a photo is kept a little under it. */
export const PHOTO_MAX_BYTES = 1_900_000;
/** The JPG quality tried in order: a photo too big for the storage goes again a bit lighter. */
export const PHOTO_QUALITIES = [0.82, 0.72, 0.6, 0.5] as const;

/** How many bytes a photo kept as text ("data:image/jpeg;base64,…") has. */
export function dataUrlBytes(dataUrl: string) {
  const comma = dataUrl.indexOf(",");
  const text = comma < 0 ? dataUrl : dataUrl.slice(comma + 1);
  const padding = text.endsWith("==") ? 2 : text.endsWith("=") ? 1 : 0;
  return Math.floor((text.length * 3) / 4) - padding;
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
    return drawCut(photo, photoCut(kind, photo.width, photo.height, framing));
  } catch {
    return { ok: false, error: NO_ROOM };
  }
}

/** Polimento 21: the big photo of an item (bigItemCut), or null when there is no bigger one. */
export function cutBigItemPhoto(photo: OpenPhoto): PhotoResult | null {
  const cut = bigItemCut(photo.width, photo.height);
  if (!cut) return null;
  try {
    return drawCut(photo, cut);
  } catch {
    return { ok: false, error: NO_ROOM };
  }
}

/** Draws the part of the photo at its size and keeps it as a JPG under 2 MB. */
function drawCut(photo: OpenPhoto, cut: PhotoCut): PhotoResult {
  const canvas = document.createElement("canvas");
  canvas.width = cut.width;
  canvas.height = cut.height;
  const pen = canvas.getContext("2d");
  if (!pen) return { ok: false, error: NO_ROOM };
  // A photo with see-through parts gets a white background.
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, cut.width, cut.height);
  // Polimento 8: the best way the phone has to make a big photo smaller, so it stays sharp.
  pen.imageSmoothingEnabled = true;
  pen.imageSmoothingQuality = "high";
  pen.drawImage(photo.source, cut.sx, cut.sy, cut.sw, cut.sh, 0, 0, cut.width, cut.height);
  // Polimento 8: the bigger capa of a photo full of detail could pass 2 MB; then it goes
  // again a bit lighter, so it is always kept.
  let url = "";
  for (const quality of PHOTO_QUALITIES) {
    url = canvas.toDataURL("image/jpeg", quality);
    if (dataUrlBytes(url) <= PHOTO_MAX_BYTES) break;
  }
  return { ok: true, url };
}
