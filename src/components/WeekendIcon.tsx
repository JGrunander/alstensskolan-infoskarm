import * as React from "react";

export type WeekendIconName =
  | "balloon"
  | "star"
  | "kite"
  | "sparkle"
  | "butterfly"
  | "flower"
  | "heart"
  | "cupcake"
  | "lollipop"
  | "gamepad"
  | "target"
  | "carousel"
  | "football"
  | "basketball"
  | "tennis"
  | "bicycle"
  | "swimming"
  | "skateboard"
  // Vinter
  | "snowflake"
  | "snowman"
  | "mittens"
  | "sled"
  | "hotcocoa"
  // Vår
  | "rainbow"
  | "bee"
  | "tulip"
  | "chick"
  // Sommar
  | "sun"
  | "icecream"
  | "beachball"
  | "sunglasses"
  | "watermelon"
  // Höst
  | "leaf"
  | "pumpkin"
  | "mushroom"
  | "acorn"
  | "umbrella";

type Props = {
  name: WeekendIconName;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
};

const Svg = ({
  children,
  className,
  style,
  title,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}) => (
  <svg
    viewBox="0 0 24 24"
    role={title ? "img" : "presentation"}
    aria-hidden={title ? undefined : true}
    className={className}
    style={style}
    focusable="false"
    xmlns="http://www.w3.org/2000/svg"
  >
    {title ? <title>{title}</title> : null}
    {children}
  </svg>
);

export default function WeekendIcon({ name, className, style, title }: Props) {
  switch (name) {
    case "star":
      return (
        <Svg className={className} style={style} title={title ?? "Stjärna"}>
          {/* Gold/yellow filled star */}
          <path
            d="M12 2.6l2.78 5.63 6.22.9-4.5 4.38 1.06 6.2L12 17.9 6.44 20.7l1.06-6.2L3 9.13l6.22-.9L12 2.6z"
            fill="#FFD700"
            stroke="#FFA500"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Shine highlight */}
          <path
            d="M12 5l1.2 2.5 2.8.4-2 2 .5 2.8L12 11.2"
            fill="#FFEC8B"
            opacity="0.6"
          />
        </Svg>
      );

    case "sparkle":
      return (
        <Svg className={className} style={style} title={title ?? "Gnista"}>
          {/* Main sparkle - bright yellow */}
          <path
            d="M12 2l1.5 6.5L20 10l-6.5 1.5L12 18l-1.5-6.5L4 10l6.5-1.5L12 2z"
            fill="#FFE566"
            stroke="#FFD700"
            strokeWidth="0.8"
          />
          {/* Small sparkle */}
          <path
            d="M19 14l.5 2.2L22 17l-2.5.8L19 20l-.5-2.2L16 17l2.5-.8L19 14z"
            fill="#FFFACD"
            stroke="#FFD700"
            strokeWidth="0.5"
          />
        </Svg>
      );

    case "balloon":
      return (
        <Svg className={className} style={style} title={title ?? "Ballong"}>
          {/* Red balloon body */}
          <ellipse cx="12" cy="9" rx="5.5" ry="6.5" fill="#FF4444" />
          {/* Shine */}
          <ellipse cx="10" cy="7" rx="1.5" ry="2" fill="#FF8888" opacity="0.7" />
          {/* Balloon knot */}
          <path d="M10.5 15L12 16.5 13.5 15" fill="#CC3333" stroke="#CC3333" strokeWidth="1" strokeLinejoin="round" />
          {/* String */}
          <path
            d="M12 16.5C12 18 10.5 19 11 21"
            fill="none"
            stroke="#888888"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "kite":
      return (
        <Svg className={className} style={style} title={title ?? "Drake"}>
          {/* Kite body - colorful diamond */}
          <path d="M12 3l7 8-7 8-7-8 7-8z" fill="#FF6B6B" />
          <path d="M12 3l7 8-7 8" fill="#4ECDC4" />
          {/* Cross detail */}
          <path d="M12 3v16M5 11h14" stroke="#FFFFFF" strokeWidth="1" opacity="0.5" />
          {/* Tail */}
          <path
            d="M12 19c-1 1-2 2-1.5 3s-1.5 1-2 2"
            fill="none"
            stroke="#FFE66D"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Tail bows */}
          <circle cx="11" cy="21" r="0.8" fill="#FF6B6B" />
          <circle cx="10" cy="22.5" r="0.8" fill="#4ECDC4" />
        </Svg>
      );

    case "butterfly":
      return (
        <Svg className={className} style={style} title={title ?? "Fjäril"}>
          {/* Left wing */}
          <path
            d="M12 12c-2-3-6-4-7-1s1 5 4 5c1.5 0 2.5-1 3-2"
            fill="#E040FB"
          />
          <path
            d="M12 12c-1-2-3-3-4-1s0 3 2 3"
            fill="#F48FB1"
            opacity="0.7"
          />
          {/* Right wing */}
          <path
            d="M12 12c2-3 6-4 7-1s-1 5-4 5c-1.5 0-2.5-1-3-2"
            fill="#7C4DFF"
          />
          <path
            d="M12 12c1-2 3-3 4-1s0 3-2 3"
            fill="#B388FF"
            opacity="0.7"
          />
          {/* Body */}
          <ellipse cx="12" cy="14" rx="1" ry="4" fill="#4A148C" />
          {/* Antennae */}
          <path
            d="M11 10c-1-2-2-3-3-3M13 10c1-2 2-3 3-3"
            fill="none"
            stroke="#4A148C"
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Antenna tips */}
          <circle cx="8" cy="7" r="0.8" fill="#E040FB" />
          <circle cx="16" cy="7" r="0.8" fill="#7C4DFF" />
        </Svg>
      );

    case "flower":
      return (
        <Svg className={className} style={style} title={title ?? "Blomma"}>
          {/* Petals - pink/red */}
          <ellipse cx="12" cy="6" rx="2.5" ry="4" fill="#FF69B4" />
          <ellipse cx="12" cy="6" rx="2.5" ry="4" fill="#FF1493" transform="rotate(72 12 10)" />
          <ellipse cx="12" cy="6" rx="2.5" ry="4" fill="#FF69B4" transform="rotate(144 12 10)" />
          <ellipse cx="12" cy="6" rx="2.5" ry="4" fill="#FF1493" transform="rotate(216 12 10)" />
          <ellipse cx="12" cy="6" rx="2.5" ry="4" fill="#FF69B4" transform="rotate(288 12 10)" />
          {/* Center */}
          <circle cx="12" cy="10" r="2.5" fill="#FFD700" />
          <circle cx="12" cy="10" r="1.5" fill="#FFA500" />
          {/* Stem */}
          <path d="M12 13v9" stroke="#228B22" strokeWidth="2" strokeLinecap="round" />
          {/* Leaf */}
          <path d="M12 17c-2 0-4 1-4 2s2 0 4-1" fill="#32CD32" />
        </Svg>
      );

    case "heart":
      return (
        <Svg className={className} style={style} title={title ?? "Hjärta"}>
          {/* Red heart fill */}
          <path
            d="M12 21s-8-5-10-10c-1.5-4 1-7.5 5-7.5 2 0 3.8 1.2 5 3 1.2-1.8 3-3 5-3 4 0 6.5 3.5 5 7.5-2 5-10 10-10 10z"
            fill="#FF4081"
          />
          {/* Shine highlight */}
          <path
            d="M7 6c1.5-1 3 0 3.5 1.5"
            fill="none"
            stroke="#FF80AB"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.8"
          />
        </Svg>
      );

    case "cupcake":
      return (
        <Svg className={className} style={style} title={title ?? "Cupcake"}>
          {/* Wrapper/cup */}
          <path d="M7 12h10l-1.5 9h-7L7 12z" fill="#8B4513" />
          <path d="M7.5 12h9l-.3 2h-8.4l-.3-2z" fill="#A0522D" />
          {/* Frosting swirl */}
          <path
            d="M8 12c0-2 1.5-3.5 4-3.5s4 1.5 4 3.5"
            fill="#FFB6C1"
          />
          <path
            d="M9 11c0-1.5 1.2-2.5 3-2.5s3 1 3 2.5"
            fill="#FFC0CB"
          />
          <ellipse cx="12" cy="9" rx="2.5" ry="1.5" fill="#FFE4E1" />
          {/* Cherry on top */}
          <circle cx="12" cy="5.5" r="2" fill="#DC143C" />
          <circle cx="11.2" cy="4.8" r="0.5" fill="#FF6B6B" opacity="0.8" />
          {/* Stem */}
          <path d="M12 3.5c0.5-1 1.5-1.5 2-1" stroke="#228B22" strokeWidth="0.8" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "lollipop":
      return (
        <Svg className={className} style={style} title={title ?? "Klubba"}>
          {/* Lollipop head with swirl colors */}
          <circle cx="10" cy="9" r="6" fill="#FF69B4" />
          {/* Swirl pattern */}
          <path
            d="M10 3c3.3 0 6 2.7 6 6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10 5c2.2 0 4 1.8 4 4"
            fill="none"
            stroke="#9C27B0"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10 7c1.1 0 2 0.9 2 2"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Stick */}
          <path
            d="M14 13L21 20"
            stroke="#DEB887"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "gamepad":
      return (
        <Svg className={className} style={style} title={title ?? "Spel"}>
          {/* Controller body */}
          <path
            d="M6 10h12c2.2 0 4 1.8 4 4s-1.8 4-4 4H6c-2.2 0-4-1.8-4-4s1.8-4 4-4z"
            fill="#5C6BC0"
          />
          {/* Grip shadows */}
          <path
            d="M4 14c0 1.5 0.8 2.8 2 3.5V10.5c-1.2.7-2 2-2 3.5zM20 14c0-1.5-.8-2.8-2-3.5v7c1.2-.7 2-2 2-3.5z"
            fill="#3F51B5"
          />
          {/* D-pad */}
          <path d="M7 13h2v4H7zM6 14h4v2H6z" fill="#FFFFFF" />
          {/* Buttons */}
          <circle cx="16" cy="13" r="1.2" fill="#FF5252" />
          <circle cx="18" cy="15" r="1.2" fill="#69F0AE" />
          <circle cx="16" cy="17" r="1.2" fill="#448AFF" />
          <circle cx="14" cy="15" r="1.2" fill="#FFEB3B" />
        </Svg>
      );

    case "target":
      return (
        <Svg className={className} style={style} title={title ?? "Mål"}>
          {/* Outer ring - red */}
          <circle cx="12" cy="12" r="9" fill="#FF5252" />
          {/* White ring */}
          <circle cx="12" cy="12" r="7" fill="#FFFFFF" />
          {/* Red ring */}
          <circle cx="12" cy="12" r="5" fill="#FF5252" />
          {/* White ring */}
          <circle cx="12" cy="12" r="3" fill="#FFFFFF" />
          {/* Bullseye - red */}
          <circle cx="12" cy="12" r="1.5" fill="#FF5252" />
        </Svg>
      );

    case "carousel":
      return (
        <Svg className={className} style={style} title={title ?? "Karusell"}>
          {/* Top canopy */}
          <path d="M4 9c2-4 12-4 16 0" fill="#FFD54F" stroke="#FFA000" strokeWidth="1" />
          {/* Canopy stripes */}
          <path d="M6 9c1-2 3-3 6-3" stroke="#FF5252" strokeWidth="1.5" fill="none" />
          <path d="M12 6c3 0 5 1 6 3" stroke="#4FC3F7" strokeWidth="1.5" fill="none" />
          {/* Center pole and top */}
          <path d="M12 2v18" stroke="#E0E0E0" strokeWidth="1.5" />
          <polygon points="12,2 14,5 10,5" fill="#FFD54F" stroke="#FFA000" strokeWidth="0.5" />
          {/* Horses/poles */}
          <path d="M7 9v8" stroke="#FF80AB" strokeWidth="2" strokeLinecap="round" />
          <path d="M17 9v8" stroke="#80D8FF" strokeWidth="2" strokeLinecap="round" />
          {/* Base platform */}
          <ellipse cx="12" cy="18" rx="9" ry="2" fill="#8D6E63" />
          <ellipse cx="12" cy="17.5" rx="8" ry="1.5" fill="#A1887F" />
          {/* Horse shapes */}
          <circle cx="7" cy="12" r="1.5" fill="#FF80AB" />
          <circle cx="17" cy="13" r="1.5" fill="#80D8FF" />
        </Svg>
      );

    case "football":
      return (
        <Svg className={className} style={style} title={title ?? "Fotboll"}>
          {/* Ball */}
          <circle cx="12" cy="12" r="9" fill="#FFFFFF" stroke="#333333" strokeWidth="1" />
          {/* Pentagon pattern */}
          <path
            d="M12 5l3.5 2.5v5L12 15l-3.5-2.5v-5L12 5z"
            fill="#333333"
          />
          <path
            d="M12 5l-3.5 2.5L5 6M12 5l3.5 2.5L19 6"
            stroke="#333333"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M8.5 12.5L5 14M15.5 12.5L19 14"
            stroke="#333333"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M12 15l-2 4M12 15l2 4"
            stroke="#333333"
            strokeWidth="1"
            fill="none"
          />
        </Svg>
      );

    case "basketball":
      return (
        <Svg className={className} style={style} title={title ?? "Basket"}>
          {/* Ball */}
          <circle cx="12" cy="12" r="9" fill="#FF6D00" stroke="#E65100" strokeWidth="1" />
          {/* Lines */}
          <path d="M3 12h18" stroke="#333333" strokeWidth="1.2" />
          <path d="M12 3v18" stroke="#333333" strokeWidth="1.2" />
          <path
            d="M5.5 5.5c3 3 3 9.5 0 13"
            stroke="#333333"
            strokeWidth="1.2"
            fill="none"
          />
          <path
            d="M18.5 5.5c-3 3-3 9.5 0 13"
            stroke="#333333"
            strokeWidth="1.2"
            fill="none"
          />
        </Svg>
      );

    case "tennis":
      return (
        <Svg className={className} style={style} title={title ?? "Tennis"}>
          {/* Ball */}
          <circle cx="12" cy="12" r="8" fill="#CCFF00" stroke="#9ACD32" strokeWidth="1" />
          {/* Seam lines */}
          <path
            d="M6 5c2 3 2 9 0 14"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M18 5c-2 3-2 9 0 14"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "bicycle":
      return (
        <Svg className={className} style={style} title={title ?? "Cykel"}>
          {/* Wheels */}
          <circle cx="6" cy="16" r="4" fill="none" stroke="#333333" strokeWidth="1.5" />
          <circle cx="18" cy="16" r="4" fill="none" stroke="#333333" strokeWidth="1.5" />
          {/* Wheel centers */}
          <circle cx="6" cy="16" r="1" fill="#333333" />
          <circle cx="18" cy="16" r="1" fill="#333333" />
          {/* Frame */}
          <path
            d="M6 16l6-6 6 6M12 10v6M12 10l3-4h3"
            stroke="#E53935"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Seat */}
          <path d="M11 10l1-2h2" stroke="#333333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          {/* Handlebar */}
          <path d="M14 6h4" stroke="#333333" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    case "swimming":
      return (
        <Svg className={className} style={style} title={title ?? "Simning"}>
          {/* Water waves */}
          <path
            d="M2 18c2-1 3 1 5 0s3-1 5 0 3 1 5 0 3-1 5 0"
            stroke="#2196F3"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M2 22c2-1 3 1 5 0s3-1 5 0 3 1 5 0 3-1 5 0"
            stroke="#64B5F6"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          {/* Swimmer */}
          <circle cx="8" cy="10" r="2.5" fill="#FFCC80" />
          {/* Body */}
          <path
            d="M10 11l8 2"
            stroke="#FFCC80"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Arms */}
          <path
            d="M12 10l-2-4M16 12l3-3"
            stroke="#FFCC80"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Goggles */}
          <ellipse cx="7" cy="9.5" rx="1.5" ry="1" fill="#29B6F6" />
          <path d="M5.5 9.5h-1" stroke="#333" strokeWidth="0.8" />
        </Svg>
      );

    case "skateboard":
      return (
        <Svg className={className} style={style} title={title ?? "Skateboard"}>
          {/* Board */}
          <path
            d="M4 14c0-1 1-2 3-2h10c2 0 3 1 3 2s-1 2-3 2H7c-2 0-3-1-3-2z"
            fill="#8D6E63"
          />
          {/* Board top design */}
          <path
            d="M6 13h12"
            stroke="#FF5722"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M7 14.5h10"
            stroke="#4CAF50"
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Wheels */}
          <circle cx="7" cy="17" r="1.5" fill="#333333" />
          <circle cx="17" cy="17" r="1.5" fill="#333333" />
          {/* Wheel shine */}
          <circle cx="6.5" cy="16.5" r="0.4" fill="#666666" />
          <circle cx="16.5" cy="16.5" r="0.4" fill="#666666" />
          {/* Trucks */}
          <path d="M6 16h2M16 16h2" stroke="#9E9E9E" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    // === VINTER IKONER ===
    case "snowflake":
      return (
        <Svg className={className} style={style} title={title ?? "Snöflinga"}>
          <path d="M12 2v20M2 12h20" stroke="#87CEEB" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 2l-2 3M12 2l2 3M12 22l-2-3M12 22l2-3" stroke="#87CEEB" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M2 12l3 2M2 12l3-2M22 12l-3 2M22 12l-3-2" stroke="#87CEEB" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M5.64 5.64l12.72 12.72M18.36 5.64L5.64 18.36" stroke="#B0E0E6" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M5.64 5.64l2.12 1M5.64 5.64l1 2.12" stroke="#B0E0E6" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M18.36 5.64l-2.12 1M18.36 5.64l-1 2.12" stroke="#B0E0E6" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill="#E0FFFF" />
        </Svg>
      );

    case "snowman":
      return (
        <Svg className={className} style={style} title={title ?? "Snögubbe"}>
          <circle cx="12" cy="17" r="5" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="1" />
          <circle cx="12" cy="9" r="4" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="1" />
          <circle cx="12" cy="3" r="2.5" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="1" />
          <circle cx="11" cy="2.5" r="0.5" fill="#333" />
          <circle cx="13" cy="2.5" r="0.5" fill="#333" />
          <path d="M11 4c0.5 0.3 1.5 0.3 2 0" stroke="#FF6B00" strokeWidth="1" fill="none" />
          <path d="M12 3l1.5-1" stroke="#FF6B00" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="8" r="0.6" fill="#333" />
          <circle cx="12" cy="10" r="0.6" fill="#333" />
          <circle cx="12" cy="15" r="0.6" fill="#333" />
          <circle cx="12" cy="17" r="0.6" fill="#333" />
          <circle cx="12" cy="19" r="0.6" fill="#333" />
          <path d="M8 6h8" stroke="#E53935" strokeWidth="2" strokeLinecap="round" />
          <path d="M7 6l-2-2M17 6l2-2" stroke="#8B4513" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    case "mittens":
      return (
        <Svg className={className} style={style} title={title ?? "Vantar"}>
          <path d="M6 8c-2 0-3 1-3 3v6c0 2 1 3 3 3h2c1 0 2-1 2-2V9c0-1-1-2-2-2H6z" fill="#E53935" />
          <path d="M5 8V6c0-1 0.5-2 1.5-2" stroke="#E53935" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M4 11h5" stroke="#FFCDD2" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M18 8c2 0 3 1 3 3v6c0 2-1 3-3 3h-2c-1 0-2-1-2-2V9c0-1 1-2 2-2h2z" fill="#1E88E5" />
          <path d="M19 8V6c0-1-0.5-2-1.5-2" stroke="#1E88E5" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M15 11h5" stroke="#BBDEFB" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    case "sled":
      return (
        <Svg className={className} style={style} title={title ?? "Kälke"}>
          <path d="M4 16c0 2 2 3 4 3h8c2 0 4-1 4-3" stroke="#8B4513" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M6 16V10c0-1 1-2 2-2h8c1 0 2 1 2 2v6" stroke="#D32F2F" strokeWidth="2" fill="none" />
          <path d="M8 8v8M12 8v8M16 8v8" stroke="#EF5350" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="5" cy="19" rx="1.5" ry="1" fill="#FFD700" />
          <ellipse cx="19" cy="19" rx="1.5" ry="1" fill="#FFD700" />
          <path d="M3 19h18" stroke="#A0A0A0" strokeWidth="1" strokeLinecap="round" />
        </Svg>
      );

    case "hotcocoa":
      return (
        <Svg className={className} style={style} title={title ?? "Varm choklad"}>
          <path d="M5 8h10v10c0 2-2 3-5 3s-5-1-5-3V8z" fill="#8B4513" />
          <path d="M6 9h8v3c0 1-1 2-4 2s-4-1-4-2V9z" fill="#D2691E" />
          <circle cx="8" cy="11" r="1.5" fill="#FFFFFF" />
          <circle cx="11" cy="10" r="1.2" fill="#FFFFFF" />
          <circle cx="9.5" cy="12.5" r="1" fill="#FFFFFF" />
          <path d="M15 10c2 0 3 1 3 2.5s-1 2.5-3 2.5" stroke="#8B4513" strokeWidth="2" fill="none" />
          <path d="M7 5c0.5-1.5 0-2.5 0.5-3M10 5c0.5-1.5 0-2.5 0.5-3M13 5c0.5-1.5 0-2.5 0.5-3" stroke="#AAAAAA" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        </Svg>
      );

    // === VÅR IKONER ===
    case "rainbow":
      return (
        <Svg className={className} style={style} title={title ?? "Regnbåge"}>
          <path d="M2 18c0-8 4-12 10-12s10 4 10 12" stroke="#FF0000" strokeWidth="2" fill="none" />
          <path d="M4 18c0-6 3-10 8-10s8 4 8 10" stroke="#FF8C00" strokeWidth="2" fill="none" />
          <path d="M6 18c0-5 2.5-8 6-8s6 3 6 8" stroke="#FFFF00" strokeWidth="2" fill="none" />
          <path d="M8 18c0-3 1.5-6 4-6s4 3 4 6" stroke="#00FF00" strokeWidth="2" fill="none" />
          <path d="M10 18c0-2 0.8-4 2-4s2 2 2 4" stroke="#0000FF" strokeWidth="2" fill="none" />
        </Svg>
      );

    case "bee":
      return (
        <Svg className={className} style={style} title={title ?? "Bi"}>
          <ellipse cx="12" cy="13" rx="5" ry="4" fill="#FFD700" />
          <path d="M9 11h6M9 13h6M9 15h6" stroke="#333333" strokeWidth="1.5" />
          <circle cx="12" cy="8" r="3" fill="#FFD700" />
          <circle cx="10.5" cy="7.5" r="1" fill="#333333" />
          <circle cx="13.5" cy="7.5" r="1" fill="#333333" />
          <path d="M11 5l-1-2M13 5l1-2" stroke="#333333" strokeWidth="1" strokeLinecap="round" />
          <ellipse cx="7" cy="10" rx="3" ry="2" fill="#FFFFFF" opacity="0.8" transform="rotate(-30 7 10)" />
          <ellipse cx="17" cy="10" rx="3" ry="2" fill="#FFFFFF" opacity="0.8" transform="rotate(30 17 10)" />
          <path d="M12 17l0.5 2" stroke="#333333" strokeWidth="1" strokeLinecap="round" />
        </Svg>
      );

    case "tulip":
      return (
        <Svg className={className} style={style} title={title ?? "Tulpan"}>
          <path d="M12 10c-3-4-6-2-6 1 0 2 2 4 6 4" fill="#FF4081" />
          <path d="M12 10c3-4 6-2 6 1 0 2-2 4-6 4" fill="#E91E63" />
          <path d="M12 6c-1-2 0-4 0-4s1 2 0 4" fill="#F8BBD9" />
          <path d="M12 14v8" stroke="#4CAF50" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 18c-3 0-4 1-5 2" stroke="#66BB6A" strokeWidth="2" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "chick":
      return (
        <Svg className={className} style={style} title={title ?? "Kyckling"}>
          <ellipse cx="12" cy="14" rx="6" ry="5" fill="#FFEB3B" />
          <circle cx="12" cy="7" r="4" fill="#FFEB3B" />
          <circle cx="10.5" cy="6.5" r="1" fill="#333333" />
          <circle cx="13.5" cy="6.5" r="1" fill="#333333" />
          <path d="M12 8l1.5 1.5-1.5 0.5-1.5-0.5 1.5-1.5z" fill="#FF8C00" />
          <path d="M10 3c0-1 1-2 2-2s2 1 2 2" stroke="#FFEB3B" strokeWidth="2" fill="none" />
          <path d="M7 18l-1 2M17 18l1 2" stroke="#FF8C00" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="8" cy="13" rx="2" ry="3" fill="#FFF59D" />
          <ellipse cx="16" cy="13" rx="2" ry="3" fill="#FFF59D" />
        </Svg>
      );

    // === SOMMAR IKONER ===
    case "sun":
      return (
        <Svg className={className} style={style} title={title ?? "Sol"}>
          <circle cx="12" cy="12" r="5" fill="#FFD700" />
          <circle cx="12" cy="12" r="3.5" fill="#FFEB3B" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
          <path d="M5.64 5.64l2.83 2.83M15.54 15.54l2.83 2.83M5.64 18.36l2.83-2.83M15.54 8.46l2.83-2.83" stroke="#FFB300" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case "icecream":
      return (
        <Svg className={className} style={style} title={title ?? "Glass"}>
          <path d="M8 11l4 11 4-11" fill="#DEB887" />
          <path d="M8 11l4 11 4-11" stroke="#D2691E" strokeWidth="0.5" fill="none" />
          <circle cx="12" cy="8" r="5" fill="#FFB6C1" />
          <circle cx="8" cy="6" r="3" fill="#87CEEB" />
          <circle cx="16" cy="6" r="3" fill="#98FB98" />
          <circle cx="12" cy="4" r="2.5" fill="#DDA0DD" />
          <circle cx="10" cy="7" r="0.8" fill="#8B4513" />
          <circle cx="14" cy="5" r="0.6" fill="#8B4513" />
          <circle cx="12" cy="9" r="0.7" fill="#8B4513" />
        </Svg>
      );

    case "beachball":
      return (
        <Svg className={className} style={style} title={title ?? "Badboll"}>
          <circle cx="12" cy="12" r="9" fill="#FFFFFF" />
          <path d="M12 3a9 9 0 0 1 0 18" fill="#FF4081" />
          <path d="M12 3c-2 3-2 6 0 9s2 6 0 9" fill="#2196F3" />
          <path d="M3 12a9 9 0 0 1 18 0" fill="none" stroke="#FFEB3B" strokeWidth="3" />
          <circle cx="12" cy="12" r="9" fill="none" stroke="#333" strokeWidth="0.5" />
        </Svg>
      );

    case "sunglasses":
      return (
        <Svg className={className} style={style} title={title ?? "Solglasögon"}>
          <ellipse cx="7" cy="12" rx="5" ry="4" fill="#1A237E" />
          <ellipse cx="17" cy="12" rx="5" ry="4" fill="#1A237E" />
          <path d="M12 12c-0.5-1-1-1.5-2-1.5M12 12c0.5-1 1-1.5 2-1.5" stroke="#333" strokeWidth="1.5" fill="none" />
          <path d="M2 11l0.5-3c0.3-1 1-1.5 2-1.5h3M22 11l-0.5-3c-0.3-1-1-1.5-2-1.5h-3" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <ellipse cx="7" cy="11" rx="2" ry="1.5" fill="#3949AB" opacity="0.5" />
          <ellipse cx="17" cy="11" rx="2" ry="1.5" fill="#3949AB" opacity="0.5" />
        </Svg>
      );

    case "watermelon":
      return (
        <Svg className={className} style={style} title={title ?? "Vattenmelon"}>
          <path d="M4 16a10 10 0 0 1 16 0z" fill="#4CAF50" />
          <path d="M5 16a9 9 0 0 1 14 0z" fill="#81C784" />
          <path d="M6 16a8 8 0 0 1 12 0z" fill="#EF5350" />
          <ellipse cx="9" cy="13" rx="0.8" ry="1.2" fill="#333" />
          <ellipse cx="12" cy="12" rx="0.8" ry="1.2" fill="#333" />
          <ellipse cx="15" cy="13" rx="0.8" ry="1.2" fill="#333" />
          <ellipse cx="10.5" cy="15" rx="0.6" ry="1" fill="#333" />
          <ellipse cx="13.5" cy="15" rx="0.6" ry="1" fill="#333" />
        </Svg>
      );

    // === HÖST IKONER ===
    case "leaf":
      return (
        <Svg className={className} style={style} title={title ?? "Löv"}>
          <path d="M12 22V12" stroke="#8B4513" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 12C8 12 4 8 4 4c4 0 8 4 8 8" fill="#FF8C00" />
          <path d="M12 12c4 0 8-4 8-8-4 0-8 4-8 8" fill="#FF5722" />
          <path d="M12 12c-2 0-4-2-4-4" stroke="#FFB74D" strokeWidth="1" fill="none" />
          <path d="M12 12c2 0 4-2 4-4" stroke="#FF8A65" strokeWidth="1" fill="none" />
        </Svg>
      );

    case "pumpkin":
      return (
        <Svg className={className} style={style} title={title ?? "Pumpa"}>
          <ellipse cx="12" cy="14" rx="8" ry="6" fill="#FF8C00" />
          <ellipse cx="8" cy="14" rx="3" ry="5" fill="#FFA726" />
          <ellipse cx="16" cy="14" rx="3" ry="5" fill="#FB8C00" />
          <ellipse cx="12" cy="14" rx="2" ry="5" fill="#FFB74D" />
          <path d="M12 8c0-2 1-4 2-5" stroke="#4CAF50" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M12 8c-2 0-3-1-4-1" stroke="#66BB6A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "mushroom":
      return (
        <Svg className={className} style={style} title={title ?? "Svamp"}>
          <path d="M6 12h12c0-5-3-8-6-8s-6 3-6 8z" fill="#D32F2F" />
          <circle cx="9" cy="8" r="1.5" fill="#FFFFFF" />
          <circle cx="14" cy="7" r="1.2" fill="#FFFFFF" />
          <circle cx="11" cy="10" r="1" fill="#FFFFFF" />
          <path d="M8 12v6c0 1 1.5 2 4 2s4-1 4-2v-6" fill="#FFF8E1" />
          <path d="M9 14c0 1 1.3 1 3 1s3 0 3-1" stroke="#D7CCC8" strokeWidth="0.8" fill="none" />
        </Svg>
      );

    case "acorn":
      return (
        <Svg className={className} style={style} title={title ?? "Ekollon"}>
          <ellipse cx="12" cy="15" rx="5" ry="6" fill="#8B4513" />
          <path d="M12 21c0 0-3-2-3-6s1.5-5 3-5 3 1 3 5-3 6-3 6z" fill="#A0522D" />
          <path d="M7 10c0-2 2-4 5-4s5 2 5 4c0 1-1 2-5 2s-5-1-5-2z" fill="#5D4037" />
          <path d="M8 9c0-1 1.5-2 4-2s4 1 4 2" fill="#795548" />
          <path d="M12 6V3" stroke="#5D4037" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case "umbrella":
      return (
        <Svg className={className} style={style} title={title ?? "Paraply"}>
          <path d="M4 12c0-6 3.5-9 8-9s8 3 8 9" fill="#E91E63" />
          <path d="M8 12c0-4 1.5-6 4-6" fill="#F48FB1" />
          <path d="M12 12V20c0 1-1 2-2 2" stroke="#5D4037" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M4 12h16" stroke="#AD1457" strokeWidth="1" />
        </Svg>
      );

    default:
      return null;
  }
}
