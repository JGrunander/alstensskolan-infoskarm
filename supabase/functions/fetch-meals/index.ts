import { createClient } from "npm:@supabase/supabase-js@2.80.0";


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CLIENT_TOKEN = "web-eaa12e50-c84c-4b4a-9cfe-4e3fcbcd9165";
const SCHOOL_UUID = "eiraskolan";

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

Deno.serve(async (req) => {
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

    const weekNum = parseInt(week, 10);
    const yearNum = parseInt(year, 10);

    if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > 53) {
      return new Response(JSON.stringify({ error: "Week must be an integer between 1 and 53" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!Number.isInteger(yearNum) || yearNum < 2000 || yearNum > 2100) {
      return new Response(JSON.stringify({ error: "Year must be an integer between 2000 and 2100" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Fetching meals for week ${weekNum}, year ${yearNum}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase credentials");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const apiUrl = `https://skolmaten.se/api/4/menu/school/${SCHOOL_UUID}?year=${yearNum}&week=${weekNum}`;
    console.log("Fetching from external meal API");

    let apiResponse: Response | null = null;
    let lastError: unknown = null;

    // Retry a couple of times — the upstream API is occasionally flaky
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        apiResponse = await fetch(apiUrl, {
          headers: { "client-token": CLIENT_TOKEN },
        });
        if (apiResponse.status === 401 || apiResponse.status === 403) {
          console.error("Token expired! Update CLIENT_TOKEN");
          lastError = new Error("Authentication failed - token may be expired");
          break;
        }
        if (apiResponse.ok) break;
        lastError = new Error(`API request failed with status: ${apiResponse.status}`);
        apiResponse = null;
      } catch (e) {
        lastError = e;
        apiResponse = null;
      }
      if (attempt < 3) await new Promise((r) => setTimeout(r, 400 * attempt));
    }

    if (!apiResponse || !apiResponse.ok) {
      // Non-fatal: keep whatever is already stored in the database
      console.warn("Upstream meal API unavailable:", String(lastError));
      return new Response(
        JSON.stringify({ success: false, meals: [], message: "Upstream meal API unavailable" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const apiData: ApiResponse = await apiResponse.json();
    console.log("API response received");

    const meals = parseApiData(apiData);
    console.log(`Successfully parsed ${meals.length} meals from API`);

    if (meals.length > 0) {
      await storeMeals(supabase, meals);
      console.log("Meals stored successfully");
    } else {
      console.log("No published menu for this week — keeping existing data");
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
    return new Response(JSON.stringify({ error: "Unable to fetch meal schedule" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function parseApiData(apiData: ApiResponse): Array<{ date: string; meal_name: string; description: string | null }> {
  const meals: Array<{ date: string; meal_name: string; description: string | null }> = [];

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

    // Combine all meal names for the day
    const mealNames = day.Meals.sort((a, b) => a.order - b.order)
      .map((meal) => meal.name)
      .filter((name) => name && name.trim())
      .join(", ");

    // Create description from meal attributes
    const allAttributes = day.Meals.flatMap((meal) => meal.MealAttributes || [])
      .map((attr) => attr.sv)
      .filter((value, index, self) => self.indexOf(value) === index) // Remove duplicates
      .join(", ");

    if (mealNames) {
      meals.push({
        date,
        meal_name: mealNames,
        description: allAttributes || null,
      });
    }
  }

  console.log(`Parsed ${meals.length} meals`);
  return meals;
}

async function storeMeals(
  supabase: any,
  meals: Array<{ date: string; meal_name: string; description: string | null }>,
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
