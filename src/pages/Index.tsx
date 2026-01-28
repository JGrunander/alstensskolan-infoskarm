import { useEffect } from "react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import Snowflakes from "@/components/Snowflakes";
import WeekendGreeting from "@/components/WeekendGreeting";
import Clock from "@/components/Clock";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";
import stockholmVapen from "@/assets/stockholm-vapen.svg";

const Index = () => {
  // Auto-refresh page every 10 minutes for kiosk display
  useEffect(() => {
    const interval = setInterval(() => {
      window.location.reload();
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative">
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
          <div className="absolute top-[22%] left-[52.5%] -translate-x-1/2 -translate-y-1/2">
            <Clock overlay />
          </div>

          {/* Map overlay on the right */}
          <img
            src={schoolMap}
            alt="Karta över Ålstensskolan"
            className="absolute top-2 right-2 md:top-3 md:right-3 2xl:top-4 2xl:right-4 w-auto max-w-[24%] max-h-[calc(100%-1rem)] md:max-h-[calc(100%-1.5rem)] 2xl:max-h-[calc(100%-2rem)] object-contain rounded-lg shadow-xl"
          />

          <div className="absolute bottom-0 left-0 right-0 pt-4 md:pt-6 2xl:pt-8 pb-2 md:pb-3 2xl:pb-4 px-4 md:px-6 2xl:px-8 bg-gradient-to-t from-black/60 to-transparent">
            <WeekendGreeting />
            <div className="flex items-center gap-4">
              <h1 className="text-3xl md:text-4xl 2xl:text-5xl font-extrabold text-white" style={{ fontFamily: "'Nunito', sans-serif" }}>
                Välkommen till Ålstensskolan
              </h1>
              <div className="flex items-center gap-1.5">
                <img 
                  src={stockholmVapen} 
                  alt="Stockholms stads vapen" 
                  className="h-8 md:h-10 2xl:h-12 w-auto brightness-0 invert"
                />
                <span className="text-white text-sm md:text-base font-medium leading-tight">
                  Stockholms<br/>stad
                </span>
              </div>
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
