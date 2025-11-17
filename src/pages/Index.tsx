import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import schoolImage from "@/assets/alstens-school.png";
import schoolMap from "@/assets/school-map-new.png";

const Index = () => {

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* School Image Header */}
        <div className="relative mb-8 rounded-xl overflow-hidden shadow-lg">
          <img 
            src={schoolImage} 
            alt="Ålstensskolan - skolbyggnad med klocka" 
            className="w-full h-64 md:h-96 object-cover"
          />
          
          {/* Map overlay on the right */}
          <img 
            src={schoolMap} 
            alt="Karta över Ålstensskolan" 
            className="absolute top-[35%] md:top-[42%] right-2 md:right-4 w-[45%] md:w-1/3 h-auto rounded-xl shadow-2xl opacity-70 blur-[0.3px]"
          />
          
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 bg-gradient-to-t from-black/60 to-transparent">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              Välkommen till Ålstensskolan
            </h1>
          </div>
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
