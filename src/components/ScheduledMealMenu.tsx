import { useLayoutEffect, useRef } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { selectMealSource } from '@/lib/mealOverrides';
import './ScheduledMealMenu.css';

type Props = { menu: NonNullable<ReturnType<typeof selectMealSource>['manualMenu']>; today: string };

export default function ScheduledMealMenu({ menu, today }: Props) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const area = ref.current;
    if (!area) return;
    // Only the existing remaining meal area is used; preceding sections never move.
    const measure = () => {
      const height = Math.max(0, window.innerHeight - area.getBoundingClientRect().top - 3);
      area.style.setProperty('--scheduled-menu-height', `${height}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    const grid = area.parentElement?.previousElementSibling;
    const header = grid?.previousElementSibling;
    if (grid) observer.observe(grid);
    if (header) observer.observe(header);
    window.addEventListener('resize', measure);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  return (
    <section ref={ref} className="scheduled-meals" aria-label="Matsedel vecka 44">
      <header className="scheduled-meals__heading"><UtensilsCrossed aria-hidden="true" /><h2>Matsedel · vecka 44</h2></header>
      <div className="scheduled-meals__columns"><span>26–30 oktober</span><span>Lunch</span><span>Mellanmål</span></div>
      <div className="scheduled-meals__rows">
        {menu.map(meal => (
          <article className="scheduled-meals__row" data-today={meal.date === today} aria-current={meal.date === today ? 'date' : undefined} key={meal.id}>
            <h3 className="scheduled-meals__day">{meal.weekday}<span className="scheduled-meals__date">{Number(meal.date.split('-')[2])}/10</span></h3>
            <p className="scheduled-meals__lunch">{meal.meal_name}</p>
            <p className="scheduled-meals__snack">{meal.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}