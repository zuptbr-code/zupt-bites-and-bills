import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRef, useState, type PointerEvent, type WheelEvent } from "react";

import {
  DOUBLE_TAP_MS,
  DOUBLE_TAP_PX,
  DOUBLE_TAP_ZOOM,
  ZOOM_MIN,
  backgroundWhileDragging,
  clampPan,
  clampZoom,
  dragCloses,
  fingers,
  fitSize,
  zoomAround,
  type Point,
  type Size,
} from "@/lib/photo-zoom";

type Gesture =
  | { kind: "one"; start: Point; at: number; pan: Point; moved: boolean }
  | { kind: "two"; distance: number; middle: Point; zoom: number; pan: Point };

const ORIGIN: Point = { x: 0, y: 0 };
const stillScreen = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/**
 * Polimento 23 (pedido do dono, 24/12/2026): the photo of the item in full screen, on a dark
 * background (src/lib/photo-zoom.ts). Two fingers (or the mouse wheel) bring it closer, a finger
 * moves it while it is close, two quick taps bring it closer at that point or back, and dragging
 * it down closes it, as do the X and the Esc key. With less movement in the phone, it closes and
 * comes back without sliding.
 */
export function PhotoViewer({
  src,
  fallback,
  alt,
  title,
  onClose,
}: {
  /** The photo to show: the big one when the store sent it (Polimento 21). */
  src: string;
  /** The photo to show when `src` does not open. */
  fallback: string;
  alt: string;
  title: string;
  onClose: () => void;
}) {
  const [photo, setPhoto] = useState(src);
  const [zoom, setZoom] = useState(ZOOM_MIN);
  const [pan, setPan] = useState<Point>(ORIGIN);
  const [down, setDown] = useState(0);
  const [moving, setMoving] = useState(false);
  const [closing, setClosing] = useState(false);
  const [natural, setNatural] = useState<Size>({ width: 0, height: 0 });
  const area = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const lastTap = useRef<{ at: number; point: Point } | null>(null);

  const screen = (): Size => {
    const box = area.current?.getBoundingClientRect();
    return { width: box?.width ?? 0, height: box?.height ?? 0 };
  };
  // Where a point of the screen is, from its middle.
  const fromMiddle = (point: Point): Point => {
    const box = area.current?.getBoundingClientRect();
    return box
      ? { x: point.x - box.left - box.width / 2, y: point.y - box.top - box.height / 2 }
      : ORIGIN;
  };
  const place = (nextZoom: number, nextPan: Point) => {
    const size = screen();
    const zoomed = clampZoom(nextZoom);
    setZoom(zoomed);
    setPan(zoomed === ZOOM_MIN ? ORIGIN : clampPan(nextPan, zoomed, fitSize(natural, size), size));
  };

  const close = () => {
    if (closing) return;
    if (stillScreen()) return onClose();
    setClosing(true);
    window.setTimeout(onClose, 200);
  };

  const start = (point: Point) => {
    const list = [...pointers.current.values()];
    if (list.length >= 2) {
      const pair = fingers(list[0]!, list[1]!);
      gesture.current = { kind: "two", distance: pair.distance, middle: pair.middle, zoom, pan };
    } else {
      gesture.current = { kind: "one", start: point, at: performance.now(), pan, moved: false };
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (closing) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A pointer the browser no longer follows: the movements still come to this area.
    }
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, point);
    setMoving(true);
    start(point);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.set(event.pointerId, point);
    const now = gesture.current;
    if (!now) return;
    if (now.kind === "two") {
      const list = [...pointers.current.values()];
      if (list.length < 2) return;
      const pair = fingers(list[0]!, list[1]!);
      const nextZoom = clampZoom(now.zoom * (pair.distance / (now.distance || 1)));
      const around = zoomAround(now.pan, now.zoom, nextZoom, fromMiddle(now.middle));
      place(nextZoom, {
        x: around.x + pair.middle.x - now.middle.x,
        y: around.y + pair.middle.y - now.middle.y,
      });
      return;
    }
    const dx = point.x - now.start.x;
    const dy = point.y - now.start.y;
    if (Math.hypot(dx, dy) > 8) now.moved = true;
    if (zoom > ZOOM_MIN) place(zoom, { x: now.pan.x + dx, y: now.pan.y + dy });
    else setDown(dy > 0 ? dy : dy * 0.3);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    const point = { x: event.clientX, y: event.clientY };
    pointers.current.delete(event.pointerId);
    const now = gesture.current;
    if (pointers.current.size > 0) {
      // One finger left of two: it goes on moving the photo from where it is.
      const rest = [...pointers.current.values()][0]!;
      gesture.current = { kind: "one", start: rest, at: performance.now(), pan, moved: true };
      return;
    }
    gesture.current = null;
    setMoving(false);
    if (!now || now.kind !== "one") return setDown(0);
    const time = performance.now() - now.at;
    if (zoom === ZOOM_MIN && down > 0 && dragCloses(down, down / Math.max(time, 1))) {
      return close();
    }
    setDown(0);
    if (now.moved) return;
    // Two quick taps: closer at that point, or back to the whole photo.
    const tap = lastTap.current;
    const here = performance.now();
    if (
      tap &&
      here - tap.at <= DOUBLE_TAP_MS &&
      Math.hypot(point.x - tap.point.x, point.y - tap.point.y) <= DOUBLE_TAP_PX
    ) {
      lastTap.current = null;
      if (zoom > ZOOM_MIN) place(ZOOM_MIN, ORIGIN);
      else place(DOUBLE_TAP_ZOOM, zoomAround(ORIGIN, ZOOM_MIN, DOUBLE_TAP_ZOOM, fromMiddle(point)));
      return;
    }
    lastTap.current = { at: here, point };
  };

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    const nextZoom = clampZoom(zoom * Math.exp(-event.deltaY * 0.002));
    place(
      nextZoom,
      zoomAround(pan, zoom, nextZoom, fromMiddle({ x: event.clientX, y: event.clientY })),
    );
  };

  const shade = closing ? 0 : backgroundWhileDragging(down);
  const slide = closing ? "100vh" : `${down}px`;
  const smooth = moving ? "" : "transition-[transform,opacity] duration-200 ease-out";

  return (
    <Dialog.Root open onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay
          data-tela-cheia-fundo=""
          style={{ opacity: shade }}
          className={`fixed inset-0 z-50 bg-black data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none ${smooth} motion-reduce:transition-none`}
        />
        <Dialog.Content
          data-tela-cheia=""
          aria-describedby="foto-tela-cheia-dica"
          className="fixed inset-0 z-50 outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description id="foto-tela-cheia-dica" className="sr-only">
            Use dois dedos para aproximar a foto. Arraste para baixo para fechar.
          </Dialog.Description>
          <div
            ref={area}
            data-area-da-foto=""
            className="absolute inset-0 touch-none overflow-hidden select-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
          >
            <img
              src={photo}
              alt={alt}
              draggable={false}
              onLoad={(event) =>
                setNatural({
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                })
              }
              onError={() => photo !== fallback && setPhoto(fallback)}
              style={{
                transform: `translate3d(${pan.x}px, calc(${pan.y}px + ${slide}), 0) scale(${zoom})`,
                opacity: closing ? 0 : 1,
              }}
              className={`size-full object-contain will-change-transform ${smooth} motion-reduce:transition-none`}
            />
          </div>
          <Dialog.Close
            aria-label="Fechar a foto"
            className="absolute top-[calc(env(safe-area-inset-top)+1.25rem)] right-5 flex size-11 items-center justify-center rounded-full bg-card/75 text-brand shadow-sm backdrop-blur-md"
          >
            <X className="size-5" strokeWidth={2.25} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
