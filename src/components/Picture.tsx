import { useEffect, useRef, useState, type ComponentProps } from "react";

import { ZMark } from "@/components/ZMark";

type PhotoPhase = "start" | "quick" | "waiting" | "arrived" | "shown" | "failed";

/**
 * Polimento 1: a photo that arrives within this time (one already seen, checked again) just
 * shows, with no shine and no fade.
 */
const PHOTO_QUICK_MS = 250;

/**
 * Etapa 77 (plano do fechamento final): how far from the screen a photo marked "nearScreen"
 * starts to come. Near enough to be ready when the person scrolls to it, without bringing every
 * photo of a long menu at once.
 */
export const NEAR_SCREEN_MARGIN = "300px 0px";

/**
 * Etapa 77: true once the box comes near the screen (and stays true). Where the browser cannot
 * tell, it is true at once, as before.
 */
function useNearScreen(on: boolean, src: string | undefined) {
  const box = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(!on);
  useEffect(() => {
    // Without a photo yet, the Z drawing shows; the watch starts when the photo comes.
    if (near || !src) return;
    const place = box.current;
    if (!place || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const watch = new IntersectionObserver(
      (seen) => {
        if (seen.some((one) => one.isIntersecting)) {
          setNear(true);
          watch.disconnect();
        }
      },
      { rootMargin: NEAR_SCREEN_MARGIN },
    );
    watch.observe(place);
    return () => watch.disconnect();
  }, [near, src]);
  return { box, near };
}

/**
 * A store or item photo. Without a photo (a new store, or an item saved with
 * "Sem foto"), the Z drawing is shown on a light background (seção 8).
 */
export function Picture({
  src,
  alt,
  className = "",
  frame,
  nearScreen = false,
  ...img
}: ComponentProps<"img"> & {
  src: string | undefined;
  /**
   * Polimento 1 (pedido do dono, 23/12/2026): the size and the corners of a frame. In it, the
   * photo waits on a light shape with a shine and comes in smoothly; a photo that does not open
   * shows the Z drawing. Without a frame, the photo shows as before.
   */
  frame?: string;
  /**
   * Etapa 77 (plano do fechamento final): on a long list, the photo comes only when it gets near
   * the screen, so the page opens lighter and the cover comes first. Until then the frame shows
   * the same light shape as while a photo is on its way. Only with a frame.
   */
  nearScreen?: boolean;
}) {
  // A screen opened straight from its address can show the photo of the
  // first page load, before the saved data was read: React does not fix a
  // photo address during that start. This puts the saved photo in place
  // (and the start does not warn about it).
  const photo = useRef<HTMLImageElement>(null);
  const { box, near } = useNearScreen(nearScreen && !!frame, src);
  useEffect(() => {
    if (src && photo.current && photo.current.getAttribute("src") !== src) {
      photo.current.setAttribute("src", src);
    }
  }, [src, near]);
  // Polimento 1. "start": as the page came (the photo shows as soon as it arrives); "quick": just
  // asked, still in time to show without the shine; "waiting": taking a while, the shine shows;
  // "arrived": came after the wait, comes in smoothly; "shown": was ready at once; "failed": the
  // photo did not open. The phase belongs to one address: a new address starts over.
  const [phase, setPhase] = useState<{ src: string | undefined; is: PhotoPhase }>({
    src,
    is: "start",
  });
  const is = phase.src === src ? phase.is : "start";
  useEffect(() => {
    const image = photo.current;
    if (!frame || !src || !image || !near) return;
    if (image.complete) {
      setPhase({ src, is: image.naturalWidth > 0 ? "shown" : "failed" });
      return;
    }
    setPhase({ src, is: "quick" });
    const timer = setTimeout(
      () =>
        setPhase((now) => (now.src === src && now.is === "quick" ? { src, is: "waiting" } : now)),
      PHOTO_QUICK_MS,
    );
    return () => clearTimeout(timer);
  }, [frame, src, near]);
  if (src && frame && !near) {
    // Etapa 77: still far from the screen; the same light shape as a photo on its way.
    return (
      <span
        ref={box}
        {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
        data-foto-longe=""
        className={`relative block overflow-hidden bg-muted ${frame}`}
      />
    );
  }
  if (src && frame && is !== "failed") {
    const look =
      is === "waiting"
        ? "opacity-0"
        : is === "arrived"
          ? "opacity-100 transition-opacity duration-300 motion-reduce:transition-none"
          : "";
    const behind = is === "waiting" ? "brilho" : is === "start" || is === "quick" ? "bg-muted" : "";
    return (
      <span className={`relative block overflow-hidden ${behind} ${frame}`}>
        <img
          ref={photo}
          src={src}
          alt={alt}
          className={`block size-full ${className} ${look}`}
          suppressHydrationWarning
          {...img}
          onLoad={() =>
            setPhase((now) => ({
              src,
              is: now.src === src && now.is === "waiting" ? "arrived" : "shown",
            }))
          }
          onError={() => setPhase({ src, is: "failed" })}
        />
      </span>
    );
  }
  if (src && !frame) {
    return (
      <img
        ref={photo}
        src={src}
        alt={alt}
        className={className}
        suppressHydrationWarning
        {...img}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={alt || "Sem foto"}
      className={`flex items-center justify-center bg-tint-mint ${frame ?? className}`}
    >
      <ZMark className="h-auto w-[42%] max-w-[120px]" />
    </span>
  );
}
