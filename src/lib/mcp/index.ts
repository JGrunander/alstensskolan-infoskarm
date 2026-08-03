import { defineMcp } from "@lovable.dev/mcp-js";
import getDisplayStatusTool from "./tools/get-display-status";
import getLunchForDateTool from "./tools/get-lunch-for-date";
import listLunchMenuTool from "./tools/list-lunch-menu";

export default defineMcp({
  name: "skolmeny-uppdaterare",
  title: "Skolmeny Uppdaterare",
  version: "0.1.0",
  instructions:
    "Verktyg för Ålstensskolans infoskärm. Använd `get_display_status` för dagens datum, veckonummer och dagens lunch, `get_lunch_for_date` för ett specifikt datum och `list_lunch_menu` för ett datumintervall. Alla verktyg är läs-only och returnerar publik matsedelsdata.",
  tools: [getDisplayStatusTool, getLunchForDateTool, listLunchMenuTool],
});
