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

// Pushpin overlay
import pushpin from "@/assets/icons/pushpin.png";

type Season = "winter" | "spring" | "summer" | "autumn";

const seasonIcons: Record<Season, string[]> = {
  winter: [
    winter1, winter2, winter3, winter4, winter5,
    winter6, winter7, winter8, winter9, winter10,
    winter11, winter12, winter13, winter14, winter15,
    winter16, winter17, winter18, winter19, winter20
  ],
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
    <div className="relative" style={{ display: "inline-block" }}>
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
      {/* Pushpin overlay - always top center, metal spike visible */}
      <img
        src={pushpin}
        alt=""
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          width: "18%",
          height: "auto",
          top: "-4%",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.3))",
        }}
      />
    </div>
  );
}

export const getSeasonIconCount = (season: Season): number => {
  return seasonIcons[season].length;
};
