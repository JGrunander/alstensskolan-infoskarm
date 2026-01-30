// Winter icons
import winter1 from "@/assets/icons/winter-1.png";
import winter2 from "@/assets/icons/winter-2.png";
import winter3 from "@/assets/icons/winter-3.png";
import winter4 from "@/assets/icons/winter-4.png";
import winter5 from "@/assets/icons/winter-5.png";

// Spring icons
import spring1 from "@/assets/icons/spring-1.png";
import spring2 from "@/assets/icons/spring-2.png";
import spring3 from "@/assets/icons/spring-3.png";
import spring4 from "@/assets/icons/spring-4.png";
import spring5 from "@/assets/icons/spring-5.png";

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
  winter: [winter1, winter2, winter3, winter4, winter5],
  spring: [spring1, spring2, spring3, spring4, spring5],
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
