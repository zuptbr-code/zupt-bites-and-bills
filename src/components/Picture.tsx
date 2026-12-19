import type { ComponentProps } from "react";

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
  if (src) return <img src={src} alt={alt} className={className} {...img} />;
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
