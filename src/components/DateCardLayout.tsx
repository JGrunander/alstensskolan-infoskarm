import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./DateCardLayout.css";

/** Presentational layout only. Parent DateDisplay retains its existing date,
 *  seasonal-image selection and timing logic. No image URLs are hard-coded. */
type DateCardLayoutProps = {
  dateLabel: string;
  yearImageUrl?: string | null;
  year: number;
  weekContent: ReactNode;
};

// The CSS clamp is the intended size; a long Swedish label may only shrink to
// this fraction of it before the text would otherwise have to be cut off.
const FIT_FLOOR = 0.7;

export default function DateCardLayout({
  dateLabel, yearImageUrl, year, weekContent,
}: DateCardLayoutProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // "Onsdag 30 September" is much wider than "Onsdag 14 Oktober". The heading
  // is measured at the CSS size with any previous override removed, so the
  // written value only depends on the card width and the label. When the
  // ResizeObserver fires a second time it therefore produces the same value
  // and writes nothing, which keeps the layout from oscillating.
  useLayoutEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;
    let lastKey = "";

    const fit = () => {
      const previous = heading.style.fontSize;
      heading.style.fontSize = "";
      const available = heading.clientWidth;
      const needed = heading.scrollWidth;
      const base = parseFloat(getComputedStyle(heading).fontSize);
      heading.style.fontSize = previous;
      if (!available || !needed || !base) return;

      const target = Math.max(Math.min((available * 0.995) / needed, 1), FIT_FLOOR) * base;
      const key = `${available}|${target.toFixed(1)}`;
      if (key === lastKey) return;
      lastKey = key;
      heading.style.fontSize = target >= base - 0.5 ? "" : `${target}px`;
    };

    fit();
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    observer.observe(heading);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [dateLabel]);

  return (
    <section className="alsten-date" aria-label={`Datum: ${dateLabel}`}>
      <h2 className="alsten-date__heading" ref={headingRef}>{dateLabel}</h2>
      <div className="alsten-date__bottom">
        <div className="alsten-date__half alsten-date__year">
          {yearImageUrl ? (
            <img src={yearImageUrl} alt={String(year)} />
          ) : (
            <span className="alsten-date__year-fallback">{year}</span>
          )}
        </div>
        <div className="alsten-date__divider" aria-hidden="true" />
        <div className="alsten-date__half alsten-date__week">
          {weekContent}
        </div>
      </div>
    </section>
  );
}
