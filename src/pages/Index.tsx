import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import schoolImage from "@/assets/alstens-school.png";
import schoolMap from "@/assets/school-map-new.png";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-6 py-6 2xl:px-12 2xl:py-10">
        {/* School Image Header */}
        <div className="relative mb-6 2xl:mb-10 rounded-2xl overflow-hidden shadow-lg">
          <img
            src={schoolImage}
            alt="Ålstensskolan - skolbyggnad med klocka"
            className="w-full h-72 md:h-96 2xl:h-[28rem] object-cover"
          />

          {/* Map overlay on the right */}
          <img
            src={schoolMap}
            alt="Karta över Ålstensskolan"
            className="absolute bottom-0 right-1 md:right-4 2xl:right-8 w-[22%] h-auto rounded-xl shadow-2xl opacity-70 blur-[0.3px]"
          />

          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 2xl:p-12 bg-gradient-to-t from-black/60 to-transparent">
            <h1 className="text-4xl md:text-5xl 2xl:text-7xl font-bold text-white mb-2">Välkommen till Ålstensskolan</h1>
          </div>
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 2xl:gap-8 mb-6 2xl:mb-10">
          <Clock />
          <DateDisplay />
          <Nameday />
        </div>

        {/* Meal Schedule */}
        <MealSchedule />
      </div>
    </div>
  );
};

export default Index;
