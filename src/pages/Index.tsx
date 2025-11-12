import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import Clock from "@/components/Clock";
import DateDisplay from "@/components/DateDisplay";
import Nameday from "@/components/Nameday";
import MealSchedule from "@/components/MealSchedule";
import { Settings } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-5xl font-bold text-foreground mb-2">Välkommen till Ålstensskolan</h1>
            <p className="text-xl text-muted-foreground">Din skolinformation på ett ställe</p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/login")}
            title="Admin login"
          >
            <Settings className="w-5 h-5" />
          </Button>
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
