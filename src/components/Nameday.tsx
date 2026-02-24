import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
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
          
          if (dayData.namnsdag && dayData.namnsdag.length > 0) {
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
    <Card className="p-2 2xl:p-2.5 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20 h-full flex items-start justify-center overflow-visible">
      <div className="flex flex-col items-center text-center gap-2 2xl:gap-3" style={{ marginTop: '1mm' }}>
        <span className="text-5xl 2xl:text-7xl leading-none select-none" role="img" aria-label="hjärta">❤️</span>
        <p className="text-3xl 2xl:text-5xl text-muted-foreground font-bold">Namnsdag</p>
        <p className="text-4xl 2xl:text-6xl font-bold text-foreground">
          {nameday}
        </p>
      </div>
    </Card>
  );
};

export default Nameday;
