import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, ChevronLeft, ChevronRight } from "lucide-react";
import Index from "@/pages/Index";

// Översiktsvy: visar huvudadressen stor till vänster och TV 1/2/3 som
// mindre miniatyrer till höger. Använder iframes mot samma origin med
// ?tv=1/2/3-parametrar så varje ruta speglar exakt vad respektive TV visar.
// Sidan är endast avsedd för intern översikt och länkas inte från övriga vyer.

const screens = [
  { id: "tv1", label: "TV 1", src: "/?tv=1" },
  { id: "tv2", label: "TV 2", src: "/?tv=2" },
  { id: "tv3", label: "TV 3", src: "/?tv=3" },
];

const Oversikt = () => {
  const [now, setNow] = useState(new Date());
  // Expanderat läge: vald TV tar över hela Översikt-sidan (miniatyrerna göms).
  const [expandedTv, setExpandedTv] = useState<1 | 2 | 3 | null>(null);
  const [askTv, setAskTv] = useState(false);
  // Vilken TV som visas stor som huvudbild i den delade vyn.
  const [mainTv, setMainTv] = useState<1 | 2 | 3>(1);


  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Index läser ?tv= från URL:en, så vi sätter parametern innan vi renderar.
  const openFullscreen = (tv: 1 | 2 | 3) => {
    const url = new URL(window.location.href);
    url.searchParams.set("tv", String(tv));
    window.history.replaceState({}, "", url.toString());
    setAskTv(false);
    setExpandedTv(tv);
  };

  const closeFullscreen = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("tv");
    window.history.replaceState({}, "", url.toString());
    setExpandedTv(null);
  };

  // Helskärmsläge: dashboarden renderas direkt (inte i iframe) i 1920×1080
  // och skalas för att fylla hela fönstret. Visual Edits kan därför fortsatt
  // nå bilder och text för live-redigering.
  if (expandedTv) {
    return (
      <div className="fixed inset-0 z-40 bg-black">
        <ScaledContent>
          <Index key={`tv-${expandedTv}`} />
        </ScaledContent>
        <button
          onClick={closeFullscreen}
          className="fixed top-3 right-3 z-50 inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-semibold bg-black/60 text-white border border-white/30 hover:bg-black/80 transition-colors"
          title="Återgå till delad vy med TV 1/2/3"
        >
          <Minimize2 className="w-4 h-4" />
          Visa delad vy (TV {expandedTv})
        </button>
      </div>
    );
  }


  const cycleMainTv = (dir: -1 | 1) => {
    setMainTv((prev) => {
      const next = ((prev + dir - 1 + 3) % 3) + 1;
      return next as 1 | 2 | 3;
    });
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <header className="mb-4 flex items-end justify-between gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Översikt – Alla skärmar
            </h1>
            <p className="text-sm text-muted-foreground">
              Huvudskärm: {screens[mainTv - 1].label}. De två övriga skärmarna visas nedan.
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => cycleMainTv(-1)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-border bg-muted text-foreground hover:bg-muted/70 transition-colors"
              aria-label="Föregående huvudskärm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="inline-flex items-center justify-center min-w-[4rem] px-3 h-9 rounded-md border border-border bg-card text-sm font-semibold text-foreground">
              {screens[mainTv - 1].label}
            </span>
            <button
              onClick={() => cycleMainTv(1)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-border bg-muted text-foreground hover:bg-muted/70 transition-colors"
              aria-label="Nästa huvudskärm"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap ml-auto">
          <div className="relative">
            <button
              onClick={() => setAskTv((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-sm shadow-sm transition-all border bg-primary hover:bg-primary/90 text-primary-foreground border-primary"
              title="Visa en TV i helskärm"
            >
              <Maximize2 className="w-4 h-4" />
              Helskärm
            </button>
            {askTv && (
              <div className="absolute right-0 mt-2 z-50 w-52 rounded-md border border-border bg-popover shadow-lg p-2">
                <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">
                  Vilken skärm vill du visa?
                </p>
                {screens.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => openFullscreen((i + 1) as 1 | 2 | 3)}
                    className="w-full text-left px-2 py-2 rounded text-sm font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground border border-border">
            <span className="w-2 h-2 rounded-full bg-muted-foreground/50" />
            Läge: Delad vy
          </span>
        </div>
      </header>


      <div className="grid gap-4 h-[calc(100vh-7rem)] lg:grid-cols-[2fr_1fr]">
        {/* Huvudskärm – vald TV */}
        <div className="flex flex-col min-h-0 gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Huvudskärm:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => cycleMainTv(-1)}
                className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-border bg-muted text-foreground hover:bg-muted/70 transition-colors"
                aria-label="Föregående huvudskärm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="inline-flex items-center justify-center min-w-[3.5rem] px-2 h-7 rounded-md border border-border bg-card text-sm font-semibold text-foreground">
                {screens[mainTv - 1].label}
              </span>
              <button
                onClick={() => cycleMainTv(1)}
                className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-border bg-muted text-foreground hover:bg-muted/70 transition-colors"
                aria-label="Nästa huvudskärm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ScreenFrame
              key={screens[mainTv - 1].id}
              label={screens[mainTv - 1].label}
              src={screens[mainTv - 1].src}
              big
            />
          </div>
        </div>

        {/* Övriga skärmar som miniatyrer */}
        <div className="grid grid-rows-2 gap-4 min-h-0">
          {screens
            .filter((_, i) => i + 1 !== mainTv)
            .map((s) => (
              <ScreenFrame key={s.id} label={s.label} src={s.src} />
            ))}
        </div>
      </div>



    </div>
  );
};

const ScreenFrame = ({
  label,
  src,
  big = false,
}: {
  label: string;
  src: string;
  big?: boolean;
}) => {
  return (
    <div className="flex flex-col rounded-lg border border-border bg-card overflow-hidden shadow-sm min-h-0">
      <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b border-border">
        <span className={`font-semibold text-foreground ${big ? "text-base" : "text-xs"}`}>
          {label}
        </span>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground underline"
        >
          öppna
        </a>
      </div>
      <div className="relative flex-1 bg-black overflow-hidden">
        {/* iframe skalas ner från 1920×1080 så hela TV-vyn syns proportionellt */}
        <ScaledIframe src={src} />
      </div>
    </div>
  );
};

const ScaledIframe = ({ src }: { src: string }) => {
  // Renderar iframen i 1920×1080 och skalar ner med transform så att hela
  // TV-layouten ryms i containern oavsett storlek.
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      const s = Math.min(rect.width / 1920, rect.height / 1080);
      setScale((prev) => (Math.abs(prev - s) > 0.001 ? s : prev));
      setSize((prev) =>
        prev.w !== rect.width || prev.h !== rect.height
          ? { w: rect.width, h: rect.height }
          : prev,
      );
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0">
      <iframe
        src={src}
        title={src}
        className="border-0 bg-black"
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          marginLeft: Math.max(0, (size.w - 1920 * scale) / 2),
          marginTop: Math.max(0, (size.h - 1080 * scale) / 2),
        }}
      />
    </div>
  );
};

// Renderar barnen i 1920×1080 och skalar dem så de fyller hela fönstret.
// Innehållet renderas direkt i DOM:en (ingen iframe) så bilder och text går
// att redigera live med Visual Edits.
const ScaledContent = ({ children }: { children: React.ReactNode }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      const s = Math.min(rect.width / 1920, rect.height / 1080);
      setScale((prev) => (Math.abs(prev - s) > 0.001 ? s : prev));
      setSize((prev) =>
        prev.w !== rect.width || prev.h !== rect.height
          ? { w: rect.width, h: rect.height }
          : prev,
      );
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden">
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          marginLeft: Math.max(0, (size.w - 1920 * scale) / 2),
          marginTop: Math.max(0, (size.h - 1080 * scale) / 2),
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default Oversikt;

