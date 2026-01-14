import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CLIENT_TOKEN = "web-eaa12e50-c84c-4b4a-9cfe-4e3fcbcd9165";
const EIRASKOLAN_UUID = "eiraskolan";

interface MealAttribute {
  id: string;
  name: string;
  sv: string;
  imageUrl?: string;
}

interface Meal {
  id: string;
  name: string;
  order: number;
  MealAttributes: MealAttribute[];
}

interface Day {
  id: string;
  date: string;
  cancelled: string | null;
  Meals: Meal[];
}

interface WeekState {
  id: string;
  week: number;
  year: number;
  Days: Day[];
}

interface ApiResponse {
  id: string;
  name: string;
  numberOfItems: number;
  WeekState: WeekState;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    let week: string | null = null;
    let year: string | null = null;

    // Support both query params (GET) and body (POST)
    const url = new URL(req.url);
    week = url.searchParams.get("week");
    year = url.searchParams.get("year");

    // If not in query params, try to read from body
    if ((!week || !year) && req.method === "POST") {
      const body = await req.json();
      week = body.week?.toString() || null;
      year = body.year?.toString() || null;
    }

    if (!week || !year) {
      return new Response(JSON.stringify({ error: "Week and year parameters are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Fetching meals for week ${week}, year ${year}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase credentials");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch from API with client-token
    const apiUrl = `https://skolmaten.se/api/4/menu/school/${EIRASKOLAN_UUID}?year=${year}&week=${week}`;
    console.log("Fetching from API:", apiUrl);

    const apiResponse = await fetch(apiUrl, {
      headers: { "client-token": CLIENT_TOKEN },
    });

    if (apiResponse.status === 401 || apiResponse.status === 403) {
      console.error("Token expired! Update CLIENT_TOKEN");
      throw new Error("Authentication failed - token may be expired");
    }

    if (!apiResponse.ok) {
      throw new Error(`API request failed with status: ${apiResponse.status}`);
    }

    const apiData: ApiResponse = await apiResponse.json();
    console.log("API response received:", JSON.stringify(apiData, null, 2));

    const meals = parseApiData(apiData);
    console.log(`Successfully parsed ${meals.length} meals from API`);

    if (meals.length > 0) {
      await storeMeals(supabase, meals);
      console.log("Meals stored successfully");
    }

    return new Response(
      JSON.stringify({
        success: true,
        meals,
        message: `Fetched ${meals.length} meals from API`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Error in fetch-meals function:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function parseApiData(apiData: ApiResponse): Array<{ date: string; meal_name: string; vegetarian_name: string | null; description: string | null }> {
  const meals: Array<{ date: string; meal_name: string; vegetarian_name: string | null; description: string | null }> = [];

  if (!apiData.WeekState || !apiData.WeekState.Days) {
    console.log("No WeekState or Days found in API response");
    return meals;
  }

  for (const day of apiData.WeekState.Days) {
    if (!day.Meals || day.Meals.length === 0) {
      continue;
    }

    // Extract date (YYYY-MM-DD format)
    const date = day.date.split("T")[0];

    // Sort meals by order
    const sortedMeals = day.Meals.sort((a, b) => a.order - b.order);
    
    // First meal is typically the regular meal, second is vegetarian
    const regularMeal = sortedMeals[0]?.name?.trim() || null;
    const vegetarianMeal = sortedMeals[1]?.name?.trim() || null;

    // Create description from meal attributes
    const allAttributes = day.Meals.flatMap((meal) => meal.MealAttributes || [])
      .map((attr) => attr.sv)
      .filter((value, index, self) => self.indexOf(value) === index) // Remove duplicates
      .join(", ");

    if (regularMeal) {
      meals.push({
        date,
        meal_name: regularMeal,
        vegetarian_name: vegetarianMeal,
        description: allAttributes || null,
      });
    }
  }

  console.log("Parsed meals:", JSON.stringify(meals, null, 2));
  return meals;
}

async function storeMeals(
  supabase: any,
  meals: Array<{ date: string; meal_name: string; vegetarian_name: string | null; description: string | null }>,
) {
  if (meals.length === 0) {
    console.log("No meals to store");
    return;
  }

  const dates = meals.map((m) => m.date);
  const minDate = dates.reduce((a, b) => (a < b ? a : b));
  const maxDate = dates.reduce((a, b) => (a > b ? a : b));

  const { error: deleteError } = await supabase.from("meals").delete().gte("date", minDate).lte("date", maxDate);

  if (deleteError) {
    console.error("Error deleting old meals:", deleteError);
    throw deleteError;
  }

  const { error: insertError } = await supabase.from("meals").insert(meals);

  if (insertError) {
    console.error("Error inserting meals:", insertError);
    throw insertError;
  }

  console.log(`Successfully stored ${meals.length} meals`);
}
