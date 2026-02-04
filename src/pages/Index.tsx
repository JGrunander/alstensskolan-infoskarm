import { useEffect, useState, useCallback, useRef } from "react";
import { Pause, Play } from "lucide-react";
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

// Check if slideshow should be active based on schedule
// Currently: Only Friday 08:00-14:00
const isSlideshowScheduleActive = (): boolean => {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  
  // Friday = 5, between 08:00 and 14:00
  if (day === 5 && hour >= 8 && hour < 14) {
    return true;
  }
  
  return false;
};

type DisplayMode = 'main' | 'slideshow';

const Index = () => {
  const [clockPosition, setClockPosition] = useState(getClockPosition());
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const [isTransitioningIn, setIsTransitioningIn] = useState(false);
  // Slideshow is paused by default, only active during scheduled times
  const [isPaused, setIsPaused] = useState(!isSlideshowScheduleActive());
  const [cursorVisible, setCursorVisible] = useState(true);
  const cursorTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

  // Slideshow cycle: Main (30s) -> Slideshow (5 images x 15s) -> Main (30s) -> ...
  const MAIN_DISPLAY_DURATION = 30000; // 30 seconds for main page
  const IMAGE_DURATION = 15000; // 15 seconds per image

  // Handle slideshow completion (after all 5 images shown)
  const handleSlideshowComplete = useCallback(() => {
    setIsTransitioningIn(true);
    setDisplayMode('main');
    // Remove transition class after animation completes
    setTimeout(() => setIsTransitioningIn(false), 1500);
  }, []);

  // Timer to switch from main to slideshow (only when not paused)
  useEffect(() => {
    if (displayMode === 'main' && !isPaused) {
      const timer = setTimeout(() => {
        setDisplayMode('slideshow');
      }, MAIN_DISPLAY_DURATION);
      return () => clearTimeout(timer);
    }
  }, [displayMode, isPaused]);

  // When paused, force display to main
  useEffect(() => {
    if (isPaused) {
      setDisplayMode('main');
    }
  }, [isPaused]);

  // Auto-refresh page every 10 minutes for kiosk display
  useEffect(() => {
    const interval = setInterval(() => {
      window.location.reload();
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Check schedule and update isPaused accordingly
  useEffect(() => {
    const checkSchedule = () => {
      const shouldBeActive = isSlideshowScheduleActive();
      setIsPaused(prev => {
        // Only auto-update if we're following the schedule (not manually overridden)
        // This allows manual pause/play to work during scheduled time
        return !shouldBeActive;
      });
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

  // Hidden pause button component
  const PauseButton = () => (
    <div className="fixed bottom-4 left-4 z-50 group">
      <button
        onClick={() => setIsPaused(prev => !prev)}
        className="w-12 h-12 rounded-full bg-black/20 hover:bg-black/60 text-white/30 hover:text-white flex items-center justify-center transition-all duration-300 opacity-0 group-hover:opacity-100"
        title={isPaused ? "Starta bildspel" : "Pausa bildspel"}
      >
        {isPaused ? <Play className="w-6 h-6" /> : <Pause className="w-6 h-6" />}
      </button>
    </div>
  );

  // Show slideshow in fullscreen mode
  if (displayMode === 'slideshow') {
    return (
      <div style={{ cursor: cursorVisible ? 'auto' : 'none' }}>
        <PauseButton />
        <Snowflakes />
        <FullscreenSlideshow 
          onComplete={handleSlideshowComplete}
          imageDuration={IMAGE_DURATION}
        />
      </div>
    );
  }

  return (
    <div 
      className={`min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative transition-opacity duration-[1500ms] ease-in-out ${isTransitioningIn ? 'animate-fade-in' : ''}`} 
      style={{ cursor: cursorVisible ? 'auto' : 'none' }}
    >
      <PauseButton />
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
