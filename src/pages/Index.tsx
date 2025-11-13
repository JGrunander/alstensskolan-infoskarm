import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import { Settings } from "lucide-react";
import schoolImage from "@/assets/alstens-school.png";

const Index = () => {
  const navigate = useNavigate();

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
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
            <div className="flex items-end justify-between">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 drop-shadow-lg">
                  Välkommen till Ålstensskolan
                </h1>
                <p className="text-lg md:text-xl text-white/90 drop-shadow">
                  Din skolinformation på ett ställe
                </p>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate("/login")}
                title="Admin login"
                className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20"
              >
                <Settings className="w-5 h-5 text-white" />
              </Button>
            </div>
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
