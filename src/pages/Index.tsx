import { useEffect, useState } from "react";
import InfoCardsGrid from "@/components/InfoCardsGrid";
import MealSchedule from "@/components/MealSchedule";
import Snowflakes from "@/components/Snowflakes";
import schoolImage from "@/assets/alstens-school-entrance.png";
import schoolMap from "@/assets/school-map-expedition.png";

const weekendVariants = [
  { gradient: "from-yellow-300 via-orange-300 to-pink-300", emoji: "✨" },
  { gradient: "from-emerald-300 via-teal-300 to-cyan-300", emoji: "🌟" },
  { gradient: "from-pink-300 via-purple-300 to-indigo-300", emoji: "🎉" },
  { gradient: "from-amber-300 via-yellow-300 to-lime-300", emoji: "☀️" },
  { gradient: "from-rose-300 via-pink-300 to-fuchsia-300", emoji: "💫" },
];

const Index = () => {
  const [showWeekendMessage, setShowWeekendMessage] = useState(false);
  const [variant, setVariant] = useState(0);

  // Check if it's Friday after 14:00 until Sunday 23:00
  useEffect(() => {
    const checkWeekendTime = () => {
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
      const hour = now.getHours();
      
      let showMessage = false;
      
      if (dayOfWeek === 5 && hour >= 14) {
        // Friday after 14:00
        showMessage = true;
      } else if (dayOfWeek === 6) {
        // Saturday all day
        showMessage = true;
      } else if (dayOfWeek === 0 && hour < 23) {
        // Sunday until 23:00
        showMessage = true;
      }
      
      setShowWeekendMessage(showMessage);
      
      // Change variant randomly when message should show
      if (showMessage) {
        setVariant(Math.floor(Math.random() * weekendVariants.length));
      }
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

          <div className="absolute bottom-0 left-0 right-0 pt-4 md:pt-6 2xl:pt-8 pb-10 md:pb-12 2xl:pb-14 px-4 md:px-6 2xl:px-8 bg-gradient-to-t from-black/60 to-transparent">
            {showWeekendMessage && (
              <p className={`text-4xl md:text-5xl 2xl:text-6xl font-extrabold leading-[1.12] py-1 text-transparent bg-clip-text bg-gradient-to-r ${weekendVariants[variant].gradient} mb-1 animate-pulse drop-shadow-lg`}>
                {weekendVariants[variant].emoji} Trevlig helg! {weekendVariants[variant].emoji}
              </p>
            )}
            <h1 className="text-3xl md:text-4xl 2xl:text-5xl font-bold text-white mt-2 md:mt-3">Välkommen till Ålstensskolan</h1>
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
