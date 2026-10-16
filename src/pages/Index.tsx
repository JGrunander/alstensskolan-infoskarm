import { useEffect, useState, useCallback, useRef } from "react";
import { Pause, Play, SkipForward, MonitorCog } from "lucide-react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import { getTvId, type TvId } from "@/lib/tvId";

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

import WeekendGreeting from "@/components/WeekendGreeting";
import SkolavslutningOverlay from "@/components/SkolavslutningOverlay";
import VeckansDjurOverlay from "@/components/VeckansDjurOverlay";
import OpenSceneOverlay from "@/components/OpenSceneOverlay";
import CykeldagOverlay from "@/components/CykeldagOverlay";
import RastaktiviteterOverlay from "@/components/RastaktiviteterOverlay";
import Clock from "@/components/Clock";
import ShieldLogo from "@/components/ShieldLogo";

import { isEasterDay } from "@/lib/easter";
import { isEditorMode } from "@/lib/editorMode";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";
import stockholmVapen from "@/assets/stockholm-vapen-black.png";
import valkommenTillbakaImage from "@/assets/valkommen-tillbaka.png.asset.json";

// Get clock position based on day and whether it's a new school week
const getClockPosition = (): string => {
  const now = new Date();
  const day = now.getDay();
  
  if (day >= 1 && day <= 3) return 'calc(52% + 6mm)';
  if (day === 0 || day === 6) return 'calc(52% + 3mm)';
  if (day === 4) return 'calc(52% + 6mm)';
  if (day === 5) return 'calc(52.5% + 3.5mm)';
  
  return '51%';
};

// Get page zoom based on day (90% for Mon-Wed)
const getPageZoom = (): string => {
  return '1';
};

type ScheduleMode = 'slideshow' | 'tuesday-slideshow' | 'rastaktiviteter' | 'fritidshemmens-dag' | 'valkommen-tillbaka' | 'paused' | 'open-scene' | 'djur-only' | 'cykeldag' | 'rastaktiviteter-live';

const getScheduleMode = (): ScheduleMode => {
  const now = new Date();
  // Tillfälliga rastaktiviteter på alla skärmar: måndag 5 oktober från
  // kl. 16:15 till onsdag 7 oktober 2026 kl. 10:00.
  const rastLiveStart = new Date(2026, 9, 5, 16, 15, 0);
  const rastLiveEnd = new Date(2026, 9, 7, 10, 0, 0);
  if (now >= rastLiveStart && now < rastLiveEnd) return 'rastaktiviteter-live';

  // Måndag 17 augusti 2026 kl 07:00–20:00 visas välkommen-tillbaka-bilden
  const start = new Date(2026, 7, 17, 7, 0, 0); // month is 0-indexed
  const end = new Date(2026, 7, 17, 23, 0, 0);
  if (now >= start && now < end) return 'valkommen-tillbaka';

  const tvId = getTvId();
  const day = now.getDay();

  // 4:ornas Cykeldag: tisdag 15 september 2026 kl 07:00–23:00, endast TV 1 & 2.
  const cykelStart = new Date(2026, 8, 15, 7, 0, 0);
  const cykelEnd = new Date(2026, 8, 15, 23, 0, 0);
  if (tvId !== 3 && now >= cykelStart && now < cykelEnd) return 'cykeldag';

  // Öppen Scen visas endast fredag 07:00 till lördag 01:00, och bara på TV 1 & 2.
  const hour = now.getHours();
  if ((day === 5 && hour >= 7) || (day === 6 && hour < 1)) {
    return tvId === 3 ? 'djur-only' : 'open-scene';
  }

  // Övriga dagar: TV 3 växlar mellan infoskärm och djur/fritidsbild;
  // TV 1 & 2 visar bara infoskärm.
  return tvId === 3 ? 'djur-only' : 'paused';
};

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


type DisplayMode = 'main' | 'slideshow' | 'tuesday-image' | 'rastaktiviteter' | 'fritidshemmens-dag' | 'valkommen-tillbaka' | 'djur' | 'open-scene' | 'cykeldag' | 'rastaktiviteter-live';

const Index = () => {
  const [clockPosition, setClockPosition] = useState(getClockPosition());
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>(getScheduleMode());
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
    if (scheduleMode === 'rastaktiviteter-live') {
      const { next } = getRastLiveRotation(displayMode, getTvId());
      if (next === 'main') setIsTransitioningIn(true);
      setDisplayMode(next);
      if (next === 'main') setTimeout(() => setIsTransitioningIn(false), 1500);
      return;
    }

    if (scheduleMode === 'open-scene' || scheduleMode === 'djur-only' || scheduleMode === 'cykeldag') {
      const { next } = scheduleMode === 'djur-only'
        ? getDjurOnlyRotation(displayMode)
        : getOpenSceneRotation(displayMode, getTvId(), scheduleMode);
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
    if (isPaused) return;

    if (scheduleMode === 'rastaktiviteter-live') {
      const { next, duration } = getRastLiveRotation(displayMode, getTvId());
      const timer = setTimeout(() => {
        if (next === 'main') setIsTransitioningIn(true);
        setDisplayMode(next);
        if (next === 'main') setTimeout(() => setIsTransitioningIn(false), 1500);
      }, duration);
      return () => clearTimeout(timer);
    }

    if (scheduleMode === 'open-scene' || scheduleMode === 'djur-only' || scheduleMode === 'cykeldag') {
      const { next, duration } = scheduleMode === 'djur-only'
        ? getDjurOnlyRotation(displayMode)
        : getOpenSceneRotation(displayMode, getTvId(), scheduleMode);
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
      setScheduleMode(prev => {
        // Lämna den tillfälliga bilden direkt när perioden tar slut.
        if (prev === 'rastaktiviteter-live' && newMode !== 'rastaktiviteter-live') {
          setDisplayMode('main');
        }
        // Auto-resume when entering rastaktiviteter window from paused
        if (prev === 'paused' && newMode === 'rastaktiviteter') {
          setIsPaused(false);
        }
        // Auto-pause when leaving rastaktiviteter window
        if (prev === 'rastaktiviteter' && newMode === 'paused') {
          setIsPaused(true);
          setDisplayMode('main');
        }
        return newMode;
      });
      if (newMode === 'paused') {
        setIsPaused(true);
        setDisplayMode('main');
      }
      if (newMode === 'djur-only' || newMode === 'cykeldag' || newMode === 'rastaktiviteter-live' || newMode === 'open-scene') setIsPaused(false);
      setEaster(isEasterDay());
    };
    const interval = setInterval(checkSchedule, 60000);
    return () => clearInterval(interval);
  }, []);

  // Update clock position
  useEffect(() => {
    const checkClockPosition = () => {
      const newPosition = getClockPosition();
      if (newPosition !== clockPosition) setClockPosition(newPosition);
    };
    const interval = setInterval(checkClockPosition, 60000);
    return () => clearInterval(interval);
  }, [clockPosition]);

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
      className={`min-h-screen ${easter ? 'bg-gradient-to-br from-yellow-50 via-pink-50 to-purple-50' : 'bg-gradient-to-br from-background via-background to-primary/5'} relative transition-opacity duration-[1500ms] ease-in-out border-[3px] ${easter ? 'border-yellow-300/40' : 'border-foreground/15'} overflow-hidden ${isTransitioningIn ? 'animate-fade-in' : ''}`} 
      style={{ cursor: cursorVisible ? 'auto' : 'none', zoom: pageZoom }}
    >
      <ControlButtons />
      <SkolavslutningOverlay />
      <VeckansDjurOverlay visible={displayMode === 'djur'} />
      <OpenSceneOverlay visible={displayMode === 'open-scene'} />
      <CykeldagOverlay visible={displayMode === 'cykeldag'} />
      <RastaktiviteterOverlay visible={displayMode === 'rastaktiviteter-live'} />

      
      <div className="w-full flex flex-col min-h-screen" style={{ paddingLeft: '0', paddingRight: '0', paddingBottom: '0' }}>
        <div className="relative overflow-hidden shadow-lg">
          <img
            src={schoolImage}
            alt="Ålstensskolan - skolbyggnad med klocka"
            className="w-full h-56 md:h-64 2xl:h-72 object-cover object-[center_60%]"
          />
          <div 
            className="absolute top-[22%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: clockPosition }}
          >
            <Clock overlay />
          </div>
          <img
            src={schoolMap}
            alt="Karta över Ålstensskolan"
            className="absolute top-0 right-0 bottom-0 w-auto max-w-[60%] h-full object-cover object-center rounded-2xl shadow-xl"
          />
          <div className="absolute left-0 right-0 pt-4 md:pt-6 2xl:pt-8 pb-0 px-4 md:px-6 2xl:px-8 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end" style={{ bottom: '-5mm' }}>
            <div className="flex-1" />
            <div style={{ marginBottom: '-5mm' }}><WeekendGreeting /></div>
            <div className="inline-flex items-center" style={{ gap: '1mm' }}>
              <h1 className="text-[3.2rem] md:text-[4rem] 2xl:text-[5rem] font-extrabold text-white" style={{ fontFamily: "'Nunito', sans-serif" }}>
                Välkommen till Ålstensskolan
              </h1>
              <div style={{ marginLeft: '-13mm' }}>
                <ShieldLogo
                  src={stockholmVapen}
                  alt="Stockholms stads vapen"
                  className="h-[4.5rem] md:h-[5.5rem] 2xl:h-[6.5rem] w-auto flex-shrink-0"
                  invert
                  interiorFillColor="#F4E9D0"
                />
              </div>
            </div>
          </div>
        </div>
        <InfoCardsGrid />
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
