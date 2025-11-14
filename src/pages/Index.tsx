import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import schoolImage from "@/assets/alstens-school.png";
import overlayImage from "@/assets/overlay-image.jpg";

const Index = () => {

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Välkommen till Ålstensskolan
          </h1>
          
          {/* White Image */}
          <div className="mb-6 rounded-xl overflow-hidden shadow-lg">
            <img 
              src={overlayImage} 
              alt="Skolinformation" 
              className="w-full h-auto"
            />
          </div>
          
          {/* School Image */}
          <div className="rounded-xl overflow-hidden shadow-lg">
            <img 
              src={schoolImage} 
              alt="Ålstensskolan - skolbyggnad med klocka" 
              className="w-full h-64 md:h-96 object-cover"
            />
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
