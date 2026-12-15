import { useEffect, useState, useCallback, useRef } from "react";
import { Pause, Play, SkipForward, MonitorCog } from "lucide-react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import { getTvId, type TvId } from "@/lib/tvId";
import {getDisplayScheduleMode, getChristmasBreakRotation, type ScheduleMode} from "@/lib/schoolSchedule";

// Endast huvudskärmen (utan ?tv=1/2/3) ska kunna pausas manuellt och
// minnas det mellan sidladdningar. TV 1/2/3 fortsätter alltid sitt
// schemalagda flöde oberoende.
const isMainScreen = (): boolean => {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return !params.has("tv");
};

const PAUSE_STORAGE_KEY = "main-screen-paused";

const readStoredPause = (): boolean => {
  if (typeof window === "undefined") return false;
  if (!isMainScreen()) return false;
  try {
    return window.localStorage.getItem(PAUSE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

const writeStoredPause = (paused: boolean) => {
  if (typeof window === "undefined") return;
  if (!isMainScreen()) return;
  try {
    if (paused) window.localStorage.setItem(PAUSE_STORAGE_KEY, "1");
    else window.localStorage.removeItem(PAUSE_STORAGE_KEY);
  } catch {
    /* ignore quota / private mode */
  }
};

import SchoolHeaderV4, { type HeaderPrecipitation } from "@/components/SchoolHeaderV4";
import SkolavslutningOverlay from "@/components/SkolavslutningOverlay";
import VeckansDjurOverlay from "@/components/VeckansDjurOverlay";
import OpenSceneOverlay from "@/components/OpenSceneOverlay";
import ChristmasBreakOverlay from "@/components/ChristmasBreakOverlay";
import CykeldagOverlay from "@/components/CykeldagOverlay";
import RastaktiviteterOverlay from "@/components/RastaktiviteterOverlay";

import { isEasterDay } from "@/lib/easter";
import { isEditorMode } from "@/lib/editorMode";
import valkommenTillbakaImage from "@/assets/valkommen-tillbaka.png.asset.json";

// Get page zoom based on day (90% for Mon-Wed)
const getPageZoom = (): string => {
  return '1';
};

const getScheduleMode = (): ScheduleMode => {
  // /oversikt använder ?tv=main för huvudskärmen utan att påverka dess pausinställning.
  const tv = new URLSearchParams(window.location.search).get("tv");
  return getDisplayScheduleMode(new Date(), getTvId(), tv === null || tv === "main");
};
const isChristmasBreak = (mode: ScheduleMode) =>
  mode === 'christmas-break' || mode === 'christmas-break-preview';

// Rotation for the "Öppen Scen" image (endast TV 1 & 2):
// dashboard 25s → öppen-scen-bild 20s
const getOpenSceneRotation = (current: DisplayMode, _tvId: TvId, mode: ScheduleMode = 'open-scene'): { next: DisplayMode; duration: number } => {
  const imageMode: DisplayMode = mode === 'cykeldag' ? 'cykeldag' : 'open-scene';
  if (current === imageMode) return { next: 'main', duration: 20000 };
  return { next: imageMode, duration: 25000 };
};


// Rotation efter att Öppen Scen tagits bort (endast TV 3):
// dashboard 25s → djur-bild 20s
const getDjurOnlyRotation = (current: DisplayMode): { next: DisplayMode; duration: number } => {
  if (current === 'djur') return { next: 'main', duration: 20000 };
  return { next: 'djur', duration: 25000 };
};

// Tillfällig rotation: TV1/2 visar infoskärm → rastaktiviteter, medan TV3
// fortsätter med veckoschemat som ett tredje steg.
const getRastLiveRotation = (current: DisplayMode, tvId: TvId): { next: DisplayMode; duration: number } => {
  if (current === 'rastaktiviteter-live') {
    return { next: tvId === 3 ? 'djur' : 'main', duration: 20000 };
  }
  if (current === 'djur') return { next: 'main', duration: 20000 };
  return { next: 'rastaktiviteter-live', duration: 25000 };
};


const getLuciaDjurRotation = (current: DisplayMode): { next: DisplayMode; duration: number } => {
  if (current === 'open-scene') return { next: 'djur', duration: 20000 };
  if (current === 'djur') return { next: 'main', duration: 20000 };
  return { next: 'open-scene', duration: 25000 };
};

type DisplayMode = 'main' | 'slideshow' | 'tuesday-image' | 'rastaktiviteter' | 'fritidshemmens-dag' | 'valkommen-tillbaka' | 'djur' | 'open-scene' | 'cykeldag' | 'rastaktiviteter-live' | 'christmas-break';

const Index = () => {
  const infoRowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = infoRowRef.current;
    if (!row) return;
    const observer = new ResizeObserver(([entry]) => {
      row.style.setProperty("--released-height", `${entry.contentRect.height * 0.03}px`);
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  const [precipitationNow, setPrecipitationNow] = useState<HeaderPrecipitation>("none");
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>(getScheduleMode);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const [isTransitioningIn, setIsTransitioningIn] = useState(false);
  const [isPaused, setIsPaused] = useState(readStoredPause());
  const isMain = isMainScreen();

  // Spara paus-läget i localStorage så huvudskärmen minns det efter omladdning
  // (sker endast på huvudskärmen – TV 1/2/3 påverkas inte).
  useEffect(() => {
    if (isMain) writeStoredPause(isPaused);
  }, [isPaused, isMain]);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [pageZoom, setPageZoom] = useState(getPageZoom());
  const [easter, setEaster] = useState(isEasterDay());
  const cursorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showEditorOverviewButton = isEditorMode() && isMain;
  
  const goToNextView = useCallback(() => {
    if (isChristmasBreak(scheduleMode)) {
      setDisplayMode(getChristmasBreakRotation(displayMode === 'christmas-break').next);
      return;
    }
    if (scheduleMode === 'rastaktiviteter-live') {
      const { next } = getRastLiveRotation(displayMode, getTvId());
      if (next === 'main') setIsTransitioningIn(true);
      setDisplayMode(next);
      if (next === 'main') setTimeout(() => setIsTransitioningIn(false), 1500);
      return;
    }

    if (scheduleMode === 'lucia' || scheduleMode === 'lucia-djur' || scheduleMode === 'open-scene' || scheduleMode === 'christmas-greeting' || scheduleMode === 'djur-only' || scheduleMode === 'cykeldag') {
      const { next } = scheduleMode === 'djur-only'
        ? getDjurOnlyRotation(displayMode)
        : scheduleMode === 'lucia-djur' ? getLuciaDjurRotation(displayMode) : getOpenSceneRotation(displayMode, getTvId(), scheduleMode);
      if (next === 'main') setIsTransitioningIn(true);
      setDisplayMode(next);
      if (next === 'main') setTimeout(() => setIsTransitioningIn(false), 1500);
      return;
    }

    if (displayMode === 'main') {
      if (scheduleMode === 'slideshow') {
        setDisplayMode('slideshow');
      } else if (scheduleMode === 'tuesday-slideshow') {
        setDisplayMode('tuesday-image');
      } else if (scheduleMode === 'rastaktiviteter') {
        setDisplayMode('rastaktiviteter');
      } else if (scheduleMode === 'fritidshemmens-dag') {
        setDisplayMode('fritidshemmens-dag');
      } else if (scheduleMode === 'valkommen-tillbaka') {
        setDisplayMode('valkommen-tillbaka');
      }
    } else if (displayMode === 'slideshow') {
      setIsTransitioningIn(true);
      setDisplayMode('main');
      setTimeout(() => setIsTransitioningIn(false), 1500);
    } else if (displayMode === 'tuesday-image' || displayMode === 'rastaktiviteter' || displayMode === 'fritidshemmens-dag' || displayMode === 'valkommen-tillbaka') {
      setIsTransitioningIn(true);
      setDisplayMode('main');
      setTimeout(() => setIsTransitioningIn(false), 1500);
    }
  }, [displayMode, scheduleMode]);

  // Hide cursor after 3 seconds of inactivity
  useEffect(() => {
    const hideCursor = () => setCursorVisible(false);
    const showCursor = () => {
      setCursorVisible(true);
      if (cursorTimeoutRef.current) clearTimeout(cursorTimeoutRef.current);
      cursorTimeoutRef.current = setTimeout(hideCursor, 3000);
    };
    cursorTimeoutRef.current = setTimeout(hideCursor, 3000);
    window.addEventListener('mousemove', showCursor);
    return () => {
      window.removeEventListener('mousemove', showCursor);
      if (cursorTimeoutRef.current) clearTimeout(cursorTimeoutRef.current);
    };
  }, []);

  const MAIN_DISPLAY_DURATION = 20000;
  const TUESDAY_IMAGE_DURATION = 20000;
  const IMAGE_DURATION = 20000;
  const RAST_MAIN_DURATION = 20000;
  const RAST_IMAGE_DURATION = 15000;
  const FRITIDSHEM_MAIN_DURATION = 20000;
  const FRITIDSHEM_IMAGE_DURATION = 15000;
  const VALKOMMEN_TILLBAKA_IMAGE_DURATION = 20000;

  const handleSlideshowComplete = useCallback(() => {
    setIsTransitioningIn(true);
    setDisplayMode('main');
    setTimeout(() => setIsTransitioningIn(false), 1500);
  }, []);

  // Timer to switch between display modes
  useEffect(() => {
    // Det beställda entimmestestet körs även om huvudskärmen tidigare pausats.
    // Den sparade inställningen ändras inte och gäller igen efter testet.
    if (isPaused && scheduleMode !== 'christmas-break-preview') return;

    if (isChristmasBreak(scheduleMode)) {
      const { next, duration } = getChristmasBreakRotation(displayMode === 'christmas-break');
      const timer = setTimeout(() => setDisplayMode(next), duration);
      return () => clearTimeout(timer);
    }

    if (scheduleMode === 'rastaktiviteter-live') {
      const { next, duration } = getRastLiveRotation(displayMode, getTvId());
      const timer = setTimeout(() => {
        if (next === 'main') setIsTransitioningIn(true);
        setDisplayMode(next);
        if (next === 'main') setTimeout(() => setIsTransitioningIn(false), 1500);
      }, duration);
      return () => clearTimeout(timer);
    }

    if (scheduleMode === 'lucia' || scheduleMode === 'lucia-djur' || scheduleMode === 'open-scene' || scheduleMode === 'christmas-greeting' || scheduleMode === 'djur-only' || scheduleMode === 'cykeldag') {
      const { next, duration } = scheduleMode === 'djur-only'
        ? getDjurOnlyRotation(displayMode)
        : scheduleMode === 'lucia-djur' ? getLuciaDjurRotation(displayMode) : getOpenSceneRotation(displayMode, getTvId(), scheduleMode);
      const timer = setTimeout(() => {
        if (next === 'main') setIsTransitioningIn(true);
        setDisplayMode(next);
        if (next === 'main') setTimeout(() => setIsTransitioningIn(false), 1500);
      }, duration);
      return () => clearTimeout(timer);
    }

    if (displayMode === 'main') {
      const duration =
        scheduleMode === 'rastaktiviteter' ? RAST_MAIN_DURATION :
        scheduleMode === 'fritidshemmens-dag' ? FRITIDSHEM_MAIN_DURATION :
        scheduleMode === 'valkommen-tillbaka' ? MAIN_DISPLAY_DURATION :
        MAIN_DISPLAY_DURATION;
      const timer = setTimeout(() => {
        if (scheduleMode === 'slideshow') {
          setDisplayMode('slideshow');
        } else if (scheduleMode === 'tuesday-slideshow') {
          setDisplayMode('tuesday-image');
        } else if (scheduleMode === 'rastaktiviteter') {
          setDisplayMode('rastaktiviteter');
        } else if (scheduleMode === 'fritidshemmens-dag') {
          setDisplayMode('fritidshemmens-dag');
        } else if (scheduleMode === 'valkommen-tillbaka') {
          setDisplayMode('valkommen-tillbaka');
        }
      }, duration);
      return () => clearTimeout(timer);
    }

    if (displayMode === 'tuesday-image') {
      const timer = setTimeout(() => {
        setIsTransitioningIn(true);
        setDisplayMode('main');
        setTimeout(() => setIsTransitioningIn(false), 1500);
      }, TUESDAY_IMAGE_DURATION);
      return () => clearTimeout(timer);
    }

    if (displayMode === 'rastaktiviteter') {
      const timer = setTimeout(() => {
        setIsTransitioningIn(true);
        setDisplayMode('main');
        setTimeout(() => setIsTransitioningIn(false), 1500);
      }, RAST_IMAGE_DURATION);
      return () => clearTimeout(timer);
    }

    if (displayMode === 'fritidshemmens-dag') {
      const timer = setTimeout(() => {
        setIsTransitioningIn(true);
        setDisplayMode('main');
        setTimeout(() => setIsTransitioningIn(false), 1500);
      }, FRITIDSHEM_IMAGE_DURATION);
      return () => clearTimeout(timer);
    }

    if (displayMode === 'valkommen-tillbaka') {
      const timer = setTimeout(() => {
        setIsTransitioningIn(true);
        setDisplayMode('main');
        setTimeout(() => setIsTransitioningIn(false), 1500);
      }, VALKOMMEN_TILLBAKA_IMAGE_DURATION);
      return () => clearTimeout(timer);
    }
  }, [displayMode, isPaused, scheduleMode]);

  // Auto-refresh page every 10 minutes
  useEffect(() => {
    // Via vakthunden i index.html: laddar bara om när servern svarar, så ett
    // kort nätverksavbrott inte lämnar skärmen på webbläsarens felsida.
    const interval = setInterval(() => {
      const safeReload = (window as unknown as { kioskSafeReload?: (reason: string) => void }).kioskSafeReload;
      if (safeReload) safeReload('schemalagd omladdning');
      else window.location.reload();
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Check schedule
  useEffect(() => {
    const checkSchedule = () => {
      const newMode = getScheduleMode();
      // Stop an expired scheduled poster, but keep the user's manual pause choice.
      if (scheduleMode !== newMode) {
        setDisplayMode('main');
        setScheduleMode(newMode);
      }
      setEaster(isEasterDay());
    };
    // Kontrollera gränsen 00:10 även om en kiosk redan är öppen.
    const interval = setInterval(checkSchedule, 1000);
    return () => clearInterval(interval);
  }, [scheduleMode]);

  // Update page zoom
  useEffect(() => {
    const checkPageZoom = () => {
      const newZoom = getPageZoom();
      if (newZoom !== pageZoom) setPageZoom(newZoom);
    };
    const interval = setInterval(checkPageZoom, 60000);
    return () => clearInterval(interval);
  }, [pageZoom]);

  const ControlButtons = () => {
    if(!isMain || scheduleMode === "christmas-break-preview")return null; // TV1/2/3 always follow their own schedules.
    // På huvudskärmen blir paus-knappen tydligt synlig när vi är pausade,
    // så det är uppenbart att skärmen är "stoppad" och redo att ändras.
    // Skip-knappen är fortsatt diskret (visas vid hover).
    const pausedAndVisible = isPaused && isMain;
    return (
      <div className="fixed bottom-4 left-4 z-[60] flex gap-2 items-center">
        <button
          onClick={() => setIsPaused(prev => !prev)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:opacity-100 focus:opacity-100 active:opacity-100 ${
            pausedAndVisible
              ? 'opacity-100 bg-red-600 hover:bg-red-700 text-white shadow-lg ring-4 ring-red-300/50 animate-pulse'
              : isPaused
                ? 'opacity-0 bg-red-600 hover:bg-red-700 text-white'
                : 'opacity-0 bg-black/30 hover:bg-black/70 text-white/50 hover:text-white'
          }`}
          title={isPaused ? "Starta bildspel igen" : "Pausa huvudskärmen för att ändra"}
        >
          {isPaused ? <Play className="w-6 h-6" /> : <Pause className="w-6 h-6" />}
        </button>
        {pausedAndVisible && (
          <span className="px-3 py-1.5 rounded-md bg-red-600 text-white text-sm font-semibold shadow-lg select-none">
            Pausad – redo att ändra
          </span>
        )}
        <button
          onClick={goToNextView}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:opacity-100 focus:opacity-100 active:opacity-100 bg-black/30 hover:bg-black/70 text-white/50 hover:text-white ${
            pausedAndVisible ? 'opacity-100' : 'opacity-0'
          }`}
          title="Nästa vy"
        >
          <SkipForward className="w-6 h-6" />
        </button>
      </div>
    );
  };

  return (
    <div 
      className={`min-h-screen ${easter ? 'bg-gradient-to-br from-yellow-50 via-pink-50 to-purple-50' : 'bg-gradient-to-br from-background via-background to-primary/5'} relative transition-opacity duration-[1500ms] ease-in-out border-[3px] ${easter ? 'border-yellow-300/40' : 'border-foreground/15'} overflow-hidden`} 
      style={{ cursor: cursorVisible ? 'auto' : 'none', zoom: pageZoom }}
    >
      <ControlButtons />
      <SkolavslutningOverlay />
      <VeckansDjurOverlay visible={displayMode === 'djur'} />
      <OpenSceneOverlay visible={displayMode === 'open-scene'} christmasGreeting={scheduleMode === 'christmas-greeting'} />
      <ChristmasBreakOverlay visible={isChristmasBreak(scheduleMode) && displayMode === 'christmas-break'} />
      <CykeldagOverlay visible={displayMode === 'cykeldag'} />
      <RastaktiviteterOverlay visible={displayMode === 'rastaktiviteter-live'} />

      
      <style>{`
        @media (min-width: 1536px) {
          .info-row-height-trial {
            transform: scaleY(0.97);
            transform-origin: top;
            margin-bottom: calc(0px - var(--released-height, 0px));
          }
          .info-cards-grid {
            zoom: 0.95;
          }
          [data-info-row-size-preview] .info-cards-grid {
            zoom: 0.9215;
          }
          /* Keep the TV middle row independent of weather text and weekly artwork. */
          .info-cards-grid {
            grid-template-rows: minmax(0, 1fr);
            height: 31vh;
            min-height: 0;
          }
          .info-cards-grid > * {
            min-height: 0 !important;
            max-height: 100%;
          }
          .info-cards-grid:not(.info-cards-grid--four) > :first-child[data-weather-card] {
            contain: size;
          }
        }
      `}</style>
      <div
        data-info-row-size-preview={new URLSearchParams(window.location.search).get("breddtest") === "1" ? "" : undefined}
        className="w-full flex flex-col min-h-screen" style={{ paddingLeft: '0', paddingRight: '0', paddingBottom: '0' }}>
        <SchoolHeaderV4 precipitationNow={precipitationNow} />
        <div ref={infoRowRef} className="info-row-height-trial flow-root shrink-0 relative z-20">
          <InfoCardsGrid onPrecipitationNowChange={setPrecipitationNow} />
        </div>
        <div className="flex-1 flex flex-col [&>div]:flex-1">
          <MealSchedule />
        </div>
      </div>

      {/* Välkommen tillbaka fullscreen image overlay */}
      {displayMode === 'valkommen-tillbaka' && (
        <div className="fixed inset-0 z-50 bg-black transition-opacity duration-[1500ms] ease-in-out animate-fade-in">
          <img
            src={valkommenTillbakaImage.url}
            alt="Välkommen tillbaka till skolan"
            className="w-full h-full object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default Index;
