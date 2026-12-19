import { useEffect, useRef, type ComponentProps } from "react";

import { ZMark } from "@/components/ZMark";

/**
 * A store or item photo. Without a photo (a new store, or an item saved with
 * "Sem foto"), the Z drawing is shown on a light background (seção 8).
 */
export function Picture({
  src,
  alt,
  className = "",
  ...img
}: ComponentProps<"img"> & { src: string | undefined }) {
  // A screen opened straight from its address can show the photo of the
  // first page load, before the saved data was read: React does not fix a
  // photo address during that start. This puts the saved photo in place
  // (and the start does not warn about it).
  const photo = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (src && photo.current && photo.current.getAttribute("src") !== src) {
      photo.current.setAttribute("src", src);
    }
  }, [src]);
  if (src) {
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
      className={`flex items-center justify-center bg-tint-mint ${className}`}
    >
      <ZMark className="h-auto w-[42%] max-w-[120px]" />
    </span>
  );
}
