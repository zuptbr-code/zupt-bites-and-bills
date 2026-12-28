import { useCallback, useEffect, useState } from "react";

import { LAST_BACKUP_KEY } from "@/lib/copia";

/**
 * Etapa 78 (plano do fechamento final): the day of the last cópia de segurança, kept on the
 * computer where it was downloaded. Read after the page shows (the server has no such memory).
 */
export function useLastBackup() {
  const [last, setLast] = useState<string | null>(null);
  const [read, setRead] = useState(false);
  useEffect(() => {
    try {
      setLast(window.localStorage.getItem(LAST_BACKUP_KEY));
    } catch {
      setLast(null);
    }
    setRead(true);
  }, []);
  const remember = useCallback((at: Date) => {
    const value = at.toISOString();
    try {
      window.localStorage.setItem(LAST_BACKUP_KEY, value);
    } catch {
      // A browser that keeps nothing: the cópia was still downloaded.
    }
    setLast(value);
  }, []);
  return { last, read, remember };
}
