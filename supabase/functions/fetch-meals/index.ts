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
      `https://skolmaten.se/api/4/menu/eiraskolan?year=${year}&week=${weekNumber}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Referer': 'https://skolmaten.se/'
        }
      }
    );

    const data = await response.json();
    console.log('Skolmaten API response:', JSON.stringify(data, null, 2));
    
    // Parse meals from skolmaten.se API response
    const meals: Array<{ id: string; date: string; meal_name: string; description: string | null }> = [];
    
    if (data.weeks && data.weeks.length > 0) {
      const week = data.weeks[0];
      console.log('Week data:', JSON.stringify(week, null, 2));
      
      if (week.days) {
        week.days.forEach((day: any) => {
          if (day.items && day.items.length > 0) {
            const mealNames = day.items.map((item: any) => item.value).filter(Boolean);
            
            if (mealNames.length > 0) {
              meals.push({
                id: day.date,
                date: day.date,
                meal_name: mealNames.join(' / '),
                description: null
              });
            }
          }
        });
      }
    }
    
    console.log('Parsed meals:', JSON.stringify(meals, null, 2));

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
