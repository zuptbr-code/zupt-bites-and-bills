import { type RefObject, useEffect, useState } from "react";

/**
 * Polimento 55: true once the big title has left the screen (a thin bar then shows at the top).
 * Once a frame, only while the page moves.
 */
export function useTitleGone(title: RefObject<HTMLElement | null>) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    let next = 0;
    const check = () => {
      next = 0;
      const el = title.current;
      setGone(el ? el.getBoundingClientRect().bottom < 0 : false);
    };
    const onScroll = () => {
      if (next === 0) next = requestAnimationFrame(check);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (next !== 0) cancelAnimationFrame(next);
    };
  }, [title]);
  return gone;
}
