import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Nameday = () => {
  const [nameday, setNameday] = useState<string>("Laddar...");
  const [specialDay, setSpecialDay] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    const fetchNameday = async () => {
      try {
        const today = new Date();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        
        // Using sholiday.faboul.se API for Swedish namedays
        const response = await fetch(`https://sholiday.faboul.se/dagar/v2.1/${today.getFullYear()}/${month}/${day}`);
        
        if (!response.ok) {
          throw new Error("Kunde inte hämta namnsdag");
        }
        
        const data = await response.json();
        
        if (data.dagar && data.dagar.length > 0) {
          const dayData = data.dagar[0];
          
          if (dayData.namnsdag) {
            const names = dayData.namnsdag.join(", ");
            setNameday(names);
          } else {
            setNameday("Ingen namnsdag idag");
          }
          
          // Set special day/flag day if exists
          if (dayData.flaggdag) {
            setSpecialDay(dayData.flaggdag);
          } else {
            setSpecialDay("");
          }
        } else {
          setNameday("Ingen namnsdag idag");
        }
      } catch (error) {
        console.error("Error fetching nameday:", error);
        setNameday("Kunde inte hämta");
        toast({
          title: "Fel vid hämtning",
          description: "Kunde inte hämta dagens namnsdag",
          variant: "destructive",
        });
      }
    };

    fetchNameday();
  }, [toast]);

  return (
    <Card className="p-6 2xl:p-10 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
      <div className="flex items-center gap-3 2xl:gap-5">
        <Heart className="w-12 h-12 2xl:w-20 2xl:h-20 text-red-500 fill-red-500" />
        <div className="flex-1">
          <p className="text-lg 2xl:text-2xl text-muted-foreground font-medium">Namnsdag</p>
          <p className="text-3xl 2xl:text-5xl font-bold text-foreground">
            {nameday}
          </p>
          {specialDay && (
            <div className="mt-2 2xl:mt-4 p-2 2xl:p-3 bg-primary rounded">
              <p className="text-lg 2xl:text-2xl font-bold text-white italic">
                ✨ {specialDay}
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default Nameday;
