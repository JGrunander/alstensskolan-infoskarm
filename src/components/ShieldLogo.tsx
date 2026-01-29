import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

type RGB = readonly [number, number, number];

type Props = {
  src: string;
  alt: string;
  className?: string;
  /**
   * Background detection is based on sampling colors along the image edges.
   * Pixels connected to the edges that are within this tolerance (0–255) to any
   * sampled edge color will be removed.
   */
  edgeColorTolerance?: number;
};

function clamp255(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function colorDistSq(a: RGB, r: number, g: number, b: number) {
  const dr = a[0] - r;
  const dg = a[1] - g;
  const db = a[2] - b;
  return dr * dr + dg * dg + db * db;
}

function isCloseToAny(colors: RGB[], r: number, g: number, b: number, tol: number) {
  const tolSq = tol * tol;
  for (let i = 0; i < colors.length; i++) {
    if (colorDistSq(colors[i], r, g, b) <= tolSq) return true;
  }
  return false;
}

/**
 * Removes “white boxes” around logos by flood-filling from the edges and
 * making edge-connected near-white pixels transparent. This preserves interior
 * whites (like the figure inside a black shield).
 */
export default function ShieldLogo({
  src,
  alt,
  className,
  edgeColorTolerance = 28,
}: Props) {
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);

  const tolerance = useMemo(() => clamp255(edgeColorTolerance), [edgeColorTolerance]);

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

      // Sample edge colors (works even if the "transparency" is a baked checkerboard).
      // We dedupe colors with a small threshold so the list stays compact.
      const edgeColors: RGB[] = [];
      const dedupeTol = 10;
      const dedupeTolSq = dedupeTol * dedupeTol;
      const addEdgeColor = (r: number, g: number, b: number) => {
        for (let i = 0; i < edgeColors.length; i++) {
          if (colorDistSq(edgeColors[i], r, g, b) <= dedupeTolSq) return;
        }
        edgeColors.push([r, g, b] as const);
      };

      const sampleStep = Math.max(1, Math.floor(Math.min(width, height) / 64));
      const sampleAt = (x: number, y: number) => {
        const idx = (y * width + x) * 4;
        addEdgeColor(data[idx], data[idx + 1], data[idx + 2]);
      };

      for (let x = 0; x < width; x += sampleStep) {
        sampleAt(x, 0);
        sampleAt(x, height - 1);
      }
      for (let y = 0; y < height; y += sampleStep) {
        sampleAt(0, y);
        sampleAt(width - 1, y);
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

        // Only flood-fill pixels that look like the sampled edge background.
        if (a > 0 && isCloseToAny(edgeColors, r, g, b, tolerance)) {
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

      // Crop to tight bounding box of remaining (non-transparent) pixels.
      let minX = width,
        minY = height,
        maxX = -1,
        maxY = -1;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const a = data[(y * width + x) * 4 + 3];
          if (a > 0) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      // If we couldn't find any opaque pixels, fall back to original.
      if (maxX < minX || maxY < minY) {
        setProcessedUrl(null);
        return;
      }

      const cropW = maxX - minX + 1;
      const cropH = maxY - minY + 1;

      // Put the cleaned image into ctx, then crop from it.
      ctx.putImageData(imageData, 0, 0);
      const cropped = ctx.getImageData(minX, minY, cropW, cropH);
      const outCanvas = document.createElement("canvas");
      outCanvas.width = cropW;
      outCanvas.height = cropH;
      const outCtx = outCanvas.getContext("2d", { willReadFrequently: true });
      if (!outCtx) return;
      outCtx.putImageData(cropped, 0, 0);

      outCanvas.toBlob((blob) => {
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
  }, [src, tolerance]);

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
