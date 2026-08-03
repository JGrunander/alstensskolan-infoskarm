import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseAnon } from "../supabase";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default defineTool({
  name: "list_lunch_menu",
  title: "Lista matsedeln",
  description:
    "List the published school lunch menu for Ålstensskolan between two dates (YYYY-MM-DD), sorted by date.",
  inputSchema: {
    from: z.string().describe("Start date, YYYY-MM-DD (inclusive)."),
    to: z.string().describe("End date, YYYY-MM-DD (inclusive)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ from, to }) => {
    if (!DATE.test(from) || !DATE.test(to)) {
      return {
        content: [{ type: "text", text: "Ogiltiga datum, använd YYYY-MM-DD." }],
        isError: true,
      };
    }
    if (from > to) {
      return {
        content: [{ type: "text", text: "'from' måste vara före eller lika med 'to'." }],
        isError: true,
      };
    }

    const supabase = supabaseAnon();
    const { data, error } = await supabase
      .from("meals")
      .select("date, meal_name, vegetarian_name, description")
      .gte("date", from)
      .lte("date", to)
      .order("date", { ascending: true })
      .limit(200);

    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }

    const rows = data ?? [];
    const text = rows.length
      ? rows
          .map((row) => {
            const parts = [row.meal_name];
            if (row.vegetarian_name) parts.push(`Veg: ${row.vegetarian_name}`);
            if (row.description) parts.push(row.description);
            return `${row.date}: ${parts.join(" — ")}`;
          })
          .join("\n")
      : `Ingen matsedel publicerad mellan ${from} och ${to}.`;

    return {
      content: [{ type: "text", text }],
      structuredContent: { from, to, count: rows.length, meals: rows },
    };
  },
});
