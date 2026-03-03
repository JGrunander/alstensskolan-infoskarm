

## Analysis

Looking at the screenshot and the code, I can see several areas where space is being wasted:

1. **Page zoom is 0.90 on Mon–Wed** (today is Tuesday) — this shrinks everything by 10% unnecessarily when there's space available
2. **Card padding is very small** (`p-2`) — could be increased
3. **Grid gaps** are `gap-1.5` — quite tight but cards aren't filling their height
4. **Hero banner height** (`h-56 md:h-72 2xl:h-80`) takes significant vertical space
5. **Text sizes** in weather, date, and nameday cards could be scaled up
6. **Meal schedule** has generous padding that could be optimized

## Plan

### 1. Remove the 90% zoom for Mon–Wed
The zoom was likely added to fit a 5th card or extra content. With 4 cards, it's not needed — removing it gives an instant 11% size boost to everything.

**File:** `src/pages/Index.tsx`
- Change `getPageZoom()` to always return `'1'` (or return `'0.95'` if full 1.0 clips content)

### 2. Reduce hero banner height slightly
Reclaim vertical space by trimming the banner from `h-72` to `h-64` on md screens.

**File:** `src/pages/Index.tsx`
- Change hero image class from `md:h-72 2xl:h-80` to `md:h-64 2xl:h-72`

### 3. Increase info card sizes and text
Scale up text and padding across all 4 info cards:

**WeatherCard** (`src/components/WeatherCard.tsx`):
- Increase temperature text from `text-[2.1rem]` to `text-[2.5rem]`
- Increase "Idag"/"Imorgon" headers
- Increase padding from `p-2` to `p-3`

**DateDisplay** (`src/components/DateDisplay.tsx`):
- Increase date text sizes
- Increase padding from `p-2` to `p-3`

**Nameday** (`src/components/Nameday.tsx`):
- Increase "Namnsdag" label and name text sizes
- Increase padding

**APT Card** (`src/components/InfoCardsGrid.tsx`):
- Increase text sizes for "Tidig stängning" and "kl. 15:15"

### 4. Increase grid gap slightly
**File:** `src/components/InfoCardsGrid.tsx`
- Change `gap-1.5` to `gap-2` for better breathing room

### 5. Optimize meal schedule density
**File:** `src/components/MealSchedule.tsx`
- Reduce outer padding from `p-8` to `p-6`
- Increase today's meal title for better visibility

These changes together will make the content fill the TV screen more effectively while maintaining the clean layout.

