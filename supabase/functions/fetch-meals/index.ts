import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SCHOOL_SLUG = 'alstens-skolan';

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

    // Try to fetch meals using RSS feed first (more reliable)
    const rssUrl = `https://skolmaten.se/${SCHOOL_SLUG}/rss/weeks/`;
    console.log('Trying RSS feed:', rssUrl);

    const rssResponse = await fetch(rssUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      }
    });

    if (!rssResponse.ok) {
      console.log('RSS feed failed, trying API v4');
      
      // Fallback to API v4
      const apiUrl = `https://skolmaten.se/api/4/menu/${SCHOOL_SLUG}?year=${year}&week=${weekNumber}`;
      console.log('Trying API:', apiUrl);
      
      const apiResponse = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Referer': 'https://skolmaten.se/',
        }
      });

      if (!apiResponse.ok) {
        throw new Error(`API failed with status ${apiResponse.status}`);
      }

      const apiData = await apiResponse.json();
      console.log('API response:', JSON.stringify(apiData, null, 2));

      if (apiData.errors) {
        throw new Error(`API errors: ${JSON.stringify(apiData.errors)}`);
      }

      // Parse meals from API
      const meals = parseApiData(apiData);
      await storeMeals(supabase, meals);

      return new Response(
        JSON.stringify({ 
          success: true,
          meals,
          source: 'api',
          message: `Fetched and stored ${meals.length} meals from API`
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse RSS feed
    const rssText = await rssResponse.text();
    console.log('RSS feed received, parsing...');
    
    const meals = parseRssFeed(rssText);
    console.log('Parsed meals:', JSON.stringify(meals, null, 2));

    await storeMeals(supabase, meals);

    return new Response(
      JSON.stringify({ 
        success: true,
        meals,
        source: 'rss',
        message: `Fetched and stored ${meals.length} meals from RSS feed`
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

function parseRssFeed(rssText: string): Array<{ date: string; meal_name: string; description: string | null }> {
  const meals: Array<{ date: string; meal_name: string; description: string | null }> = [];
  
  try {
    // Use regex to parse RSS items instead of XML parser
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    const titleRegex = /<title><!\[CDATA\[(.*?)\]\]><\/title>/;
    const descriptionRegex = /<description><!\[CDATA\[(.*?)\]\]><\/description>/;
    
    let itemMatch;
    while ((itemMatch = itemRegex.exec(rssText)) !== null) {
      const itemContent = itemMatch[1];
      
      const titleMatch = titleRegex.exec(itemContent);
      const descMatch = descriptionRegex.exec(itemContent);
      
      if (titleMatch && descMatch) {
        const title = titleMatch[1];
        const description = descMatch[1];
        
        // Extract date from title (e.g., "Måndag 2025-11-17")
        const dateMatch = title.match(/(\d{4}-\d{2}-\d{2})/);
        if (dateMatch && description.trim()) {
          meals.push({
            date: dateMatch[1],
            meal_name: description.trim(),
            description: null
          });
        }
      }
    }
    
    console.log(`Parsed ${meals.length} meals from RSS feed`);
  } catch (error) {
    console.error('Error parsing RSS feed:', error);
  }

  return meals;
}

function parseApiData(apiData: any): Array<{ date: string; meal_name: string; description: string | null }> {
  const meals: Array<{ date: string; meal_name: string; description: string | null }> = [];
  
  if (apiData.weeks && apiData.weeks.length > 0) {
    const week = apiData.weeks[0];
    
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

  return meals;
}

async function storeMeals(
  supabase: any,
  meals: Array<{ date: string; meal_name: string; description: string | null }>
): Promise<void> {
  if (meals.length === 0) {
    console.log('No meals to store');
    return;
  }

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

// Helper function to get ISO week number
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}
