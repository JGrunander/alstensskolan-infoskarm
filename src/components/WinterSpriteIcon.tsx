import winterSprite from "@/assets/winter-icons-sprite.png";

// Sprite sheet layout: 5 columns x 4 rows
// Each icon is approximately 20% width and 25% height
const spritePositions: Record<string, { x: number; y: number }> = {
  sled: { x: 0, y: 0 },           // Row 1, Col 1: Kid on sled
  snowman: { x: 20, y: 0 },       // Row 1, Col 2: Snowman
  mittens: { x: 40, y: 0 },       // Row 1, Col 3: Kid jumping in snow
  snowflake: { x: 60, y: 0 },     // Row 1, Col 4: Kids with snowballs
  star: { x: 80, y: 0 },          // Row 1, Col 5: Kids throwing snowballs
  sparkle: { x: 0, y: 25 },       // Row 2, Col 1: Kid skiing
  hotcocoa: { x: 0, y: 50 },      // Row 3, Col 1: Hot cocoa mug
};

type WinterSpriteIconProps = {
  name: string;
  className?: string;
  style?: React.CSSProperties;
};

export default function WinterSpriteIcon({ name, className, style }: WinterSpriteIconProps) {
  const position = spritePositions[name];
  
  if (!position) {
    return null;
  }

  return (
    <div
      className={className}
      style={{
        backgroundImage: `url(${winterSprite})`,
        backgroundSize: "500% 400%",
        backgroundPosition: `${position.x}% ${position.y}%`,
        backgroundRepeat: "no-repeat",
        ...style,
      }}
      role="img"
      aria-label={name}
    />
  );
}

export const WINTER_SPRITE_ICONS = Object.keys(spritePositions);
