import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import "./Nameday.four.css";

interface NamedayProps {
  large?: boolean;
  /** Only true when a fourth special card is present. */
  compact?: boolean;
}

const Heart = ({ small = false }: { small?: boolean }) => {
  const uid = useId().replace(/:/g, "");
  const gradientId = `nameday-heart-${uid}`;
  return (
    <svg
      viewBox="0 0 24 24"
      className={small ? "nameday-four__heart" : "w-16 h-16 2xl:w-22 2xl:h-22"}
      aria-hidden="true"
      style={{ filter: small
        ? "drop-shadow(0 0 10px rgba(236,72,113,.52))"
        : "drop-shadow(0 0 8px rgba(239,68,68,.7)) drop-shadow(0 0 20px rgba(239,68,68,.5)) drop-shadow(0 0 40px rgba(220,38,38,.3))" }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(350,80%,55%)" />
          <stop offset="100%" stopColor="hsl(330,70%,45%)" />
        </linearGradient>
      </defs>
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
};

const Nameday = ({ large = false, compact = false }: NamedayProps) => {
  const [names, setNames] = useState<string[]>(["Laddar..."]);
  const { toast } = useToast();
  const namesRef = useRef<HTMLDivElement>(null);

  // Measure only the four-card names' fixed remaining space, never a fitted font.
  useLayoutEffect(() => {
    const group = namesRef.current;
    if (!compact || !group) return;
    let frame = 0;
    let alive = true;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const fit = () => {
      frame = 0;
      if (!context || !alive || !group.clientWidth || !group.clientHeight) return;
      const style = getComputedStyle(group);
      const intendedSize = parseFloat(style.fontSize);
      context.font = `${style.fontWeight} ${intendedSize}px ${style.fontFamily}`;
      const widest = Math.max(1, ...names.map(name => context.measureText(name).width));
      const gap = parseFloat(style.rowGap) || 0;
      const lineRatio = parseFloat(style.lineHeight) / intendedSize;
      const count = Math.max(1, names.length);
      const widthSize = intendedSize * Math.max(0, group.clientWidth - 2) / widest;
      // Reserve six pixels for font ascenders/descenders beyond the line box.
      const heightSize = Math.max(0, group.clientHeight - gap * (count - 1) - 6) / (count * lineRatio);
      const size = Math.min(intendedSize, widthSize, heightSize);
      const value = `${Math.floor(size * 100) / 100}px`;
      if (group.style.getPropertyValue("--nameday-fit-size") !== value) {
        group.style.setProperty("--nameday-fit-size", value);
      }
    };
    const schedule = () => {
      if (alive && !frame) frame = requestAnimationFrame(fit);
    };
    fit();
    const observer = new ResizeObserver(schedule);
    observer.observe(group);
    window.addEventListener("resize", schedule);
    document.fonts.ready.then(schedule);
    document.fonts.addEventListener("loadingdone", schedule);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      document.fonts.removeEventListener("loadingdone", schedule);
    };
  }, [compact, names]);

  // Keep exactly the same nameday API; only presentation differs with compact=true.
  useEffect(() => {
    let alive = true;
    const fetchNameday = async () => {
      try {
        const now = new Date();
        const response = await fetch(
          `https://sholiday.faboul.se/dagar/v2.1/${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`
        );
        if (!response.ok) throw new Error("Kunde inte hämta namnsdag");
        const data = await response.json();
        if (!alive) return;
        const today = data?.dagar?.[0];
        const values = Array.isArray(today?.namnsdag)
          ? today.namnsdag.filter((v: unknown): v is string => typeof v === "string" && v.trim().length > 0)
          : [];
        setNames(values.length ? values : ["Ingen namnsdag idag"]);
      } catch (error) {
        console.error("Error fetching nameday:", error);
        if (!alive) return;
        setNames(["Kunde inte hämta"]);
        toast({
          title: "Fel vid hämtning",
          description: "Kunde inte hämta dagens namnsdag",
          variant: "destructive",
        });
      }
    };
    fetchNameday();
    return () => { alive = false; };
  }, [toast]);

  if (compact) {
    return (
      <Card className="nameday-four" data-nameday-layout="four" aria-label={`Namnsdag: ${names.join(", ")}`}>
        <div className="nameday-four__content">
          <Heart small />
          <h2 className="nameday-four__label">Namnsdag</h2>
          <span className="nameday-four__divider" aria-hidden="true" />
          <div ref={namesRef} className="nameday-four__names">
            {names.map((name, index) => (
              <span key={`${index}-${name}`} className="nameday-four__name">{name}</span>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  // Keep original spacious three-card appearance unchanged.
  return (
    <Card className="px-3 pt-0 pb-3 2xl:px-4 2xl:pt-0 2xl:pb-4 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20 h-full flex items-start justify-center overflow-visible">
      <div className="flex flex-col items-center text-center gap-2 2xl:gap-3" style={{ marginTop: "1mm" }}>
        <Heart />
        <p className={`${large ? "text-[2.925rem] 2xl:text-[4.225rem]" : "text-[2.6rem] 2xl:text-[3.9rem]"} text-muted-foreground font-bold`}>
          Namnsdag
        </p>
        <p className={`${large ? "text-[2.8rem] 2xl:text-[3.85rem]" : "text-[2.5rem] 2xl:text-[3.5rem]"} max-w-full font-bold leading-tight text-foreground`}>
          {names.join(", ")}
        </p>
      </div>
    </Card>
  );
};

export default Nameday;
