import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseAnon } from "../supabase";

function stockholmToday(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isoWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export default defineTool({
  name: "get_display_status",
  title: "Status för infoskärmen",
  description:
    "Get the current status of Ålstensskolan's information display: local date, ISO week number, and whether today's lunch is published.",
  inputSchema: {},
  annotations: { readOnlyHint: true, openWorldHint: false },
  handler: async () => {
    const today = stockholmToday();
    const week = isoWeek(new Date(`${today}T12:00:00Z`));

    const supabase = supabaseAnon();
    const { data, error } = await supabase
      .from("meals")
      .select("date, meal_name")
      .eq("date", today)
      .maybeSingle();

    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }

    const lunch = data?.meal_name ?? null;
    const text = [
      `Skola: Ålstensskolan (infoskärm)`,
      `Datum: ${today} (vecka ${week})`,
      `Dagens lunch: ${lunch ?? "ej publicerad"}`,
    ].join("\n");

    return {
      content: [{ type: "text", text }],
      structuredContent: { date: today, week, lunch },
    };
  },
});
