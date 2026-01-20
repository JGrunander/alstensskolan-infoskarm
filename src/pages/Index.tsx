import { useEffect } from "react";
import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import UpcomingSpecialDays from "@/components/UpcomingSpecialDays";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import Snowflakes from "@/components/Snowflakes";
import WeatherCard from "@/components/WeatherCard";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";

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
            className="w-full h-56 md:h-72 2xl:h-80 object-cover"
          />

          {/* Map overlay on the right */}
          <img
            src={schoolMap}
            alt="Karta över Ålstensskolan"
            className="absolute top-2 right-2 md:top-3 md:right-3 2xl:top-4 2xl:right-4 w-[18%] max-w-[180px] max-h-[85%] object-contain rounded-lg shadow-xl"
          />

          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 2xl:p-8 bg-gradient-to-t from-black/60 to-transparent">
            <h1 className="text-3xl md:text-4xl 2xl:text-5xl font-bold text-white">Välkommen till Ålstensskolan</h1>
          </div>
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 2xl:gap-5 mb-4 2xl:mb-6">
          <Clock />
          <WeatherCard />
          <DateDisplay />
          <Nameday />
        </div>

        {/* Upcoming Special Days - Only shows when there are upcoming events */}
        <UpcomingSpecialDays />

        {/* Meal Schedule */}
        <MealSchedule />
      </div>
    </div>
  );
};

export default Index;
