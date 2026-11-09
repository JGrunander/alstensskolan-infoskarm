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

const MealSchedule = () => {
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
        return { ...result, meals: applyTemporaryMealOverrides(result.meals) };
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

  const isToday = (dateString: string) => {
    return dateString === todayDate;
  };

  const isTomorrow = (dateString: string) => {
    const [y, m, d] = todayDate.split('-').map(Number);
    const tomorrow = new Date(Date.UTC(y, m - 1, d + 1));
    return dateString === tomorrow.toISOString().split("T")[0];
  };

  const isYesterday = (dateString: string) => {
    const [y, m, d] = todayDate.split('-').map(Number);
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
    const [y, m, d] = todayDate.split('-').map(Number);
    return new Date(y, m - 1, d).getDay() === 1;
  };

  // Organize meals: today, tomorrow, future days, past days
  const getOrganizedMeals = () => {
    const todayMeal = meals.find(meal => isToday(meal.date));
    const tomorrowMeal = meals.find(meal => isTomorrow(meal.date));
    const yesterdayMeal = meals.find(meal => isYesterday(meal.date));
    
    // Future meals (after tomorrow)
    const futureMeals = meals
      .filter(meal => meal.date > todayDate && !isTomorrow(meal.date))
      .sort((a, b) => a.date.localeCompare(b.date));
    
    // All past meals (before today, including yesterday) - sorted by date descending (newest first)
    const allPastMeals = meals
      .filter(meal => meal.date < todayDate)
      .sort((a, b) => b.date.localeCompare(a.date));
    
    return { todayMeal, tomorrowMeal, yesterdayMeal, futureMeals, pastMeals: allPastMeals };
  };

  if (source.manualMenu) return <ScheduledMealMenu menu={source.manualMenu} today={todayDate} />;

  if (loading) {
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
    <div className={`px-6 2xl:px-8 pt-6 2xl:pt-8 pb-2 2xl:pb-2 w-full h-full border-t relative z-20 flex flex-col overflow-hidden ${easter ? 'bg-yellow-50/80 border-yellow-300' : 'bg-card border-border'}`}>
      <div className="flex items-center gap-4 relative" style={{ marginTop: '-3mm' }}>
        <div className={`p-3 rounded-2xl shadow-sm ${easter ? 'bg-yellow-400/20' : 'bg-primary/15'}`}>
          <UtensilsCrossed className={`w-10 h-10 2xl:w-12 2xl:h-12 ${easter ? 'text-yellow-600' : 'text-foreground'}`} strokeWidth={2.5} />
        </div>
        <div>
          <h2 className={`text-[2.3rem] 2xl:text-[2.9rem] font-extrabold tracking-tight whitespace-nowrap ${easter ? 'text-yellow-700' : 'text-foreground'}`}>Veckans Matsedel</h2>
          <p className="text-foreground/90 text-lg 2xl:text-xl font-medium" style={{ marginTop: '-3mm', marginLeft: '1mm' }}>Måndagar till Fredagar</p>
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

      {meals.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-lg font-semibold text-foreground mb-1">{emptyMessage.title}</p>
          <p className="text-muted-foreground text-sm">{emptyMessage.detail}</p>
        </div>
      ) : isMonday() ? (
        /* Monday: Show full week's menu */
        <div className="space-y-3">
          {meals.map((meal) => (
            <div
              key={meal.id}
              className={`p-3 2xl:p-4 rounded-lg border ${
                isToday(meal.date)
                  ? "bg-primary/10 border-primary shadow-md"
                  : "bg-muted/30 border-border"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-sm font-semibold uppercase ${
                  isToday(meal.date) ? "text-primary" : "text-muted-foreground"
                }`}>
                  {formatDate(meal.date)}
                </span>
                {isToday(meal.date) && (
                  <span className="px-3 py-1 text-xs font-bold bg-primary text-primary-foreground rounded-full">
                    IDAG
                  </span>
                )}
              </div>
              <h3 className={`font-bold text-foreground ${
                isToday(meal.date) ? "text-xl 2xl:text-2xl" : "text-lg"
              }`}>
                {meal.meal_name}
              </h3>
              {meal.description && (
                <p className="text-sm text-muted-foreground mt-1">{meal.description}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Other days: Show today first, tomorrow, then others */
        <div className="space-y-2 pb-0 mt-auto">
          {/* Today's meal - prominent */}
          {todayMeal && (
            <div className={`p-5 2xl:p-7 rounded-xl border-2 shadow-md ${easter ? 'bg-yellow-100/60 border-yellow-400' : 'bg-primary/10 border-primary'}`} style={{ marginTop: '-3mm' }}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-base 2xl:text-lg font-semibold uppercase ${easter ? 'text-yellow-600' : 'text-primary'}`}>
                  {formatDate(todayMeal.date)}
                </span>
                <span className={`px-3 py-1 text-sm font-bold rounded-full ${easter ? 'bg-yellow-400 text-yellow-900' : 'bg-primary text-primary-foreground'}`}>
                  IDAG
                </span>
              </div>
              <h3 className="text-[3.5rem] 2xl:text-[4.25rem] font-bold text-foreground leading-tight">
                {todayMeal.meal_name}
              </h3>
              {todayMeal.description && (
                <p className="text-2xl 2xl:text-3xl mt-2 font-semibold text-foreground/80">{todayMeal.description}</p>
              )}
            </div>
          )}

          {/* Tomorrow's meal - more prominent */}
          {tomorrowMeal && (
            <div className="p-4 2xl:p-5 rounded-xl border-2 bg-muted/40 border-border">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-sm 2xl:text-base font-semibold uppercase text-muted-foreground">
                  {formatDate(tomorrowMeal.date)}
                </span>
                <span className="px-3 py-1 text-sm font-bold bg-muted-foreground/20 text-foreground rounded-full">
                  IMORGON
                </span>
              </div>
              <h3 className="text-[2.25rem] 2xl:text-[2.75rem] font-bold text-foreground leading-tight">
                {tomorrowMeal.meal_name}
              </h3>
              {tomorrowMeal.description && (
                <p className="text-lg 2xl:text-xl text-muted-foreground mt-1">{tomorrowMeal.description}</p>
              )}
            </div>
          )}

          {/* Future meals - same style as tomorrow */}
          {futureMeals.map((meal) => (
            <div key={meal.id} className="p-3 2xl:p-4 rounded-lg border bg-muted/30 border-border">
              <span className="text-xs font-semibold uppercase text-muted-foreground block mb-1">
                {formatDate(meal.date)}
              </span>
              <h3 className="text-xl 2xl:text-2xl font-semibold text-foreground">
                {meal.meal_name}
              </h3>
              {meal.description && (
                <p className="text-sm text-muted-foreground mt-1">{meal.description}</p>
              )}
            </div>
          ))}

          {/* Past days - single row, sorted newest first (Friday, Thursday, etc.) */}
          {pastMeals.length > 0 && (() => {
            const noUpcoming = !tomorrowMeal && futureMeals.length === 0;
            return (
              <div className="flex gap-2">
                {pastMeals.map((meal) => (
                  <div
                    key={meal.id}
                    className={`flex-1 ${noUpcoming ? 'p-3 2xl:p-4' : 'p-2 2xl:p-3'} rounded-lg border bg-muted/20 border-border/50`}
                  >
                    <span className={`${noUpcoming ? 'text-sm 2xl:text-base mb-1' : 'text-xs mb-0.5'} font-semibold uppercase text-muted-foreground block`}>
                      {formatDate(meal.date).split(' ')[0]}
                    </span>
                    <p className={`${noUpcoming ? 'text-xl 2xl:text-2xl line-clamp-4' : 'text-sm line-clamp-2'} font-medium text-foreground`}>
                      {meal.meal_name}
                    </p>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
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
