import veckansDjurAsset from "@/assets/veckans-djur-v3.png.asset.json";
import mandagarFotbollAsset from "@/assets/mandagar-fotboll.png.asset.json";
import { getTvId } from "@/lib/tvId";

interface VeckansDjurOverlayProps {
  visible: boolean;
}

// Fotbollsbilden visas måndagarna 7, 14, 21 och 28 september 2026,
// varje dag mellan kl. 07:00 och 23:00.
const FOTBOLL_MONDAYS = [
  { date: 7, start: 7, end: 23 },
  { date: 14, start: 7, end: 23 },
  { date: 21, start: 7, end: 23 },
  { date: 28, start: 7, end: 23 },
];

const isFotbollMonday = (now: Date) => {
  return FOTBOLL_MONDAYS.some(({ date, start, end }) => {
    const startAt = new Date(2026, 8, date, start, 0, 0);
    const endAt = new Date(2026, 8, date, end, 0, 0);
    return now >= startAt && now < endAt;
  });
};

// Visas ENDAST på TV 3. Bilden fyller skärmen i 16:9-format och tonas in/ut
// beroende på visible-prop från rotationen i Index.tsx.
const VeckansDjurOverlay = ({ visible }: VeckansDjurOverlayProps) => {
  if (getTvId() !== 3) return null;

  const now = new Date();
  const showFotboll = now >= SWITCH_AT && now < END_AT;
  const image = showFotboll ? mandagarFotbollAsset : veckansDjurAsset;
  const alt = showFotboll
    ? "Måndagar ute till 15:20 – fotboll"
    : "Vi har nu börjat med veckans Djur/Insekt!";

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none bg-black flex items-center justify-center transition-opacity ease-in-out"
      style={{
        opacity: visible ? 1 : 0,
        transitionDuration: "1200ms",
      }}
    >
      <div className="relative w-full max-h-screen aspect-video">
        <img
          src={image.url}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
};



export default VeckansDjurOverlay;
