import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const weekNumber = url.searchParams.get('week');
    const year = url.searchParams.get('year');

    if (!weekNumber || !year) {
      return new Response(
        JSON.stringify({ error: 'Week and year parameters required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const response = await fetch(
      `https://www.matiskolan.se/Meny/nackagymnasium?VeckaNr=${weekNumber}&IsoYear=${year}`
    );

    const html = await response.text();
    
    // Parse HTML to extract meals
    const meals: Array<{ id: string; date: string; meal_name: string; description: string | null }> = [];
    
    // Match all day sections with dates and meal items
    const dayRegex = /###\s*(Måndag|Tisdag|Onsdag|Torsdag|Fredag)\s*(\d{4}-\d{2}-\d{2})/g;
    const matches = [...html.matchAll(dayRegex)];
    
    for (const match of matches) {
      const date = match[2];
      const dayIndex = html.indexOf(match[0]);
      const nextDayIndex = html.indexOf('###', dayIndex + 1);
      const section = html.substring(dayIndex, nextDayIndex > 0 ? nextDayIndex : html.length);
      
      // Extract meal items (lines starting with -)
      const mealItems = [...section.matchAll(/^-\s*(.+)$/gm)].map(m => m[1].trim());
      
      if (mealItems.length > 0) {
        meals.push({
          id: date,
          date,
          meal_name: mealItems.join(' / '),
          description: null
        });
      }
    }

    return new Response(
      JSON.stringify({ meals }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error fetching meals:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
