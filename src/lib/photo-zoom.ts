/**
 * Polimento 23 (pedido do dono, 24/12/2026): the photo of the item in full screen. Tapping the
 * photo at the top of the item page opens it big, on a dark background; two fingers bring it
 * closer (up to 4 times), and a finger moves it around while it is close. Two quick taps bring it
 * closer at that point, or back. Dragging it down closes it. These are the rules of the movements;
 * the screen is src/components/PhotoViewer.tsx.
 */

export type Point = { x: number; y: number };
export type Size = { width: number; height: number };

/** How close two fingers bring the photo: from 1 (whole on the screen) to 4. */
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;
/** Two quick taps bring the photo this close at that point (or back, when it is close). */
export const DOUBLE_TAP_ZOOM = 2.5;
/** Two taps count as one double tap within this time (ms) and this distance (px). */
export const DOUBLE_TAP_MS = 300;
export const DOUBLE_TAP_PX = 24;

/** Dragging the photo down this far, or a quick flick down, closes it. */
export const CLOSE_DISTANCE = 120;
export const CLOSE_FLICK_DISTANCE = 40;
/** px per ms: a flick down faster than this closes it. */
export const CLOSE_FLICK_SPEED = 0.6;

const finite = (value: number, fallback: number) => (Number.isFinite(value) ? value : fallback);

export function clampZoom(zoom: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, finite(zoom, ZOOM_MIN)));
}

/** The size of the whole photo on the screen (zoom 1): as big as it fits, never cut. */
export function fitSize(natural: Size, screen: Size): Size {
  if (
    !(natural.width > 0) ||
    !(natural.height > 0) ||
    !(screen.width > 0) ||
    !(screen.height > 0)
  ) {
    return { width: 0, height: 0 };
  }
  const scale = Math.min(screen.width / natural.width, screen.height / natural.height);
  return { width: natural.width * scale, height: natural.height * scale };
}

/**
 * How far the photo can move from the middle, at this zoom: until its edge reaches the edge of
 * the screen. A photo that is not bigger than the screen does not move.
 */
export function clampPan(pan: Point, zoom: number, shown: Size, screen: Size): Point {
  const most = {
    x: Math.max(0, (shown.width * zoom - screen.width) / 2),
    y: Math.max(0, (shown.height * zoom - screen.height) / 2),
  };
  const within = (value: number, limit: number) =>
    Math.min(limit, Math.max(-limit, finite(value, 0)));
  return { x: within(pan.x, most.x), y: within(pan.y, most.y) };
}

/**
 * The move that keeps the point under the fingers in place while the zoom changes. `point` is
 * where the fingers are, from the middle of the screen.
 */
export function zoomAround(pan: Point, zoom: number, nextZoom: number, point: Point): Point {
  const ratio = nextZoom / zoom;
  return { x: point.x - (point.x - pan.x) * ratio, y: point.y - (point.y - pan.y) * ratio };
}

/** The distance between two fingers and the point between them. */
export function fingers(a: Point, b: Point): { distance: number; middle: Point } {
  return {
    distance: Math.hypot(a.x - b.x, a.y - b.y),
    middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
  };
}

/** Whether letting go of the photo dragged down by `down` px, at `speed` px/ms, closes it. */
export function dragCloses(down: number, speed: number): boolean {
  return down >= CLOSE_DISTANCE || (down >= CLOSE_FLICK_DISTANCE && speed >= CLOSE_FLICK_SPEED);
}

/** The dark background fades while the photo is dragged down, to show it is closing. */
export function backgroundWhileDragging(down: number): number {
  const fade = Math.min(Math.max(finite(down, 0), 0) / 400, 0.6);
  return Math.round((1 - fade) * 100) / 100;
}
