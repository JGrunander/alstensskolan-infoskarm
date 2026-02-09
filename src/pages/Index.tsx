import { useEffect, useState, useCallback, useRef } from "react";
import { Pause, Play, SkipForward } from "lucide-react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import Snowflakes from "@/components/Snowflakes";
import WeekendGreeting from "@/components/WeekendGreeting";
import Clock from "@/components/Clock";
import ShieldLogo from "@/components/ShieldLogo";
import FullscreenSlideshow from "@/components/FullscreenSlideshow";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";
import stockholmVapen from "@/assets/stockholm-vapen-black.png";
import alertImage from "@/assets/alert-image.png";

// Get clock position based on day and whether it's a new school week
// Resets to default (52.5%) at 23:59 Sunday for new school week
const getClockPosition = (): string => {
  const now = new Date();
  const day = now.getDay();
  
  // Default position for Mon-Wed and weekend
  if (day >= 1 && day <= 3) return '52.5%';
  if (day === 0 || day === 6) return '52.5%';
  
  // Thursday position
  if (day === 4) return '54.1%';
  
  // Friday position
  if (day === 5) return '53.9%';
  
  return '52.5%';
};

// Get page zoom based on day (90% for Mon-Wed to fit TV monitor better)
const getPageZoom = (): string => {
  const now = new Date();
  const day = now.getDay();
  
  // Monday (1), Tuesday (2), Wednesday (3): 90% zoom
  if (day >= 1 && day <= 3) return '0.90';
  
  // Other days: normal zoom
  return '1';
};

// Determine which schedule mode is active
// Alert mode: Until Friday 08:00 (alternates alert image <-> info screen, 30s each)
// Slideshow mode: Friday 08:00-14:00 (regular 5-image slideshow)
// Paused: Outside scheduled times
type ScheduleMode = 'alert' | 'slideshow' | 'paused';

const getScheduleMode = (): ScheduleMode => {
  const now = new Date();
  const day = now.getDay(); // 0=Sunday, 5=Friday
  const hour = now.getHours();
  
  // Friday 08:00-14:00: Regular slideshow
  if (day === 5 && hour >= 8 && hour < 14) {
    return 'slideshow';
  }
  
  // Before Friday 08:00 this week: Alert mode
  // This includes Mon-Thu all day, and Friday before 08:00
  if ((day >= 1 && day <= 4) || (day === 5 && hour < 8)) {
    return 'alert';
  }
  
  // Weekend and Friday after 14:00: Paused
  return 'paused';
};

type DisplayMode = 'main' | 'slideshow' | 'alert';

const Index = () => {
  const [clockPosition, setClockPosition] = useState(getClockPosition());
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>(getScheduleMode());
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const [isTransitioningIn, setIsTransitioningIn] = useState(false);
  const [isPaused, setIsPaused] = useState(getScheduleMode() === 'paused');
  const [cursorVisible, setCursorVisible] = useState(true);
  const [pageZoom, setPageZoom] = useState(getPageZoom());
  const cursorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  // Manual navigation to next view
  const goToNextView = useCallback(() => {
    if (displayMode === 'main') {
      // From main, go to slideshow or alert based on schedule
      if (scheduleMode === 'slideshow') {
        setDisplayMode('slideshow');
      } else if (scheduleMode === 'alert') {
        setDisplayMode('alert');
      }
    } else if (displayMode === 'alert') {
      // From alert, go back to main
      setIsTransitioningIn(true);
      setDisplayMode('main');
      setTimeout(() => setIsTransitioningIn(false), 1500);
    } else if (displayMode === 'slideshow') {
      // From slideshow, go back to main (skip rest of slideshow)
      setIsTransitioningIn(true);
      setDisplayMode('main');
      setTimeout(() => setIsTransitioningIn(false), 1500);
    }
  }, [displayMode, scheduleMode]);

  // Hide cursor after 3 seconds of inactivity
  useEffect(() => {
    const hideCursor = () => {
      setCursorVisible(false);
    };

    const showCursor = () => {
      setCursorVisible(true);
      if (cursorTimeoutRef.current) {
        clearTimeout(cursorTimeoutRef.current);
      }
      cursorTimeoutRef.current = setTimeout(hideCursor, 3000);
    };

    // Initial timeout
    cursorTimeoutRef.current = setTimeout(hideCursor, 3000);

    // Listen for mouse movement
    window.addEventListener('mousemove', showCursor);

    return () => {
      window.removeEventListener('mousemove', showCursor);
      if (cursorTimeoutRef.current) {
        clearTimeout(cursorTimeoutRef.current);
      }
    };
  }, []);

  // Slideshow cycle: Main (30s) -> Slideshow/Alert -> Main (30s) -> ...
  const MAIN_DISPLAY_DURATION = 30000; // 30 seconds for main page
  const ALERT_DISPLAY_DURATION = 30000; // 30 seconds for alert image
  const IMAGE_DURATION = 15000; // 15 seconds per image in regular slideshow

  // Handle slideshow completion (after all 5 images shown)
  const handleSlideshowComplete = useCallback(() => {
    setIsTransitioningIn(true);
    setDisplayMode('main');
    // Remove transition class after animation completes
    setTimeout(() => setIsTransitioningIn(false), 1500);
  }, []);

  // Timer to switch between display modes based on schedule
  useEffect(() => {
    if (isPaused) return;

    if (displayMode === 'main') {
      const timer = setTimeout(() => {
        if (scheduleMode === 'slideshow') {
          setDisplayMode('slideshow');
        } else if (scheduleMode === 'alert') {
          setDisplayMode('alert');
        }
      }, MAIN_DISPLAY_DURATION);
      return () => clearTimeout(timer);
    }

    if (displayMode === 'alert') {
      const timer = setTimeout(() => {
        setIsTransitioningIn(true);
        setDisplayMode('main');
        setTimeout(() => setIsTransitioningIn(false), 1500);
      }, ALERT_DISPLAY_DURATION);
      return () => clearTimeout(timer);
    }
  }, [displayMode, isPaused, scheduleMode]);

  // Auto-refresh page every 10 minutes for kiosk display
  useEffect(() => {
    const interval = setInterval(() => {
      window.location.reload();
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Check schedule and update mode accordingly
  useEffect(() => {
    const checkSchedule = () => {
      const newMode = getScheduleMode();
      setScheduleMode(newMode);
      // Only auto-pause when schedule becomes 'paused', never auto-unpause
      if (newMode === 'paused') {
        setIsPaused(true);
      }
    };

    // Check every minute
    const interval = setInterval(checkSchedule, 60000);
    return () => clearInterval(interval);
  }, []);

  // Update clock position and check for week reset (23:59 Sunday)
  useEffect(() => {
    const checkClockPosition = () => {
      const newPosition = getClockPosition();
      if (newPosition !== clockPosition) {
        setClockPosition(newPosition);
      }
    };

    // Check every minute
    const interval = setInterval(checkClockPosition, 60000);
    return () => clearInterval(interval);
  }, [clockPosition]);

  // Update page zoom based on day (97% for Mon-Wed)
  useEffect(() => {
    const checkPageZoom = () => {
      const newZoom = getPageZoom();
      if (newZoom !== pageZoom) {
        setPageZoom(newZoom);
      }
    };

    // Check every minute
    const interval = setInterval(checkPageZoom, 60000);
    return () => clearInterval(interval);
  }, [pageZoom]);

  // Control buttons component
  const ControlButtons = () => (
    <div className="fixed bottom-4 left-4 z-[60] flex gap-2">
        <button
          onClick={() => setIsPaused(prev => !prev)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 opacity-0 hover:opacity-100 focus:opacity-100 active:opacity-100 ${
            isPaused 
              ? 'bg-red-600 hover:bg-red-700 text-white' 
              : 'bg-black/30 hover:bg-black/70 text-white/50 hover:text-white'
          }`}
          title={isPaused ? "Starta bildspel" : "Pausa bildspel"}
        >
          {isPaused ? <Play className="w-6 h-6" /> : <Pause className="w-6 h-6" />}
        </button>
        <button
          onClick={goToNextView}
          className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 opacity-0 hover:opacity-100 focus:opacity-100 active:opacity-100 bg-black/30 hover:bg-black/70 text-white/50 hover:text-white"
          title="Nästa vy"
        >
          <SkipForward className="w-6 h-6" />
        </button>
    </div>
  );

  // Show slideshow in fullscreen mode
  if (displayMode === 'slideshow') {
    return (
      <div 
        className="fixed inset-0" 
        style={{ cursor: cursorVisible ? 'auto' : 'none', transform: `scale(${pageZoom})`, transformOrigin: 'top left', width: `${100 / parseFloat(pageZoom)}%`, height: `${100 / parseFloat(pageZoom)}%` }}
      >
        <ControlButtons />
        <Snowflakes />
        <FullscreenSlideshow 
          onComplete={handleSlideshowComplete}
          imageDuration={IMAGE_DURATION}
        />
      </div>
    );
  }

  // Show alert image in fullscreen mode
  if (displayMode === 'alert') {
    return (
      <div 
        className="fixed inset-0 z-50 bg-black overflow-hidden"
        style={{ cursor: cursorVisible ? 'auto' : 'none', transform: `scale(${pageZoom})`, transformOrigin: 'top left', width: `${100 / parseFloat(pageZoom)}%`, height: `${100 / parseFloat(pageZoom)}%` }}
      >
      <ControlButtons />
        <div 
          className="absolute inset-0"
          style={{ willChange: 'opacity', transform: 'translateZ(0)' }}
        >
          <img
            src={alertImage}
            alt="Varning: Se upp i backen idag!"
            className="w-full h-full object-cover"
            style={{ transform: 'translateZ(0)' }}
          />
        </div>
        {/* Digital clock overlay - bottom left with black background */}
        <div className="absolute bottom-8 left-6 z-10">
          <Clock slideshow />
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative transition-opacity duration-[1500ms] ease-in-out ${isTransitioningIn ? 'animate-fade-in' : ''}`} 
      style={{ cursor: cursorVisible ? 'auto' : 'none', transform: `scale(${pageZoom})`, transformOrigin: 'top left', width: `${100 / parseFloat(pageZoom)}%`, minHeight: `${100 / parseFloat(pageZoom)}vh` }}
    >
      <ControlButtons />
      <Snowflakes />
      <div className="w-full px-4 py-4 2xl:px-6 2xl:py-6">
        {/* School Image Header */}
        <div className="relative mb-4 2xl:mb-6 rounded-2xl overflow-hidden shadow-lg">
          <img
            src={schoolImage}
            alt="Ålstensskolan - skolbyggnad med klocka"
            className="w-full h-56 md:h-72 2xl:h-80 object-cover object-[center_60%]"
          />

          {/* Digital clock overlay - positioned over the building clock */}
          {/* Thu: 54.1%, Fri: 53.9%, other days: 52.5% - resets at 23:59 Sunday */}
          <div 
            className="absolute top-[22%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: clockPosition }}
          >
            <Clock overlay />
          </div>

          {/* Map overlay on the right */}
          <img
            src={schoolMap}
            alt="Karta över Ålstensskolan"
            className="absolute top-2 right-2 md:top-3 md:right-3 2xl:top-4 2xl:right-4 w-auto max-w-[55%] max-h-[calc(100%-1rem)] md:max-h-[calc(100%-1.5rem)] 2xl:max-h-[calc(100%-2rem)] object-contain rounded-lg shadow-xl"
          />

          <div className="absolute bottom-0 left-0 right-0 pt-4 md:pt-6 2xl:pt-8 pb-2 md:pb-3 2xl:pb-4 px-4 md:px-6 2xl:px-8 bg-gradient-to-t from-black/60 to-transparent">
            <WeekendGreeting />
            <div className="relative inline-block">
              <h1 className="text-4xl md:text-5xl 2xl:text-6xl font-extrabold text-white" style={{ fontFamily: "'Nunito', sans-serif" }}>
                Välkommen till Ålstensskolan
              </h1>
              <ShieldLogo
                src={stockholmVapen}
                alt="Stockholms stads vapen"
                className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-[72%] h-14 md:h-16 2xl:h-20 w-auto z-10"
                invert
              />
            </div>
          </div>
        </div>

        {/* Info Cards Grid */}
        <InfoCardsGrid />
        {/* Meal Schedule */}
        <MealSchedule />
      </div>
    </div>
  );
};

export default Index;
