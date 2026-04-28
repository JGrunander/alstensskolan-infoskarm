import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize } from "lucide-react";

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
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (e) {
      console.error("Fullscreen toggle failed", e);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <header className="mb-4 flex items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Översikt – alla skärmar
            </h1>
            <p className="text-sm text-muted-foreground">
              Live-förhandsvisning av huvudskärmen samt TV 1, 2 och 3.
            </p>
          </div>
          <button
            onClick={toggleFullscreen}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-sm shadow-sm transition-all border ${
              isFullscreen
                ? "bg-red-600 hover:bg-red-700 text-white border-red-700"
                : "bg-primary hover:bg-primary/90 text-primary-foreground border-primary"
            }`}
            title={isFullscreen ? "Avsluta helskärm" : "Visa i helskärm"}
          >
            {isFullscreen ? (
              <>
                <Minimize className="w-4 h-4" />
                Avsluta helskärm
              </>
            ) : (
              <>
                <Maximize className="w-4 h-4" />
                Helskärm
              </>
            )}
          </button>
          <span
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
              isFullscreen
                ? "bg-red-100 text-red-700 border border-red-300"
                : "bg-muted text-muted-foreground border border-border"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isFullscreen ? "bg-red-600 animate-pulse" : "bg-muted-foreground/50"
              }`}
            />
            Läge: {isFullscreen ? "Helskärm" : "Fönster"}
          </span>
        </div>
        <div className="text-sm text-muted-foreground tabular-nums">
          {now.toLocaleTimeString("sv-SE")}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr] h-[calc(100vh-7rem)]">
        {/* Huvudskärm – ?tv=main tvingar dashboarden i iframen så vi inte
            får en rekursiv översikt-i-översikt. */}
        <ScreenFrame label="Huvudskärm (originaladress)" src="/?tv=main" big />

        {/* Tre mindre miniatyrer */}
        <div className="grid grid-rows-3 gap-4 min-h-0">
          {screens.map((s) => (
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

export default Oversikt;
