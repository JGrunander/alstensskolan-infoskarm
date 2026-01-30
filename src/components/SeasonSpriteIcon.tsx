import seasonSprite from "@/assets/seasons-sprite.png";

// Sprite sheet layout: 8 columns x 8 rows
// Left half (cols 0-3): Winter (rows 0-3), Summer (rows 4-7)
// Right half (cols 4-7): Spring (rows 0-3), Autumn (rows 4-7)
// Each icon is 12.5% width and 12.5% height

type Season = "winter" | "spring" | "summer" | "autumn";

// Position in the grid (column 0-7, row 0-7)
type GridPosition = { col: number; row: number };

const seasonPositions: Record<Season, GridPosition[]> = {
  winter: [
    { col: 0, row: 0 }, // Kid on sled
    { col: 1, row: 0 }, // Kids sledding
    { col: 2, row: 0 }, // Snowman
    { col: 3, row: 0 }, // Kid throwing snowball
    { col: 0, row: 1 }, // Kid waving in snow
    { col: 1, row: 1 }, // Kids sledding duo
    { col: 2, row: 1 }, // Igloo
    { col: 3, row: 1 }, // Kids with gift
    { col: 0, row: 2 }, // Kids on sled
    { col: 1, row: 2 }, // Hot cocoa mug
    { col: 2, row: 2 }, // Kid resting
    { col: 3, row: 2 }, // Night/moon scene
  ],
  spring: [
    { col: 4, row: 0 }, // Kid with kite
    { col: 5, row: 0 }, // Kid on bike
    { col: 6, row: 0 }, // Kids in meadow
    { col: 7, row: 0 }, // Heart flowers
    { col: 4, row: 1 }, // Kids with flowers
    { col: 5, row: 1 }, // Soccer kids
    { col: 6, row: 1 }, // Sunflower kids
    { col: 7, row: 1 }, // Kids playing
    { col: 4, row: 2 }, // Kids with net
    { col: 5, row: 2 }, // Soccer trio
    { col: 6, row: 2 }, // Kids picnic
    { col: 7, row: 2 }, // Treehouse
  ],
  summer: [
    { col: 0, row: 4 }, // Kids surfing
    { col: 1, row: 4 }, // Kid waving
    { col: 2, row: 4 }, // Ice cream
    { col: 3, row: 4 }, // Kids swimming
    { col: 0, row: 5 }, // Kid with pinwheel
    { col: 1, row: 5 }, // Beach umbrella
    { col: 2, row: 5 }, // Picnic
    { col: 3, row: 5 }, // Kids in garden
    { col: 0, row: 6 }, // Banana boat
    { col: 1, row: 6 }, // Soccer kids
    { col: 2, row: 6 }, // Birdhouse
    { col: 3, row: 6 }, // Garden scene
  ],
  autumn: [
    { col: 4, row: 4 }, // Kids walking
    { col: 5, row: 4 }, // Kids in leaves
    { col: 6, row: 4 }, // Kids collecting
    { col: 7, row: 4 }, // Kids with bag
    { col: 4, row: 5 }, // Kids playing
    { col: 5, row: 5 }, // Soccer duo
    { col: 6, row: 5 }, // Garden kids
    { col: 7, row: 5 }, // Window scene
    { col: 4, row: 6 }, // Three kids
    { col: 5, row: 6 }, // Park scene
    { col: 6, row: 6 }, // Fall leaves
    { col: 7, row: 6 }, // Candle scene
  ],
};

type SeasonSpriteIconProps = {
  season: Season;
  index: number;
  className?: string;
  style?: React.CSSProperties;
};

export default function SeasonSpriteIcon({ season, index, className, style }: SeasonSpriteIconProps) {
  const positions = seasonPositions[season];
  const safeIndex = index % positions.length;
  const position = positions[safeIndex];

  // Calculate background position as percentages
  // For 8 columns: each step is 100/7 = 14.285%
  // For 8 rows: each step is 100/7 = 14.285%
  const xPercent = (position.col / 7) * 100;
  const yPercent = (position.row / 7) * 100;

  return (
    <div
      className={className}
      style={{
        backgroundImage: `url(${seasonSprite})`,
        backgroundSize: "800% 800%",
        backgroundPosition: `${xPercent}% ${yPercent}%`,
        backgroundRepeat: "no-repeat",
        ...style,
      }}
      role="img"
      aria-label={`${season} icon ${index + 1}`}
    />
  );
}

export const getSeasonIconCount = (season: Season): number => {
  return seasonPositions[season].length;
};
