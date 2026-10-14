import type { ReactNode } from "react";
import "./DateCardLayout.css";

/** Presentational layout only. Parent DateDisplay retains its existing date,
 *  seasonal-image selection and timing logic. No image URLs are hard-coded. */
type DateCardLayoutProps = {
  dateLabel: string;
  yearImageUrl?: string | null;
  year: number;
  weekContent: ReactNode;
};

export default function DateCardLayout({
  dateLabel, yearImageUrl, year, weekContent,
}: DateCardLayoutProps) {
  return (
    <section className="alsten-date" aria-label={`Datum: ${dateLabel}`}>
      <h2 className="alsten-date__heading">{dateLabel}</h2>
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
