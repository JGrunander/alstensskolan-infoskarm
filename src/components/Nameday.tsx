import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const Nameday = ({ large = false }: { large?: boolean }) => {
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
    <Card className="px-3 pt-0 pb-3 2xl:px-4 2xl:pt-0 2xl:pb-4 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20 h-full flex items-start justify-center overflow-visible">
      <div className="flex flex-col items-center text-center gap-2 2xl:gap-3" style={{ marginTop: '1mm' }}>
        <svg
          viewBox="0 0 24 24"
          className="w-16 h-16 2xl:w-22 2xl:h-22"
          aria-label="hjärta"
          role="img"
          style={{ filter: 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.7)) drop-shadow(0 0 20px rgba(239, 68, 68, 0.5)) drop-shadow(0 0 40px rgba(220, 38, 38, 0.3))' }}
        >
          <defs>
            <linearGradient id="heart-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(350, 80%, 55%)" />
              <stop offset="100%" stopColor="hsl(330, 70%, 45%)" />
            </linearGradient>
          </defs>
          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill="url(#heart-grad)"
          />
        </svg>
        <p className={`${large ? 'text-[2.25rem] 2xl:text-[3.25rem]' : 'text-[2rem] 2xl:text-[3rem]'} text-muted-foreground font-bold`}>Namnsdag</p>
        <p className={`${large ? 'text-[2.8rem] 2xl:text-[3.85rem]' : 'text-[2.5rem] 2xl:text-[3.5rem]'} max-w-full font-bold leading-tight text-foreground`}>
          {nameday}
        </p>
      </div>
    </Card>
  );
};

export default Nameday;
