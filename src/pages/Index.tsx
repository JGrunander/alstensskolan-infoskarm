import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import schoolImage from "@/assets/alstens-school-new.png";
import schoolMap from "@/assets/school-map-new.png";

const Index = () => {

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* School Header Image */}
        <div className="relative mb-8 rounded-xl overflow-hidden shadow-lg">
          <img 
            src={schoolImage} 
            alt="Ålstensskolan - skolbyggnad med klocka" 
            className="w-full h-64 md:h-96 object-cover"
          />
          
          {/* Map overlay - centered vertically on the right */}
          <img 
            src={schoolMap} 
            alt="Karta över Ålstensskolan" 
            className="absolute top-1/2 right-4 -translate-y-1/2 w-1/3 h-auto rounded-xl shadow-2xl opacity-75 blur-[0.4px]"
          />
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
