import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /**
   * All pixels connected to the image edge that are close to white will be removed.
   * 240 works well for scanned/aliased whites.
   */
  whiteThreshold?: number;
  /**
   * If true, inverts the image colors (black becomes white, white becomes black).
   */
  invert?: boolean;
  /**
   * If set, replaces all remaining opaque pixels with this color (preserving alpha).
   * Accepts any CSS-like "r,g,b" or hex string "#rrggbb".
   */
  fillColor?: string;
  /**
   * If set, recolors only the INTERIOR background (near-white pixels not connected
   * to the image edges) — i.e., the shield's filled area, leaving outline/figure intact.
   */
  interiorFillColor?: string;
  /**
   * Threshold for what counts as "near-white" for interior fill. Default 200.
   */
  interiorThreshold?: number;
};

function parseColor(c: string): [number, number, number] {
  if (c.startsWith("#")) {
    const hex = c.slice(1);
    const full = hex.length === 3 ? hex.split("").map((x) => x + x).join("") : hex;
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  }
  const [r, g, b] = c.split(",").map((n) => parseInt(n.trim(), 10));
  return [r, g, b];
}

function isNearWhite(r: number, g: number, b: number, threshold: number) {
  return r >= threshold && g >= threshold && b >= threshold;
}

/**
 * Removes "white boxes" around logos by flood-filling from the edges and
 * making edge-connected near-white pixels transparent. This preserves interior
 * whites (like the figure inside a black shield).
 * Optionally inverts the image colors.
 */
export default function ShieldLogo({
  src,
  alt,
  className,
  whiteThreshold = 240,
  invert = false,
  fillColor,
  interiorFillColor,
  interiorThreshold = 200,
}: Props) {
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);

  const threshold = useMemo(
    () => Math.max(0, Math.min(255, Math.round(whiteThreshold))),
    [whiteThreshold],
  );

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    img.onload = () => {
      if (cancelled) return;

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const { width, height } = canvas;
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;

      // Invert colors if requested (before flood fill)
      if (invert) {
        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255 - data[i];       // R
          data[i + 1] = 255 - data[i + 1]; // G
          data[i + 2] = 255 - data[i + 2]; // B
          // Keep alpha unchanged
        }
      }

      // visited map (Uint8 is enough)
      const visited = new Uint8Array(width * height);
      const qx = new Int32Array(width * height);
      const qy = new Int32Array(width * height);
      let qh = 0;
      let qt = 0;

      const push = (x: number, y: number) => {
        const idx = y * width + x;
        if (visited[idx]) return;

        const i = idx * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        // Only flood-fill opaque-ish near-white pixels.
        if (a > 0 && isNearWhite(r, g, b, threshold)) {
          visited[idx] = 1;
          qx[qt] = x;
          qy[qt] = y;
          qt++;
        }
      };

      // Seed flood fill from all edges.
      for (let x = 0; x < width; x++) {
        push(x, 0);
        push(x, height - 1);
      }
      for (let y = 0; y < height; y++) {
        push(0, y);
        push(width - 1, y);
      }

      // BFS
      while (qh < qt) {
        const x = qx[qh];
        const y = qy[qh];
        qh++;

        const idx = y * width + x;
        const i = idx * 4;
        // Make this pixel transparent.
        data[i + 3] = 0;

        if (x > 0) push(x - 1, y);
        if (x < width - 1) push(x + 1, y);
        if (y > 0) push(x, y - 1);
        if (y < height - 1) push(x, y + 1);
      }

      // Recolor the interior background. After `invert`, the originally-white
      // background becomes near-black; otherwise it's near-white. We pick the
      // matching pixels here, leaving the outline/figure intact.
      if (interiorFillColor) {
        const [ir, ig, ib] = parseColor(interiorFillColor);
        const it = Math.max(0, Math.min(255, Math.round(interiorThreshold)));
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a === 0) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const matches = invert
            ? r <= 255 - it && g <= 255 - it && b <= 255 - it // near-black
            : isNearWhite(r, g, b, it);
          if (matches) {
            data[i] = ir;
            data[i + 1] = ig;
            data[i + 2] = ib;
          }
        }
      }

      // Recolor remaining opaque pixels to a flat fill, preserving alpha.
      if (fillColor) {
        const [fr, fg, fb] = parseColor(fillColor);
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] > 0) {
            data[i] = fr;
            data[i + 1] = fg;
            data[i + 2] = fb;
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      canvas.toBlob((blob) => {
        if (cancelled || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setProcessedUrl(objectUrl);
      }, "image/png");
    };

    img.onerror = () => {
      if (!cancelled) setProcessedUrl(null);
    };

    img.src = src;

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, threshold, invert, fillColor, interiorFillColor, interiorThreshold]);

  return (
    <img
      src={processedUrl ?? src}
      alt={alt}
      className={cn(className)}
      loading="eager"
      decoding="async"
    />
  );
}
