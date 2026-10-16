import { useEffect, useState } from "react";

// Laddar en bild i förväg och säger till först när den faktiskt finns.
// Helskärmsbilderna har svart bakgrund – visas de innan bilden laddats
// (eller om hämtningen misslyckas under ett nätglapp) blir hela TV:n svart.
// Misslyckas hämtningen görs ett nytt försök var 30:e sekund.
const RETRY_MS = 30_000;

export const useImageReady = (src: string): boolean => {
  const [readySrc, setReadySrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => {
      const img = new Image();
      img.onload = () => {
        if (!cancelled) setReadySrc(src);
      };
      img.onerror = () => {
        if (!cancelled) timer = setTimeout(load, RETRY_MS);
      };
      img.src = src;
    };
    load();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [src]);

  return readySrc === src;
};
