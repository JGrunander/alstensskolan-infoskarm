// Winter icons (20 icons)
import winter1 from "@/assets/icons/winter-1.png";
import winter2 from "@/assets/icons/winter-2.png";
import winter3 from "@/assets/icons/winter-3.png";
import winter4 from "@/assets/icons/winter-4.png";
import winter5 from "@/assets/icons/winter-5.png";
import winter6 from "@/assets/icons/winter-6.png";
import winter7 from "@/assets/icons/winter-7.png";
import winter8 from "@/assets/icons/winter-8.png";
import winter9 from "@/assets/icons/winter-9.png";
import winter10 from "@/assets/icons/winter-10.png";
import winter11 from "@/assets/icons/winter-11.png";
import winter12 from "@/assets/icons/winter-12.png";
import winter13 from "@/assets/icons/winter-13.png";
import winter14 from "@/assets/icons/winter-14.png";
import winter15 from "@/assets/icons/winter-15.png";
import winter16 from "@/assets/icons/winter-16.png";
import winter17 from "@/assets/icons/winter-17.png";
import winter18 from "@/assets/icons/winter-18.png";
import winter19 from "@/assets/icons/winter-19.png";
import winter20 from "@/assets/icons/winter-20.png";

// Spring icons (20 icons)
import spring1 from "@/assets/icons/spring-1.png";
import spring2 from "@/assets/icons/spring-2.png";
import spring3 from "@/assets/icons/spring-3.png";
import spring4 from "@/assets/icons/spring-4.png";
import spring5 from "@/assets/icons/spring-5.png";
import spring6 from "@/assets/icons/spring-6.png";
import spring7 from "@/assets/icons/spring-7.png";
import spring8 from "@/assets/icons/spring-8.png";
import spring9 from "@/assets/icons/spring-9.png";
import spring10 from "@/assets/icons/spring-10.png";
import spring11 from "@/assets/icons/spring-11.png";
import spring12 from "@/assets/icons/spring-12.png";
import spring13 from "@/assets/icons/spring-13.png";
import spring14 from "@/assets/icons/spring-14.png";
import spring15 from "@/assets/icons/spring-15.png";
import spring16 from "@/assets/icons/spring-16.png";
import spring17 from "@/assets/icons/spring-17.png";
import spring18 from "@/assets/icons/spring-18.png";
import spring19 from "@/assets/icons/spring-19.png";
import spring20 from "@/assets/icons/spring-20.png";

// Summer icons
import summer1 from "@/assets/icons/summer-1.png";
import summer2 from "@/assets/icons/summer-2.png";
import summer3 from "@/assets/icons/summer-3.png";
import summer4 from "@/assets/icons/summer-4.png";
import summer5 from "@/assets/icons/summer-5.png";

// Autumn icons
import autumn1 from "@/assets/icons/autumn-1.png";
import autumn2 from "@/assets/icons/autumn-2.png";
import autumn3 from "@/assets/icons/autumn-3.png";
import autumn4 from "@/assets/icons/autumn-4.png";
import autumn5 from "@/assets/icons/autumn-5.png";


type Season = "winter" | "spring" | "summer" | "autumn";

const seasonIcons: Record<Season, string[]> = {
  winter: [
    winter1, winter2, winter3, winter4, winter5,
    winter6, winter7, winter8, winter9, winter10,
    winter11, winter12, winter13, winter14, winter15,
    winter16, winter17, winter18, winter19, winter20
  ],
  spring: [
    spring1, spring2, spring3, spring4, spring5,
    spring6, spring7, spring8, spring9, spring10,
    spring11, spring12, spring13, spring14, spring15,
    spring16, spring17, spring18, spring19, spring20
  ],
  summer: [summer1, summer2, summer3, summer4, summer5],
  autumn: [autumn1, autumn2, autumn3, autumn4, autumn5],
};

type SeasonSpriteIconProps = {
  season: Season;
  index: number;
  className?: string;
  style?: React.CSSProperties;
};

export default function SeasonSpriteIcon({ season, index, className, style }: SeasonSpriteIconProps) {
  const icons = seasonIcons[season];
  const safeIndex = index % icons.length;
  const iconSrc = icons[safeIndex];

  return (
    <img
      src={iconSrc}
      alt={`${season} icon ${index + 1}`}
      className={className}
      style={{
        objectFit: "cover",
        borderRadius: "12px",
        ...style,
      }}
    />
  );
}

export const getSeasonIconCount = (season: Season): number => {
  return seasonIcons[season].length;
};
