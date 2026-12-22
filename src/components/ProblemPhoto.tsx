import { useEffect, useState } from "react";
import { isProblemPhoto, problemPhotoUrl } from "@/lib/catalog-db";
import type { SupabaseArea } from "@/lib/supabase";

/**
 * Etapa 55: the photo the customer sent with a problem. A closed photo opens with the session
 * of the area looking at it (the store or the Zupt); the old ones open as they are.
 */
export function ProblemPhoto({ photo, area }: { photo: string; area: SupabaseArea }) {
  const closed = isProblemPhoto(photo);
  const [opened, setOpened] = useState<{ photo: string; url: string | null } | null>(null);
  useEffect(() => {
    if (!closed) return;
    let alive = true;
    void problemPhotoUrl(photo, area)
      .catch(() => null)
      .then((url) => {
        if (alive) setOpened({ photo, url });
      });
    return () => {
      alive = false;
    };
  }, [closed, photo, area]);
  const src = closed ? (opened?.photo === photo ? opened.url : null) : photo;
  if (!src) return null;
  return (
    <img
      src={src}
      alt="Foto enviada pelo cliente"
      className="mt-3 max-h-56 w-full rounded-[16px] object-cover"
    />
  );
}
