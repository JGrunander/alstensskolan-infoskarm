import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get current week and year
    const now = new Date();
    const weekNumber = getWeekNumber(now);
    const year = now.getFullYear();

    console.log(`Fetching meals for week ${weekNumber}, year ${year}`);

    // Try to fetch meals from Skolmaten.se API
    // First, we need to search for the school to get its UUID
    const searchResponse = await fetch('https://skolmaten.se/api/4/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        filter: 'Ålstens',
        limit: 10
      })
    });

    if (!searchResponse.ok) {
      console.error('Search failed:', await searchResponse.text());
      throw new Error('Failed to search for school');
    }

    const searchData = await searchResponse.json();
    console.log('Search results:', JSON.stringify(searchData, null, 2));

    // Find Ålstensskolan in the results
    const school = searchData.results?.find((s: any) => 
      s.name?.toLowerCase().includes('ålstens') || 
      s.name?.toLowerCase().includes('alstens')
    );

    if (!school || !school.id) {
      console.error('School not found in search results');
      return new Response(
        JSON.stringify({ 
          error: 'Ålstensskolan not found',
          meals: []
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Found school:', school.name, 'with ID:', school.id);

    // Fetch menu using the school's UUID
    const menuUrl = `https://skolmaten.se/api/4/menu/${school.id}?year=${year}&week=${weekNumber}`;
    console.log('Fetching menu from:', menuUrl);

    const menuResponse = await fetch(menuUrl, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      }
    });

    if (!menuResponse.ok) {
      console.error('Menu fetch failed:', await menuResponse.text());
      throw new Error('Failed to fetch menu');
    }

    const menuData = await menuResponse.json();
    console.log('Menu data:', JSON.stringify(menuData, null, 2));

    // Parse meals from the API response
    const meals: Array<{ date: string; meal_name: string; description: string | null }> = [];
    
    if (menuData.weeks && menuData.weeks.length > 0) {
      const week = menuData.weeks[0];
      
      if (week.days) {
        week.days.forEach((day: any) => {
          if (day.items && day.items.length > 0) {
            const mealNames = day.items
              .map((item: any) => item.value)
              .filter(Boolean);
            
            if (mealNames.length > 0) {
              meals.push({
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

    // Store meals in database
    if (meals.length > 0) {
      // Delete old meals for this week
      const { error: deleteError } = await supabase
        .from('meals')
        .delete()
        .gte('date', meals[0].date)
        .lte('date', meals[meals.length - 1].date);

      if (deleteError) {
        console.error('Error deleting old meals:', deleteError);
      }

      // Insert new meals
      const { error: insertError } = await supabase
        .from('meals')
        .insert(meals);

      if (insertError) {
        console.error('Error inserting meals:', insertError);
        throw insertError;
      }

      console.log(`Successfully stored ${meals.length} meals in database`);
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        meals,
        message: `Fetched and stored ${meals.length} meals`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error fetching meals:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ 
        success: false,
        error: errorMessage 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper function to get ISO week number
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}
