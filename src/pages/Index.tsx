import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import schoolImage from "@/assets/alstens-school.png";
import overlayImage from "@/assets/school-overlay.png";
import schoolMap from "@/assets/school-map.png";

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
          
          {/* Overlay images on the right */}
          <div className="absolute top-4 right-4 flex flex-col gap-4 w-32 md:w-48">
            <img 
              src={overlayImage} 
              alt="Ålstensskolan vy" 
              className="w-full h-auto rounded-lg shadow-xl border-2 border-white"
            />
            <img 
              src={schoolMap} 
              alt="Karta över Ålstensskolan" 
              className="w-full h-auto rounded-lg shadow-xl border-2 border-white"
            />
          </div>
          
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
