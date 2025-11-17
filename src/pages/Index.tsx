import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import headerImage from "@/assets/alstens-header-combined.png";

const Index = () => {

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* School Header Image */}
        <div className="relative mb-8 rounded-xl overflow-hidden shadow-lg">
          <img 
            src={headerImage} 
            alt="Välkommen till Ålstensskolan - skolbyggnad med klocka och karta" 
            className="w-full h-64 md:h-96 object-cover"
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
