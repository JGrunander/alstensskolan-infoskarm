import { useEffect, useState } from "react";

import { UtensilsCrossed, Snowflake } from "lucide-react";
import { readMealFeed } from "@/lib/mealFeed";
import { mealEmptyMessage } from "@/lib/mealAvailability";
import {calendarDate} from "@/lib/schoolTime";
import { applyTemporaryMealOverrides, getStockholmDate, selectMealSource } from "@/lib/mealOverrides";
import { createMealSourceLoader } from "@/lib/mealSourceLoader";
import ScheduledMealMenu from './ScheduledMealMenu';
import { isEasterDay } from "@/lib/easter";

interface Meal {
  id: string;
  date: string;
  meal_name: string;
  description: string | null;
}

export const isFridayCompactMeals = (weekday: number, hasToday: boolean, pastCount: number, hasUpcoming: boolean) =>
  weekday === 5 && hasToday && pastCount === 4 && !hasUpcoming;

const PastMealText = ({ text, className, threeLines = false }: { text: string; className: string; threeLines?: boolean }) => (
  <p className={`${className} ${threeLines ? "line-clamp-3" : "line-clamp-2"}`}>{text}</p>
);

const PREVIEW_END = Date.parse('2026-12-18T10:27:34+01:00');
const previewActive = () => Date.now() < PREVIEW_END && Date.now() >= Date.parse('2026-12-18T09:27:34+01:00') && window.location.pathname === '/' && !new URLSearchParams(window.location.search).has('tv');
const PREVIEW_MEALS: Meal[] = [
  {
    "id": "jullov-2026-12-21",
    "date": "2026-12-21",
    "weekday": "Måndag",
    "meal_name": "Tomatsoppa med pasta med mjukt bröd",
    "description": "Mellanmål: Pannkaka och frukt"
  },
  {
    "id": "jullov-2026-12-22",
    "date": "2026-12-22",
    "weekday": "Tisdag",
    "meal_name": "Grillad hamburgare (ute)",
    "description": "Mellanmål: Mjukt bröd, ost och frukt"
  },
  {
    "id": "jullov-2026-12-23",
    "date": "2026-12-23",
    "weekday": "Onsdag",
    "meal_name": "Spagetti med köttfärssås / Spagetti med färssås",
    "description": "Mellanmål: Våfflor med glass"
  },
  {
    "id": "jullov-2026-12-24",
    "date": "2026-12-24",
    "weekday": "Torsdag",
    "meal_name": "Jullov – fritids är stängt",
    "description": null
  },
  {
    "id": "jullov-2026-12-25",
    "date": "2026-12-25",
    "weekday": "Fredag",
    "meal_name": "Jullov – fritids är stängt",
    "description": null
  }
];

const MealSchedule = () => {
  const [preview, setPreview] = useState(previewActive);
  useEffect(() => { const timer = setInterval(() => setPreview(previewActive()), 1000); return () => clearInterval(timer); }, []);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayDate, setTodayDate] = useState(() => getStockholmDate());
  const source = selectMealSource();
  const [mealError, setMealError] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);

  useEffect(() => {
    const checkDate = () => setTodayDate(getStockholmDate());
    const interval = setInterval(checkDate, 1000);
    window.addEventListener('focus', checkDate);
    document.addEventListener('visibilitychange', checkDate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', checkDate);
      document.removeEventListener('visibilitychange', checkDate);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const lifecycle = new AbortController();
    const loader = createMealSourceLoader({
      now: () => new Date(),
      read: async current => {
        const result = await readMealFeed(current, lifecycle.signal);
        return { ...result, meals: applyTemporaryMealOverrides(result.meals).filter(meal => meal.date >= current.startDate && meal.date <= current.endDate) };
      },
    });
    setLoading(!source.manualMenu);
    setMeals([]);
    setMealError(false);
    setRefreshFailed(false);
    let busy=false, needsRetry=false;
    const fetchMeals = async () => {
      if(busy||!active)return;
      busy=true;
      try {
        const result = await loader.load();
        if (active && result) { setMeals(result.meals); setMealError(false); setRefreshFailed(result.refreshFailed); needsRetry=result.refreshFailed; setLoading(false); }
      } catch (error) {
        if (!active) return;
        console.error('Error fetching meals:', error);
        setMealError(true);
        needsRetry=true;
        setLoading(false);
      } finally { busy=false; }
    };
    void fetchMeals();
    const interval = setInterval(() => { void fetchMeals(); }, 30 * 60 * 1000);
    const retryTimer = setInterval(() => { if (needsRetry && document.visibilityState === "visible") void fetchMeals(); }, 5 * 60 * 1000);
    return () => { active = false; lifecycle.abort(); loader.cancel(); clearInterval(interval); clearInterval(retryTimer); };
  }, [source.key]);

  const menuDate = preview ? "2026-12-21" : todayDate;
  const isToday = (dateString: string) => {
    return dateString === menuDate;
  };

  const isTomorrow = (dateString: string) => {
    const [y, m, d] = menuDate.split('-').map(Number);
    const tomorrow = new Date(Date.UTC(y, m - 1, d + 1));
    return dateString === tomorrow.toISOString().split("T")[0];
  };

  const isYesterday = (dateString: string) => {
    const [y, m, d] = menuDate.split('-').map(Number);
    const yesterday = new Date(Date.UTC(y, m - 1, d - 1));
    return dateString === yesterday.toISOString().split("T")[0];
  };

  const formatDate = (dateString: string) => {
    // Parse as local date to avoid timezone offset issues
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("sv-SE", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  // Check if today is Monday (show full week view)
  const isMonday = () => {
    const [y, m, d] = menuDate.split('-').map(Number);
    return new Date(y, m - 1, d).getDay() === 1;
  };

  // Organize meals: today, tomorrow, future days, past days
  const getOrganizedMeals = () => {
    const todayMeal = (preview ? PREVIEW_MEALS : source.manualMenu ?? meals).find(meal => isToday(meal.date));
    const tomorrowMeal = (preview ? PREVIEW_MEALS : source.manualMenu ?? meals).find(meal => isTomorrow(meal.date));
    const yesterdayMeal = (preview ? PREVIEW_MEALS : source.manualMenu ?? meals).find(meal => isYesterday(meal.date));
    
    // Future meals (after tomorrow)
    const futureMeals = (preview ? PREVIEW_MEALS : source.manualMenu ?? meals)
      .filter(meal => meal.date > menuDate && !isTomorrow(meal.date))
      .sort((a, b) => a.date.localeCompare(b.date));
    
    // All past meals (before today, including yesterday) - sorted by date descending (newest first)
    const allPastMeals = (preview ? PREVIEW_MEALS : source.manualMenu ?? meals)
      .filter(meal => meal.date < menuDate)
      .sort((a, b) => b.date.localeCompare(a.date));
    
    return { todayMeal, tomorrowMeal, yesterdayMeal, futureMeals, pastMeals: allPastMeals };
  };

  const christmasMenu = source.manualMenu?.some(meal => meal.id.startsWith('jullov-')) ? source.manualMenu : null;
  if (source.manualMenu && !christmasMenu) return <ScheduledMealMenu menu={source.manualMenu} today={todayDate} />;

  if (loading && !preview) {
    return (
      <div className="p-6 bg-card border-t border-border">
        <p className="text-center text-muted-foreground">Laddar matsedel...</p>
      </div>
    );
  }

  const { todayMeal, tomorrowMeal, yesterdayMeal, futureMeals, pastMeals } = getOrganizedMeals();
  const emptyMessage=mealEmptyMessage(todayDate,mealError||refreshFailed);

  const easter = isEasterDay();

  return (
    <div className={`px-6 2xl:px-8 pt-[calc(0.125rem-0.375mm)] pb-2 2xl:pb-2 w-full h-full border-t relative z-20 flex flex-col overflow-hidden ${easter ? 'bg-yellow-50/80 border-yellow-300' : 'bg-card border-border'}`}>
      <div className="flex items-center gap-4 relative">
        <div className={`p-[0.6rem] rounded-2xl shadow-sm ${easter ? 'bg-yellow-400/20' : 'bg-primary/15'}`}>
          <UtensilsCrossed className={`w-8 h-8 2xl:w-[2.4rem] 2xl:h-[2.4rem] ${easter ? 'text-yellow-600' : 'text-foreground'}`} strokeWidth={2.5} />
        </div>
        <div>
          <h2 className={`text-[1.84rem] 2xl:text-[2.32rem] font-extrabold tracking-tight leading-[1.3] whitespace-nowrap ${easter ? 'text-yellow-700' : 'text-foreground'}`}>{preview ? "Nästa veckas matsedel" : "Veckans Matsedel"}</h2>
          <p className="text-foreground/90 text-[1.08rem] leading-[1.5rem] 2xl:text-[1.2rem] 2xl:leading-[1.5rem] font-medium" style={{ marginTop: '-2.4mm', marginLeft: '0.8mm' }}>Måndagar till Fredagar</p>
        </div>
        {source.week === 9 && (
          <div className="absolute left-1/2 -translate-x-1/2" style={{ marginTop: '-3mm' }}>
            <span className="text-7xl 2xl:text-8xl font-bold" style={{ fontFamily: "'Caveat', cursive", color: 'hsl(340, 75%, 55%)' }}>
              Sportlov
            </span>
          </div>
        )}
        {/* PARKIS UTMANINGEN - disabled until re-enabled */}
      </div>

      {false && (
        <>
          {/* Parkis återlämnande-info under rubriken */}
          <div className="py-2.5 2xl:py-3 px-3 2xl:px-4 rounded-xl border-2 border-amber-300 bg-amber-50/80 shadow-sm text-center" style={{ marginLeft: '-35mm', marginTop: '-3mm' }}>
            <p className="text-base 2xl:text-lg font-bold text-amber-900 leading-snug">
              BRA ÅTERLÄMNANDE UNDER SKOLDAGEN OCH FRITIDS GER EN STJÄRNA ⭐.
            </p>
            <p className="text-sm 2xl:text-base font-semibold text-amber-800 mt-0.5">
              VID 30 STJÄRNOR HÄNDER NÅGOT SKOJ!
            </p>
            <p className="text-xl 2xl:text-2xl font-extrabold text-amber-950 mt-1">
              ⭐ 0/30
            </p>
          </div>
        </>
      )}

      {(preview ? PREVIEW_MEALS : christmasMenu ?? meals).length === 0 ? (
        <div className="text-center py-6">
          <p className="text-lg font-semibold text-foreground mb-1">{emptyMessage.title}</p>
          <p className="text-muted-foreground text-sm">{emptyMessage.detail}</p>
        </div>
      ) : isMonday() ? (
        /* Monday: Today big, rest of the week smaller below */
        <div className="flex flex-col gap-3 flex-1 pb-2" style={{ marginTop: '0.25mm' }}>
          {todayMeal && (
            <div className={`py-3 2xl:py-4 px-3 2xl:px-4 rounded-xl border-2 shadow-md ${easter ? 'bg-yellow-100/60 border-yellow-400' : 'bg-primary/10 border-primary'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-lg 2xl:text-xl font-bold uppercase ${easter ? 'text-yellow-600' : 'text-primary'}`}>
                  {formatDate(todayMeal.date)}
                </span>
                <span className={`px-3 py-0.5 text-sm font-bold rounded-full ${easter ? 'bg-yellow-400 text-yellow-900' : 'bg-primary text-primary-foreground'}`}>
                  {preview ? "MÅNDAG" : "IDAG"}
                </span>
              </div>
              <h3 className="text-[1.815rem] 2xl:text-[2.255rem] font-bold text-foreground leading-[1.3] pb-[0.12em] line-clamp-2">
                {todayMeal.meal_name}
              </h3>
              {todayMeal.description && (
                <p className="text-lg 2xl:text-xl mt-0.5 font-semibold text-foreground/80 line-clamp-1">{todayMeal.description}</p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2 flex-1">
            {[...(tomorrowMeal ? [tomorrowMeal] : []), ...futureMeals].map((meal) => (
              <div key={meal.id} className="flex-1 py-2.5 2xl:py-3 px-3.5 rounded-lg border bg-muted/30 border-border flex flex-col justify-center">
                <span className="text-base 2xl:text-lg font-semibold uppercase text-muted-foreground block">
                  {formatDate(meal.date)}
                </span>
                <h3 className="text-[1.3125rem] 2xl:text-[1.575rem] font-semibold text-foreground leading-snug line-clamp-2">
                  {meal.meal_name}
                </h3>
                {(preview || christmasMenu) && meal.description && <p className="text-sm text-muted-foreground leading-snug">{meal.description}</p>}
              </div>
            ))}
          </div>

          {pastMeals.length > 0 && (
            <div className="flex gap-1.5">
              {pastMeals.map((meal) => (
                <div key={meal.id} className="flex-1 py-1 px-2 rounded-md border bg-muted/20 border-border/50">
                  <span className="text-[0.82225rem] 2xl:text-[0.94875rem] font-semibold uppercase text-muted-foreground block leading-tight">
                    {formatDate(meal.date).split(' ')[0]}
                  </span>
                  <PastMealText className="text-[0.94875rem] 2xl:text-[1.106875rem] font-medium text-foreground leading-tight break-words" text={meal.meal_name} />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Other days: Show today first, tomorrow, then others */
        (() => {
          const noUpcoming = !tomorrowMeal && futureMeals.length === 0;
          const fridayCompact = isFridayCompactMeals(calendarDate(todayDate).getUTCDay(), Boolean(todayMeal), pastMeals.length, !noUpcoming);
          return (
        <div className={`${pastMeals.length > 0 ? "flex flex-col gap-2 flex-1 min-h-0" : "space-y-2"} pb-0`} style={{ marginTop: '0.25mm' }}>
          {/* Today's meal - same size as normal weeks */}
          {todayMeal && (
            <div className={`${fridayCompact ? 'py-[1.125rem] 2xl:py-6 px-2 2xl:px-3' : noUpcoming ? 'py-3 2xl:py-4 px-2 2xl:px-3' : 'py-2 2xl:py-3 px-2 2xl:px-3'} ${noUpcoming ? 'shrink-0 flex flex-col justify-center' : 'shrink-0'} rounded-xl border-2 shadow-md ${easter ? 'bg-yellow-100/60 border-yellow-400' : 'bg-primary/10 border-primary'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`${noUpcoming ? 'text-base 2xl:text-lg' : 'text-base 2xl:text-lg'} font-semibold uppercase ${easter ? 'text-yellow-600' : 'text-primary'}`}>
                  {formatDate(todayMeal.date)}
                </span>
                <span className={`${noUpcoming ? 'px-3 py-0.5 text-sm' : 'px-3 py-0.5 text-sm'} font-bold rounded-full ${easter ? 'bg-yellow-400 text-yellow-900' : 'bg-primary text-primary-foreground'}`}>
                  {preview ? "MÅNDAG" : "IDAG"}
                </span>
              </div>
              <h3 className={`${fridayCompact ? 'text-[2.072rem] 2xl:text-[2.576rem]' : 'text-[1.85rem] 2xl:text-[2.3rem] line-clamp-2'} font-bold text-foreground leading-[1.3] pb-[0.12em] break-words`}>
                {todayMeal.meal_name}
              </h3>
              {todayMeal.description && (
                <p className={`text-base 2xl:text-lg mt-1 font-semibold text-foreground/80 leading-snug ${fridayCompact ? 'break-words' : 'line-clamp-2'}`}>{todayMeal.description}</p>
              )}
            </div>
          )}

          {/* Tomorrow's meal - same compact size as future days */}
          {tomorrowMeal && (
            <div className="py-3 2xl:py-4 px-2 2xl:px-3 rounded-lg border bg-muted/40 border-border">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs 2xl:text-sm font-semibold uppercase text-muted-foreground">
                  {formatDate(tomorrowMeal.date)}
                </span>
                <span className="px-2 py-0.5 text-xs font-bold bg-muted-foreground/20 text-foreground rounded-full">
                  IMORGON
                </span>
              </div>
              <h3 className="text-xl 2xl:text-2xl font-semibold text-foreground">
                {tomorrowMeal.meal_name}
              </h3>
              {tomorrowMeal.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{tomorrowMeal.description}</p>
              )}
            </div>
          )}

          {/* Future meals - same compact style */}
          {futureMeals.map((meal) => (
            <div key={meal.id} className="py-3 2xl:py-4 px-2 2xl:px-3 rounded-lg border bg-muted/30 border-border">
              <span className="text-xs font-semibold uppercase text-muted-foreground block mb-1">
                {formatDate(meal.date)}
              </span>
              <h3 className="text-xl 2xl:text-2xl font-semibold text-foreground">
                {meal.meal_name}
              </h3>
              {meal.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{meal.description}</p>
              )}
            </div>
          ))}

          {/* Past days - always compact like normal weeks */}
          {pastMeals.length > 0 && (
            <div className={`flex gap-2 ${"flex-1 min-h-0"}`}>
              {pastMeals.map((meal) => (
                <div
                  key={meal.id}
                  className={`flex-1 min-w-0 ${fridayCompact ? 'px-2 2xl:px-3 py-[0.6875rem] 2xl:py-4 min-h-[4.6rem] 2xl:min-h-[6.0375rem]' : 'p-2 2xl:p-3'} rounded-lg border bg-muted/20 border-border/50 flex flex-col justify-start`}
                >
                  <span className={`${fridayCompact ? 'text-[1.233375rem] leading-tight' : 'text-[0.94875rem] leading-tight'} mb-0.5 font-semibold uppercase text-muted-foreground block`}> 
                    {formatDate(meal.date).split(' ')[0]}
                  </span>
                  <PastMealText threeLines={calendarDate(todayDate).getUTCDay() === 5} className={`${fridayCompact ? 'text-[1.77606rem] 2xl:text-[1.94051rem]' : 'text-[1.106875rem]'} font-medium text-foreground leading-tight break-words`} text={meal.meal_name} />
                </div>
              ))}
            </div>
          )}
        </div>
          );
        })()
      )}

      {false && (
        /* UTMANINGEN-ruta */
        <div className="mt-2 py-3 2xl:py-4 px-3 2xl:px-4 rounded-xl border-2 border-amber-400 bg-gradient-to-br from-amber-100 to-orange-100 shadow-md relative overflow-hidden" style={{ marginLeft: '-20mm' }}>
          <div className="relative z-10 text-center">
            <h3 className="text-lg 2xl:text-xl font-extrabold text-amber-900 uppercase tracking-wide">
              Utmaningen
            </h3>
            <p className="text-[2.3rem] 2xl:text-[2.9rem] font-extrabold text-amber-950 mt-1 leading-tight">
              LÄMNA TILLBAKA PARKIS LEKSAKER
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealSchedule;
