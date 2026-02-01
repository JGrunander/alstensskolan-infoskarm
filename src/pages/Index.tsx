import { useEffect } from "react";
import { Link } from "react-router-dom";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import Snowflakes from "@/components/Snowflakes";
import WeekendGreeting from "@/components/WeekendGreeting";
import Clock from "@/components/Clock";
import ShieldLogo from "@/components/ShieldLogo";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";
import stockholmVapen from "@/assets/stockholm-vapen-black.png";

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
          {/* Thu (day 4): 54.1%, Fri (day 5): 54.0% (1mm left of Thu), other days: 52.5% */}
          <div 
            className="absolute top-[22%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: new Date().getDay() === 4 ? '54.1%' : new Date().getDay() === 5 ? '53.9%' : '52.5%' }}
          >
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
            <div className="relative inline-block">
              <h1 className="text-3xl md:text-4xl 2xl:text-5xl font-extrabold text-white" style={{ fontFamily: "'Nunito', sans-serif" }}>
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
        
        {/* Temporary link to icon gallery - remove when done */}
        <Link 
          to="/ikoner" 
          className="fixed bottom-4 right-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg hover:opacity-90 transition-opacity z-50"
        >
          🎨 Visa ikongalleri
        </Link>
      </div>
    </div>
  );
};

export default Index;
