import { useEffect, useState } from "react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import Snowflakes from "@/components/Snowflakes";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";

const Index = () => {
  const [showWeekendMessage, setShowWeekendMessage] = useState(false);

  // Check if it's Friday after 14:00
  useEffect(() => {
    const checkWeekendTime = () => {
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 = Sunday, 5 = Friday
      const hour = now.getHours();
      
      // Show message on Friday after 14:00
      setShowWeekendMessage(dayOfWeek === 5 && hour >= 14);
    };

    checkWeekendTime();
    // Check every minute
    const interval = setInterval(checkWeekendTime, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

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

          {/* Map overlay on the right */}
          <img
            src={schoolMap}
            alt="Karta över Ålstensskolan"
            className="absolute top-2 right-2 md:top-3 md:right-3 2xl:top-4 2xl:right-4 w-auto max-w-[24%] max-h-[calc(100%-1rem)] md:max-h-[calc(100%-1.5rem)] 2xl:max-h-[calc(100%-2rem)] object-contain rounded-lg shadow-xl"
          />

          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 2xl:p-8 bg-gradient-to-t from-black/60 to-transparent">
            {showWeekendMessage && (
              <p className="text-4xl md:text-5xl 2xl:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 mb-2 md:mb-3 animate-pulse drop-shadow-lg">
                ✨ Trevlig helg! ✨
              </p>
            )}
            <h1 className="text-3xl md:text-4xl 2xl:text-5xl font-bold text-white">Välkommen till Ålstensskolan</h1>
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
