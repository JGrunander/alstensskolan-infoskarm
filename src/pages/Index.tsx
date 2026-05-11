import { useEffect, useState, useCallback, useRef } from "react";
import { Pause, Play, SkipForward, MonitorCog } from "lucide-react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import { getTvId } from "@/lib/tvId";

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
import Clock from "@/components/Clock";
import ShieldLogo from "@/components/ShieldLogo";
import FullscreenSlideshow from "@/components/FullscreenSlideshow";
import Tv3FridayOverlay from "@/components/Tv3FridayOverlay";

import { isEasterDay } from "@/lib/easter";
import { isEditorMode } from "@/lib/editorMode";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";
import stockholmVapen from "@/assets/stockholm-vapen-black.png";
import gladiatorerna from "@/assets/gladiatorerna.png";
import rastaktiviteter from "@/assets/rastaktiviteter.png";
import fritidshemmensDag from "@/assets/fritidshemmens-dag.png";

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

type ScheduleMode = 'slideshow' | 'tuesday-slideshow' | 'rastaktiviteter' | 'fritidshemmens-dag' | 'paused';

// Rastaktiviteter slideshow runs Monday 07:00 → Wednesday 10:00
const isRastaktiviteterWindow = (): boolean => {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed
  const hour = now.getHours();
  if (day === 1 && hour >= 7) return true; // Monday from 07:00
  if (day === 2) return true; // Tuesday all day
  if (day === 3 && hour < 10) return true; // Wednesday before 10:00
  return false;
};

// Fritidshemmens dag — från nu fram till tisdag 12 maj 2026 kl 17:00
const isFritidshemmensDagWindow = (): boolean => {
  const now = new Date();
  const start = new Date(2026, 4, 11, 0, 0, 0);
  const end = new Date(2026, 4, 12, 17, 0, 0);
  return now >= start && now < end;
};

const getScheduleMode = (): ScheduleMode => {
  if (isFritidshemmensDagWindow()) return 'fritidshemmens-dag';
  // Rastaktiviteter slideshow paused — awaiting new activity image
  return 'paused';
};

type DisplayMode = 'main' | 'slideshow' | 'tuesday-image' | 'rastaktiviteter' | 'fritidshemmens-dag';

const Index = () => {
  const [clockPosition, setClockPosition] = useState(getClockPosition());
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>(getScheduleMode());
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const [isTransitioningIn, setIsTransitioningIn] = useState(false);
  const [isPaused, setIsPaused] = useState(
    readStoredPause() || getScheduleMode() === 'paused'
  );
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
    if (displayMode === 'main') {
      if (scheduleMode === 'slideshow') {
        setDisplayMode('slideshow');
      } else if (scheduleMode === 'tuesday-slideshow') {
        setDisplayMode('tuesday-image');
      } else if (scheduleMode === 'rastaktiviteter') {
        setDisplayMode('rastaktiviteter');
      } else if (scheduleMode === 'fritidshemmens-dag') {
        setDisplayMode('fritidshemmens-dag');
      }
    } else if (displayMode === 'slideshow') {
      setIsTransitioningIn(true);
      setDisplayMode('main');
      setTimeout(() => setIsTransitioningIn(false), 1500);
    } else if (displayMode === 'tuesday-image' || displayMode === 'rastaktiviteter' || displayMode === 'fritidshemmens-dag') {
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

  const MAIN_DISPLAY_DURATION = 30000;
  const TUESDAY_IMAGE_DURATION = 20000;
  const IMAGE_DURATION = 20000;
  const RAST_MAIN_DURATION = 20000;
  const RAST_IMAGE_DURATION = 15000;
  const FRITIDSHEM_MAIN_DURATION = 20000;
  const FRITIDSHEM_IMAGE_DURATION = 15000;

  const handleSlideshowComplete = useCallback(() => {
    setIsTransitioningIn(true);
    setDisplayMode('main');
    setTimeout(() => setIsTransitioningIn(false), 1500);
  }, []);

  // Timer to switch between display modes
  useEffect(() => {
    if (isPaused) return;

    if (displayMode === 'main') {
      const duration =
        scheduleMode === 'rastaktiviteter' ? RAST_MAIN_DURATION :
        scheduleMode === 'fritidshemmens-dag' ? FRITIDSHEM_MAIN_DURATION :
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
  }, [displayMode, isPaused, scheduleMode]);

  // Auto-refresh page every 10 minutes
  useEffect(() => {
    const interval = setInterval(() => window.location.reload(), 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Check schedule
  useEffect(() => {
    const checkSchedule = () => {
      const newMode = getScheduleMode();
      setScheduleMode(prev => {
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
      if (newMode === 'paused') setIsPaused(true);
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

  if (displayMode === 'rastaktiviteter') {
    return (
      <div 
        className="fixed inset-0 z-50 bg-black overflow-hidden animate-fade-in"
        style={{ cursor: cursorVisible ? 'auto' : 'none', zoom: pageZoom }}
      >
        <ControlButtons />
        <img
          src={rastaktiviteter}
          alt="Rastaktiviteter denna vecka"
          className="w-full h-full object-cover"
        />

        <div className="absolute z-10" style={{ bottom: 'calc(0.75rem - 3mm)', left: 'calc(0.75rem - 3mm)' }}>
          <Clock slideshow />
        </div>
      </div>
    );
  }

  if (displayMode === 'tuesday-image') {
    return (
      <div 
        className="fixed inset-0 z-50 bg-black overflow-hidden"
        style={{ cursor: cursorVisible ? 'auto' : 'none', zoom: pageZoom }}
      >
        <ControlButtons />
        <img
          src={gladiatorerna}
          alt="Gladiatorerna - Hälsningar från sportlovet"
          className="w-full h-full object-cover"
        />
        <div className="absolute z-10" style={{ bottom: 'calc(0.75rem - 3mm)', right: 'calc(0.75rem - 3mm)' }}>
          <Clock slideshow />
        </div>
      </div>
    );
  }

  if (displayMode === 'fritidshemmens-dag') {
    return (
      <div
        className="fixed inset-0 z-50 bg-black overflow-hidden"
        style={{ cursor: cursorVisible ? 'auto' : 'none', zoom: pageZoom }}
      >
        <ControlButtons />
        <img
          src={fritidshemmensDag}
          alt="Fritidshemmens dag - Tisdag 12 maj"
          className="w-full h-full object-contain"
        />
        <div className="absolute z-10" style={{ top: 'calc(0.75rem - 3mm)', left: 'calc(0.75rem - 3mm)' }}>
          <Clock slideshow />
        </div>
      </div>
    );
  }

  if (displayMode === 'slideshow') {
    return (
      <div 
        className="fixed inset-0" 
        style={{ cursor: cursorVisible ? 'auto' : 'none', zoom: pageZoom }}
      >
        <ControlButtons />
        <FullscreenSlideshow 
          onComplete={handleSlideshowComplete}
          imageDuration={IMAGE_DURATION}
        />
      </div>
    );
  }

  return (
    <div 
      className={`min-h-screen ${easter ? 'bg-gradient-to-br from-yellow-50 via-pink-50 to-purple-50' : 'bg-gradient-to-br from-background via-background to-primary/5'} relative transition-opacity duration-[1500ms] ease-in-out border-[3px] ${easter ? 'border-yellow-300/40' : 'border-foreground/15'} overflow-hidden ${isTransitioningIn ? 'animate-fade-in' : ''}`} 
      style={{ cursor: cursorVisible ? 'auto' : 'none', zoom: pageZoom }}
    >
      <ControlButtons />
      <Tv3FridayOverlay />
      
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
    </div>
  );
};

export default Index;
