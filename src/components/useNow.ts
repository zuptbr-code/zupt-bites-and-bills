import { clockNow } from "@/lib/clock";
import { useEffect, useState } from "react";

/** The clock of the screens that change with time (Etapa 35), every 30 seconds. */
export function useNow() {
  const [now, setNow] = useState(() => clockNow());
  useEffect(() => {
    const timer = setInterval(() => setNow(clockNow()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
