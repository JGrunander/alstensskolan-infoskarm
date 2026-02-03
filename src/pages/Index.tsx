import { useEffect, useState, useCallback } from "react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import Snowflakes from "@/components/Snowflakes";
import WeekendGreeting from "@/components/WeekendGreeting";
import Clock from "@/components/Clock";
import ShieldLogo from "@/components/ShieldLogo";
import FullscreenSlideshow from "@/components/FullscreenSlideshow";
import MaintenanceOverlay from "@/components/MaintenanceOverlay";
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

type DisplayMode = 'main' | 'slideshow';

const Index = () => {
  const [clockPosition, setClockPosition] = useState(getClockPosition());
  const [displayMode, setDisplayMode] = useState<DisplayMode>('main');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Keyboard shortcut: Press 'M' to toggle maintenance mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'm' || e.key === 'M') {
        setMaintenanceMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Slideshow cycle: Main (30s) -> Slideshow (5 images x 15s) -> Main (30s) -> ...
  const MAIN_DISPLAY_DURATION = 30000; // 30 seconds for main page
  const IMAGE_DURATION = 15000; // 15 seconds per image

  // Handle slideshow completion (after all 5 images shown)
  const handleSlideshowComplete = useCallback(() => {
    setDisplayMode('main');
  }, []);

  // Timer to switch from main to slideshow
  useEffect(() => {
    if (displayMode === 'main') {
      const timer = setTimeout(() => {
        setDisplayMode('slideshow');
      }, MAIN_DISPLAY_DURATION);
      return () => clearTimeout(timer);
    }
  }, [displayMode]);

  // Auto-refresh page every 10 minutes for kiosk display
  useEffect(() => {
    const interval = setInterval(() => {
      window.location.reload();
    }, 10 * 60 * 1000);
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

  // Show slideshow in fullscreen mode
  if (displayMode === 'slideshow') {
    return (
      <>
        {maintenanceMode && (
          <MaintenanceOverlay onExit={() => setMaintenanceMode(false)} />
        )}
        <Snowflakes />
        <FullscreenSlideshow 
          onComplete={handleSlideshowComplete}
          imageDuration={IMAGE_DURATION}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative">
      {maintenanceMode && (
        <MaintenanceOverlay onExit={() => setMaintenanceMode(false)} />
      )}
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
            className="absolute top-2 right-2 md:top-3 md:right-3 2xl:top-4 2xl:right-4 w-auto max-w-[40%] max-h-[calc(100%-1rem)] md:max-h-[calc(100%-1.5rem)] 2xl:max-h-[calc(100%-2rem)] object-contain rounded-lg shadow-xl"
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
                className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-[72%] h-10 md:h-12 2xl:h-14 w-auto z-10"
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
