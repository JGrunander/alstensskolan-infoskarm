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

// Get clock position based on day and whether it's a new school week
const getClockPosition = (): string => {
  const now = new Date();
  const day = now.getDay();
  
  if (day >= 1 && day <= 3) return '52.5%';
  if (day === 0 || day === 6) return '52.5%';
  if (day === 4) return '53.9%';
  if (day === 5) return '53.9%';
  
  return '52.5%';
};

// Get page zoom based on day (90% for Mon-Wed)
const getPageZoom = (): string => {
  const now = new Date();
  const day = now.getDay();
  if (day >= 1 && day <= 3) return '0.90';
  return '1';
};

type ScheduleMode = 'slideshow' | 'paused';

const getScheduleMode = (): ScheduleMode => {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  
  if (day === 5 && hour >= 8 && hour < 14) {
    return 'slideshow';
  }
  
  return 'paused';
};

type DisplayMode = 'main' | 'slideshow';

const Index = () => {
  const [clockPosition, setClockPosition] = useState(getClockPosition());
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>(getScheduleMode());
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const [isTransitioningIn, setIsTransitioningIn] = useState(false);
  const [isPaused, setIsPaused] = useState(getScheduleMode() === 'paused');
  const [cursorVisible, setCursorVisible] = useState(true);
  const [pageZoom, setPageZoom] = useState(getPageZoom());
  const cursorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const goToNextView = useCallback(() => {
    if (displayMode === 'main') {
      if (scheduleMode === 'slideshow') {
        setDisplayMode('slideshow');
      }
    } else if (displayMode === 'slideshow') {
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
  const IMAGE_DURATION = 15000;

  const handleSlideshowComplete = useCallback(() => {
    setIsTransitioningIn(true);
    setDisplayMode('main');
    setTimeout(() => setIsTransitioningIn(false), 1500);
  }, []);

  // Timer to switch between display modes
  useEffect(() => {
    if (isPaused) return;

    if (displayMode === 'main') {
      const timer = setTimeout(() => {
        if (scheduleMode === 'slideshow') {
          setDisplayMode('slideshow');
        }
      }, MAIN_DISPLAY_DURATION);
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
      setScheduleMode(newMode);
      if (newMode === 'paused') setIsPaused(true);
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

  if (displayMode === 'slideshow') {
    return (
      <div 
        className="fixed inset-0" 
        style={{ cursor: cursorVisible ? 'auto' : 'none', transform: `scale(${pageZoom})`, transformOrigin: 'top center', width: `${100 / parseFloat(pageZoom)}%`, height: `${100 / parseFloat(pageZoom)}%`, margin: '0 auto' }}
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

  return (
    <div 
      className={`min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative transition-opacity duration-[1500ms] ease-in-out ${isTransitioningIn ? 'animate-fade-in' : ''}`} 
      style={{ cursor: cursorVisible ? 'auto' : 'none', transform: `scale(${pageZoom})`, transformOrigin: 'top center', width: `${100 / parseFloat(pageZoom)}%`, minHeight: `${100 / parseFloat(pageZoom)}vh`, margin: '0 auto' }}
    >
      <ControlButtons />
      <Snowflakes />
      <div className="w-full px-4 py-4 2xl:px-6 2xl:py-6">
        <div className="relative mb-4 2xl:mb-6 rounded-2xl overflow-hidden shadow-lg">
          <img
            src={schoolImage}
            alt="Ålstensskolan - skolbyggnad med klocka"
            className="w-full h-56 md:h-72 2xl:h-80 object-cover object-[center_60%]"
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
            className="absolute top-2 right-2 md:top-3 md:right-3 2xl:top-4 2xl:right-4 w-auto max-w-[55%] max-h-[calc(100%-1rem)] md:max-h-[calc(100%-1.5rem)] 2xl:max-h-[calc(100%-2rem)] object-contain rounded-lg shadow-xl"
          />
          <div className="absolute left-0 right-0 pt-4 md:pt-6 2xl:pt-8 pb-0 px-4 md:px-6 2xl:px-8 bg-gradient-to-t from-black/60 to-transparent" style={{ bottom: '-5mm' }}>
            <WeekendGreeting />
            <div className="relative inline-block">
              <h1 className="text-[2.7rem] md:text-[3.4rem] 2xl:text-[4.2rem] font-extrabold text-white" style={{ fontFamily: "'Nunito', sans-serif" }}>
                Välkommen till Ålstensskolan
              </h1>
              <ShieldLogo
                src={stockholmVapen}
                alt="Stockholms stads vapen"
                className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-[72%] h-[3.75rem] md:h-[4.5rem] 2xl:h-[5.5rem] w-auto z-10"
                invert
              />
            </div>
          </div>
        </div>
        <InfoCardsGrid />
        <MealSchedule />
      </div>
    </div>
  );
};

export default Index;
