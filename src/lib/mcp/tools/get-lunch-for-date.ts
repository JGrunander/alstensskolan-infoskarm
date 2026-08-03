import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default defineTool({
  name: "get_lunch_for_date",
  title: "Hämta lunch för ett datum",
  description:
    "Get the published school lunch for Ålstensskolan on a single date (YYYY-MM-DD).",
  inputSchema: {
    date: z.string().describe("Date in YYYY-MM-DD format, e.g. 2026-08-03."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ date }) => {
    if (!DATE.test(date)) {
      return {
        content: [{ type: "text", text: "Ogiltigt datum, använd YYYY-MM-DD." }],
        isError: true,
      };
    }

    const supabase = supabaseAnon();
    const { data, error } = await supabase
      .from("meals")
      .select("date, meal_name, vegetarian_name, description")
      .eq("date", date)
      .maybeSingle();

    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }
    if (!data) {
      return {
        content: [{ type: "text", text: `Ingen matsedel publicerad för ${date}.` }],
        structuredContent: { date, meal: null },
      };
    }

    const parts = [data.meal_name];
    if (data.vegetarian_name) parts.push(`Vegetariskt: ${data.vegetarian_name}`);
    if (data.description) parts.push(data.description);

    return {
      content: [{ type: "text", text: `${data.date}: ${parts.join(" — ")}` }],
      structuredContent: { date: data.date, meal: data },
    };
  },
});
