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
    // ═══════════════════════════════════════════════════════════
    // KLASSISKA IKONER
    // ═══════════════════════════════════════════════════════════
    
    case "star":
      return (
        <Svg className={className} style={style} title={title ?? "Stjärna"}>
          <defs>
            <linearGradient id="starG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF176" />
              <stop offset="50%" stopColor="#FFD600" />
              <stop offset="100%" stopColor="#FF8F00" />
            </linearGradient>
          </defs>
          <path
            d="M12 1l3.09 6.26L22 8.27l-5 4.87 1.18 6.88L12 16.77l-6.18 3.25L7 13.14 2 8.27l6.91-1.01L12 1z"
            fill="url(#starG)"
            stroke="#F57C00"
            strokeWidth="0.8"
          />
          <path d="M12 4l1.5 3 3.3.5-2.4 2.3.6 3.3L12 11.5" fill="#FFFDE7" opacity="0.5" />
        </Svg>
      );

    case "sparkle":
      return (
        <Svg className={className} style={style} title={title ?? "Glitter"}>
          <defs>
            <linearGradient id="sparkG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#FFF176" />
              <stop offset="100%" stopColor="#FFD600" />
            </linearGradient>
          </defs>
          {/* STOR tydlig 4-uddig stjärna */}
          <path d="M12 0 L14 9 L24 12 L14 15 L12 24 L10 15 L0 12 L10 9 Z" fill="url(#sparkG)" stroke="#FFB300" strokeWidth="1.5" />
          {/* Stor vit kärna */}
          <circle cx="12" cy="12" r="4" fill="#FFFFFF" />
          {/* Extra strålar för mer glitter-känsla */}
          <path d="M12 2l1 5M12 22l-1-5M2 12l5 1M22 12l-5-1" stroke="#FFF59D" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case "balloon":
      return (
        <Svg className={className} style={style} title={title ?? "Ballong"}>
          <defs>
            <radialGradient id="balloonG" cx="30%" cy="25%" r="60%">
              <stop offset="0%" stopColor="#FF8A80" />
              <stop offset="100%" stopColor="#D32F2F" />
            </radialGradient>
          </defs>
          {/* Ballong */}
          <ellipse cx="12" cy="9" rx="7" ry="8" fill="url(#balloonG)" />
          {/* Glans */}
          <ellipse cx="9" cy="6" rx="2.5" ry="3" fill="#FFFFFF" opacity="0.4" />
          {/* Knut */}
          <path d="M10 16.5L12 18l2-1.5" fill="#B71C1C" stroke="#B71C1C" strokeWidth="1" />
          {/* Snöre */}
          <path d="M12 18C11 20 10 21 11 23" stroke="#757575" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "kite":
      return (
        <Svg className={className} style={style} title={title ?? "Drake"}>
          {/* Drake kropp */}
          <path d="M12 1l8 10-8 10-8-10 8-10z" fill="#FF7043" stroke="#E64A19" strokeWidth="0.8" />
          <path d="M12 1l8 10-8 10" fill="#26C6DA" stroke="#00ACC1" strokeWidth="0.5" />
          {/* Kors */}
          <path d="M4 11h16M12 1v20" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.6" />
          {/* Svans */}
          <path d="M12 21c-1 1.5-2 2-1.5 3" stroke="#FFCA28" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="11" cy="23" r="1.2" fill="#FF7043" />
        </Svg>
      );

    case "butterfly":
      return (
        <Svg className={className} style={style} title={title ?? "Fjäril"}>
          <defs>
            <linearGradient id="wingL" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF4081" />
              <stop offset="100%" stopColor="#7B1FA2" />
            </linearGradient>
            <linearGradient id="wingR" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E040FB" />
              <stop offset="100%" stopColor="#4A148C" />
            </linearGradient>
          </defs>
          {/* STORA tydliga vingar - vänster */}
          <ellipse cx="5" cy="10" rx="5" ry="7" fill="url(#wingL)" stroke="#880E4F" strokeWidth="1.5" />
          <ellipse cx="4" cy="18" rx="4" ry="5" fill="url(#wingL)" stroke="#880E4F" strokeWidth="1" />
          <circle cx="5" cy="8" r="2.5" fill="#FCE4EC" opacity="0.8" />
          {/* STORA tydliga vingar - höger */}
          <ellipse cx="19" cy="10" rx="5" ry="7" fill="url(#wingR)" stroke="#4A148C" strokeWidth="1.5" />
          <ellipse cx="20" cy="18" rx="4" ry="5" fill="url(#wingR)" stroke="#4A148C" strokeWidth="1" />
          <circle cx="19" cy="8" r="2.5" fill="#E1BEE7" opacity="0.8" />
          {/* TJOCK kropp */}
          <ellipse cx="12" cy="12" rx="2.5" ry="10" fill="#4A148C" stroke="#311B92" strokeWidth="1" />
          {/* TJOCKA antenner */}
          <path d="M10 3c-2-2-3-3-4-3" stroke="#4A148C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M14 3c2-2 3-3 4-3" stroke="#4A148C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="6" cy="0" r="1.5" fill="#FF4081" />
          <circle cx="18" cy="0" r="1.5" fill="#E040FB" />
        </Svg>
      );

    case "flower":
      return (
        <Svg className={className} style={style} title={title ?? "Blomma"}>
          <defs>
            <linearGradient id="petalG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF80AB" />
              <stop offset="100%" stopColor="#E91E63" />
            </linearGradient>
          </defs>
          {/* Kronblad */}
          <ellipse cx="12" cy="5" rx="3" ry="5" fill="url(#petalG)" />
          <ellipse cx="12" cy="5" rx="3" ry="5" fill="url(#petalG)" transform="rotate(72 12 10)" />
          <ellipse cx="12" cy="5" rx="3" ry="5" fill="url(#petalG)" transform="rotate(144 12 10)" />
          <ellipse cx="12" cy="5" rx="3" ry="5" fill="url(#petalG)" transform="rotate(216 12 10)" />
          <ellipse cx="12" cy="5" rx="3" ry="5" fill="url(#petalG)" transform="rotate(288 12 10)" />
          {/* Mitt */}
          <circle cx="12" cy="10" r="3.5" fill="#FFD600" stroke="#FF8F00" strokeWidth="1" />
          <circle cx="11" cy="9" r="1" fill="#FFFFFF" opacity="0.5" />
          {/* Stjälk */}
          <path d="M12 14v9" stroke="#43A047" strokeWidth="3" strokeLinecap="round" />
          {/* Blad */}
          <ellipse cx="8" cy="19" rx="3" ry="1.5" fill="#66BB6A" transform="rotate(-30 8 19)" />
        </Svg>
      );

    case "heart":
      return (
        <Svg className={className} style={style} title={title ?? "Hjärta"}>
          <defs>
            <linearGradient id="heartG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF8A80" />
              <stop offset="50%" stopColor="#FF5252" />
              <stop offset="100%" stopColor="#D50000" />
            </linearGradient>
          </defs>
          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill="url(#heartG)"
          />
          {/* Glans */}
          <ellipse cx="7.5" cy="7" rx="2" ry="2.5" fill="#FFFFFF" opacity="0.4" />
        </Svg>
      );

    case "cupcake":
      return (
        <Svg className={className} style={style} title={title ?? "Cupcake"}>
          <defs>
            <linearGradient id="frostG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F8BBD0" />
              <stop offset="100%" stopColor="#EC407A" />
            </linearGradient>
          </defs>
          {/* Form */}
          <path d="M5 13h14l-2 10H7l-2-10z" fill="#8D6E63" stroke="#5D4037" strokeWidth="0.5" />
          <path d="M6 14h12" stroke="#A1887F" strokeWidth="1.5" />
          <path d="M6.5 16h11M7 18h10" stroke="#6D4C41" strokeWidth="0.5" opacity="0.3" />
          {/* Frosting */}
          <ellipse cx="12" cy="10" rx="7" ry="4" fill="url(#frostG)" />
          <ellipse cx="12" cy="8" rx="5" ry="2.5" fill="#FCE4EC" />
          {/* Körsbär */}
          <circle cx="12" cy="4" r="3" fill="#E53935" stroke="#C62828" strokeWidth="0.5" />
          <ellipse cx="11" cy="3" rx="1" ry="0.7" fill="#FFFFFF" opacity="0.5" />
          {/* Stjälk */}
          <path d="M12 1c1-0.5 2-0.3 2.5 0" stroke="#43A047" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "lollipop":
      return (
        <Svg className={className} style={style} title={title ?? "Klubba"}>
          <defs>
            <linearGradient id="lolliG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F48FB1" />
              <stop offset="50%" stopColor="#EC407A" />
              <stop offset="100%" stopColor="#AD1457" />
            </linearGradient>
          </defs>
          {/* Klubba */}
          <circle cx="10" cy="9" r="8" fill="url(#lolliG)" />
          {/* Spiral */}
          <path d="M10 1a8 8 0 0 1 8 8" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M10 4a5 5 0 0 1 5 5" stroke="#7B1FA2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M10 7a2 2 0 0 1 2 2" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Glans */}
          <circle cx="7" cy="6" r="2" fill="#FFFFFF" opacity="0.4" />
          {/* Pinne */}
          <path d="M16 15l6 7" stroke="#DEB887" strokeWidth="4" strokeLinecap="round" />
          <path d="M16.5 15.5l5.5 6.5" stroke="#D2B48C" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case "gamepad":
      return (
        <Svg className={className} style={style} title={title ?? "Spel"}>
          <defs>
            <linearGradient id="padG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7E57C2" />
              <stop offset="100%" stopColor="#4527A0" />
            </linearGradient>
          </defs>
          {/* Kontroll */}
          <path d="M4 9h16c2.5 0 4 2 4 5s-1.5 5-4 5H4c-2.5 0-4-2-4-5s1.5-5 4-5z" fill="url(#padG)" stroke="#311B92" strokeWidth="0.5" />
          {/* D-pad */}
          <rect x="5" y="12.5" width="5" height="2" rx="0.5" fill="#FFFFFF" />
          <rect x="6.5" y="11" width="2" height="5" rx="0.5" fill="#FFFFFF" />
          {/* Knappar */}
          <circle cx="16" cy="12" r="1.5" fill="#EF5350" stroke="#C62828" strokeWidth="0.5" />
          <circle cx="19" cy="14" r="1.5" fill="#66BB6A" stroke="#388E3C" strokeWidth="0.5" />
          <circle cx="16" cy="16" r="1.5" fill="#42A5F5" stroke="#1976D2" strokeWidth="0.5" />
          <circle cx="13" cy="14" r="1.5" fill="#FFEE58" stroke="#F9A825" strokeWidth="0.5" />
        </Svg>
      );

    case "target":
      return (
        <Svg className={className} style={style} title={title ?? "Mål"}>
          <circle cx="12" cy="12" r="11" fill="#EF5350" stroke="#C62828" strokeWidth="0.5" />
          <circle cx="12" cy="12" r="8" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="5.5" fill="#EF5350" />
          <circle cx="12" cy="12" r="3" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="1.2" fill="#EF5350" />
          {/* Glans */}
          <ellipse cx="8" cy="8" rx="3" ry="2" fill="#FFFFFF" opacity="0.3" transform="rotate(-45 8 8)" />
        </Svg>
      );

    case "carousel":
      return (
        <Svg className={className} style={style} title={title ?? "Karusell"}>
          <defs>
            <linearGradient id="canopyG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#FFB300" />
            </linearGradient>
          </defs>
          {/* Tak */}
          <path d="M2 10c2-6 16-6 20 0z" fill="url(#canopyG)" stroke="#FF8F00" strokeWidth="0.5" />
          {/* Ränder */}
          <path d="M4 10c1-4 6-5 8-5" stroke="#EF5350" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M12 5c2 0 7 1 8 5" stroke="#42A5F5" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Mitt */}
          <path d="M12 1v20" stroke="#BDBDBD" strokeWidth="2" />
          <polygon points="12,1 14.5,4 9.5,4" fill="#FFD600" stroke="#FF8F00" strokeWidth="0.5" />
          {/* Stolpar */}
          <path d="M6 10v9" stroke="#F48FB1" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 10v9" stroke="#4FC3F7" strokeWidth="3" strokeLinecap="round" />
          {/* Hästar */}
          <ellipse cx="6" cy="14" rx="2.5" ry="3" fill="#F48FB1" stroke="#EC407A" strokeWidth="0.5" />
          <ellipse cx="18" cy="15" rx="2.5" ry="3" fill="#4FC3F7" stroke="#03A9F4" strokeWidth="0.5" />
          {/* Plattform */}
          <ellipse cx="12" cy="20" rx="11" ry="3" fill="#8D6E63" />
          <ellipse cx="12" cy="19.5" rx="10" ry="2.5" fill="#A1887F" />
        </Svg>
      );

    // ═══════════════════════════════════════════════════════════
    // SPORT & RÖRELSE
    // ═══════════════════════════════════════════════════════════

    case "football":
      return (
        <Svg className={className} style={style} title={title ?? "Fotboll"}>
          <defs>
            <radialGradient id="fbG" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FAFAFA" />
              <stop offset="100%" stopColor="#BDBDBD" />
            </radialGradient>
          </defs>
          {/* Boll */}
          <circle cx="12" cy="12" r="11" fill="url(#fbG)" stroke="#424242" strokeWidth="0.8" />
          {/* Pentagon mönster */}
          <path d="M12 4l4 3v5l-4 3-4-3V7l4-3z" fill="#212121" />
          <path d="M12 4l-4 3-3-2M12 4l4 3 3-2" stroke="#212121" strokeWidth="1.2" fill="none" />
          <path d="M8 12l-4 2M16 12l4 2" stroke="#212121" strokeWidth="1.2" fill="none" />
          <path d="M12 15l-2.5 5M12 15l2.5 5" stroke="#212121" strokeWidth="1.2" fill="none" />
        </Svg>
      );

    case "basketball":
      return (
        <Svg className={className} style={style} title={title ?? "Basket"}>
          <defs>
            <linearGradient id="bbG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFAB40" />
              <stop offset="50%" stopColor="#FF6D00" />
              <stop offset="100%" stopColor="#E65100" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="11" fill="url(#bbG)" stroke="#BF360C" strokeWidth="0.8" />
          {/* Linjer */}
          <path d="M1 12h22" stroke="#212121" strokeWidth="1.5" />
          <path d="M12 1v22" stroke="#212121" strokeWidth="1.5" />
          <path d="M3 4c5 5 5 12 0 16" stroke="#212121" strokeWidth="1.5" fill="none" />
          <path d="M21 4c-5 5-5 12 0 16" stroke="#212121" strokeWidth="1.5" fill="none" />
          {/* Glans */}
          <ellipse cx="7" cy="7" rx="3" ry="2" fill="#FFCC80" opacity="0.4" transform="rotate(-45 7 7)" />
        </Svg>
      );

    case "tennis":
      return (
        <Svg className={className} style={style} title={title ?? "Tennis"}>
          <defs>
            <radialGradient id="tennisG" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#F4FF81" />
              <stop offset="100%" stopColor="#AEEA00" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="11" fill="url(#tennisG)" stroke="#7CB342" strokeWidth="0.8" />
          {/* Sömmar */}
          <path d="M4 3c4 5 4 14 0 18" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M20 3c-4 5-4 14 0 18" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Glans */}
          <ellipse cx="8" cy="8" rx="3" ry="2" fill="#FFFFFF" opacity="0.4" transform="rotate(-45 8 8)" />
        </Svg>
      );

    case "bicycle":
      return (
        <Svg className={className} style={style} title={title ?? "Cykel"}>
          {/* Hjul */}
          <circle cx="5" cy="17" r="5" fill="none" stroke="#424242" strokeWidth="2" />
          <circle cx="19" cy="17" r="5" fill="none" stroke="#424242" strokeWidth="2" />
          <circle cx="5" cy="17" r="1.5" fill="#616161" />
          <circle cx="19" cy="17" r="1.5" fill="#616161" />
          {/* Ram */}
          <path d="M5 17l7-8 7 8" stroke="#E53935" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 9v8" stroke="#E53935" strokeWidth="2.5" strokeLinecap="round" />
          {/* Styre */}
          <path d="M12 9l4-5h4" stroke="#E53935" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18 4h4" stroke="#424242" strokeWidth="2.5" strokeLinecap="round" />
          {/* Sadel */}
          <ellipse cx="10" cy="8" rx="3" ry="1" fill="#424242" />
        </Svg>
      );

    case "swimming":
      return (
        <Svg className={className} style={style} title={title ?? "Simning"}>
          {/* Vatten */}
          <path d="M0 17c3-2 5 1 8 0s5-2 8 0 5 2 8 0" stroke="#2196F3" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M0 22c3-1 4 0.5 7 0s4-1 7 0 4 1 7 0 4-1 7 0" stroke="#64B5F6" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Simmare - huvud */}
          <circle cx="6" cy="9" r="3.5" fill="#FFCC80" stroke="#FFB74D" strokeWidth="0.5" />
          {/* Kropp */}
          <ellipse cx="14" cy="11" rx="8" ry="3" fill="#FFCC80" />
          {/* Armar */}
          <path d="M10 9l-4-5" stroke="#FFCC80" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 10l4-4" stroke="#FFCC80" strokeWidth="3" strokeLinecap="round" />
          {/* Simglasögon */}
          <ellipse cx="4.5" cy="8.5" rx="2" ry="1.2" fill="#00BCD4" stroke="#0097A7" strokeWidth="0.5" />
          <path d="M2.5 8.5h-1" stroke="#424242" strokeWidth="1" strokeLinecap="round" />
        </Svg>
      );

    case "skateboard":
      return (
        <Svg className={className} style={style} title={title ?? "Skateboard"}>
          <defs>
            <linearGradient id="deckG" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5D4037" />
              <stop offset="50%" stopColor="#8D6E63" />
              <stop offset="100%" stopColor="#5D4037" />
            </linearGradient>
          </defs>
          {/* Bräda */}
          <path d="M2 12c0-2 2-3 5-3h10c3 0 5 1 5 3s-2 3-5 3H7c-3 0-5-1-5-3z" fill="url(#deckG)" stroke="#3E2723" strokeWidth="0.5" />
          {/* Design på brädan */}
          <path d="M5 11h14" stroke="#FF5722" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M6 13h12" stroke="#4CAF50" strokeWidth="1.5" strokeLinecap="round" />
          {/* Truckar */}
          <rect x="5" y="15" width="4" height="2" rx="0.5" fill="#9E9E9E" />
          <rect x="15" y="15" width="4" height="2" rx="0.5" fill="#9E9E9E" />
          {/* Hjul */}
          <circle cx="6" cy="19" r="2.5" fill="#212121" />
          <circle cx="18" cy="19" r="2.5" fill="#212121" />
          <circle cx="5.5" cy="18.5" r="0.8" fill="#424242" />
          <circle cx="17.5" cy="18.5" r="0.8" fill="#424242" />
        </Svg>
      );

    // ═══════════════════════════════════════════════════════════
    // VINTER
    // ═══════════════════════════════════════════════════════════

    case "snowflake":
      return (
        <Svg className={className} style={style} title={title ?? "Snöflinga"}>
          <defs>
            <linearGradient id="snowG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E3F2FD" />
              <stop offset="50%" stopColor="#90CAF9" />
              <stop offset="100%" stopColor="#42A5F5" />
            </linearGradient>
          </defs>
          {/* Huvudaxlar */}
          <path d="M12 0v24M0 12h24M3.5 3.5l17 17M20.5 3.5l-17 17" stroke="url(#snowG)" strokeWidth="2.5" strokeLinecap="round" />
          {/* Grenar */}
          <path d="M12 0l-2.5 4M12 0l2.5 4M12 24l-2.5-4M12 24l2.5-4" stroke="url(#snowG)" strokeWidth="2" strokeLinecap="round" />
          <path d="M0 12l4 2.5M0 12l4-2.5M24 12l-4 2.5M24 12l-4-2.5" stroke="url(#snowG)" strokeWidth="2" strokeLinecap="round" />
          <path d="M3.5 3.5l3 1.5M3.5 3.5l1.5 3M20.5 3.5l-3 1.5M20.5 3.5l-1.5 3" stroke="url(#snowG)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M3.5 20.5l3-1.5M3.5 20.5l1.5-3M20.5 20.5l-3-1.5M20.5 20.5l-1.5-3" stroke="url(#snowG)" strokeWidth="1.8" strokeLinecap="round" />
          {/* Mitten */}
          <circle cx="12" cy="12" r="3" fill="#E3F2FD" />
          <circle cx="12" cy="12" r="1.5" fill="#FFFFFF" />
        </Svg>
      );

    case "snowman":
      return (
        <Svg className={className} style={style} title={title ?? "Snögubbe"}>
          <defs>
            <radialGradient id="snowballG" cx="35%" cy="25%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E0E0E0" />
            </radialGradient>
          </defs>
          {/* Snöbollar */}
          <circle cx="12" cy="18" r="6" fill="url(#snowballG)" stroke="#BDBDBD" strokeWidth="0.5" />
          <circle cx="12" cy="9" r="5" fill="url(#snowballG)" stroke="#BDBDBD" strokeWidth="0.5" />
          <circle cx="12" cy="2" r="3.5" fill="url(#snowballG)" stroke="#BDBDBD" strokeWidth="0.5" />
          {/* Hatt */}
          <rect x="8.5" y="-1.5" width="7" height="3" rx="0.3" fill="#212121" />
          <rect x="6.5" y="1.5" width="11" height="2" rx="0.3" fill="#212121" />
          {/* Ansikte */}
          <circle cx="10.5" cy="1.5" r="0.8" fill="#212121" />
          <circle cx="13.5" cy="1.5" r="0.8" fill="#212121" />
          {/* Morotsnäsa */}
          <path d="M12 3l2.5 1.5-2.5 0.5" fill="#FF9800" />
          {/* Leende */}
          <path d="M10 4.5c0.8 0.5 2.2 0.5 3 0" stroke="#212121" strokeWidth="0.6" fill="none" strokeLinecap="round" />
          {/* Knappar */}
          <circle cx="12" cy="8" r="0.9" fill="#212121" />
          <circle cx="12" cy="10.5" r="0.9" fill="#212121" />
          <circle cx="12" cy="16" r="0.9" fill="#212121" />
          <circle cx="12" cy="18.5" r="0.9" fill="#212121" />
          <circle cx="12" cy="21" r="0.9" fill="#212121" />
          {/* Halsduk */}
          <path d="M7 6h10" stroke="#E53935" strokeWidth="3" strokeLinecap="round" />
          <path d="M15 6v5" stroke="#E53935" strokeWidth="2.5" strokeLinecap="round" />
          {/* Armar */}
          <path d="M7 9l-4-2" stroke="#6D4C41" strokeWidth="2" strokeLinecap="round" />
          <path d="M17 9l4-2" stroke="#6D4C41" strokeWidth="2" strokeLinecap="round" />
          <path d="M3 7l-0.7-1.2M3 7l1-0.5M21 7l0.7-1.2M21 7l-1-0.5" stroke="#6D4C41" strokeWidth="1.2" strokeLinecap="round" />
        </Svg>
      );

    case "mittens":
      return (
        <Svg className={className} style={style} title={title ?? "Vante"}>
          <defs>
            <linearGradient id="mittenG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#C62828" />
            </linearGradient>
          </defs>
          {/* EN stor tydlig vante - centrerad */}
          <path d="M6 8c0-3 2-5 6-5s6 2 6 5v11c0 3-2 5-6 5s-6-2-6-5V8z" fill="url(#mittenG)" stroke="#B71C1C" strokeWidth="1.5" />
          {/* Tumme */}
          <path d="M6 10c-2 0-4 1-4 3v3c0 2 1.5 3 4 3" fill="url(#mittenG)" stroke="#B71C1C" strokeWidth="1.5" />
          {/* Tydlig vit mudd */}
          <rect x="5" y="5" width="14" height="5" rx="2" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="0.8" />
          {/* Mudd-mönster */}
          <path d="M7 7.5h10M7 9h10" stroke="#FFCDD2" strokeWidth="1.2" strokeLinecap="round" />
          {/* Stor snöflinga dekoration */}
          <circle cx="12" cy="16" r="3" fill="#FFFFFF" opacity="0.9" />
          <path d="M12 13v6M9 16h6" stroke="#FFCDD2" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    case "sled":
      return (
        <Svg className={className} style={style} title={title ?? "Stjärnlapp"}>
          <defs>
            <linearGradient id="starSledG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E53935" />
              <stop offset="50%" stopColor="#C62828" />
              <stop offset="100%" stopColor="#B71C1C" />
            </linearGradient>
            <linearGradient id="starSledHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFCDD2" />
              <stop offset="100%" stopColor="#EF5350" />
            </linearGradient>
          </defs>
          {/* Stjärnlapp - 5-uddigt stjärnformad isbana */}
          <path 
            d="M12 1 L14.5 8 L22 9 L16.5 14 L18 22 L12 18 L6 22 L7.5 14 L2 9 L9.5 8 Z" 
            fill="url(#starSledG)" 
            stroke="#8B0000" 
            strokeWidth="0.8"
          />
          {/* Upphöjd mitt - sittyta */}
          <ellipse cx="12" cy="12" rx="4" ry="3" fill="url(#starSledHighlight)" stroke="#C62828" strokeWidth="0.5" />
          {/* Handtag/grepp på sidorna */}
          <ellipse cx="8" cy="11" rx="1.2" ry="0.8" fill="#212121" stroke="#000" strokeWidth="0.3" />
          <ellipse cx="16" cy="11" rx="1.2" ry="0.8" fill="#212121" stroke="#000" strokeWidth="0.3" />
          {/* Ribbor/textur för grepp */}
          <path d="M10 10.5 L14 10.5" stroke="#C62828" strokeWidth="0.6" strokeLinecap="round" />
          <path d="M10.5 12 L13.5 12" stroke="#C62828" strokeWidth="0.6" strokeLinecap="round" />
          <path d="M10 13.5 L14 13.5" stroke="#C62828" strokeWidth="0.6" strokeLinecap="round" />
          {/* Highlight på stjärnspetsar */}
          <path d="M12 2.5 L13 7" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M20 9.5 L16 12" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" strokeLinecap="round" />
        </Svg>
      );

    case "hotcocoa":
      return (
        <Svg className={className} style={style} title={title ?? "Varm choklad"}>
          <defs>
            <linearGradient id="mugG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#B71C1C" />
            </linearGradient>
            <linearGradient id="cocoaG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6D4C41" />
              <stop offset="100%" stopColor="#3E2723" />
            </linearGradient>
          </defs>
          {/* STOR tydlig mugg */}
          <path d="M2 6h15v14c0 2-3 4-7.5 4s-7.5-2-7.5-4V6z" fill="url(#mugG)" stroke="#8B0000" strokeWidth="1.5" />
          {/* Vit kant upptill */}
          <rect x="2" y="5" width="15" height="3" rx="1" fill="#FFCDD2" stroke="#FFEBEE" strokeWidth="0.5" />
          {/* Kakao yta */}
          <ellipse cx="9.5" cy="10" rx="6" ry="2" fill="url(#cocoaG)" />
          {/* STORA tydliga marshmallows */}
          <ellipse cx="6" cy="10" rx="3" ry="2" fill="#FFFFFF" stroke="#BDBDBD" strokeWidth="1" />
          <ellipse cx="13" cy="10" rx="3" ry="2" fill="#FFFFFF" stroke="#BDBDBD" strokeWidth="1" />
          <ellipse cx="9.5" cy="12" rx="2.5" ry="1.5" fill="#FFFFFF" stroke="#BDBDBD" strokeWidth="0.8" />
          {/* TJOCKT handtag */}
          <path d="M17 8c4 0 5 2 5 5s-1 5-5 5" stroke="#C62828" strokeWidth="4" fill="none" />
          <path d="M17 9c3 0 4 1.5 4 4s-1 4-4 4" stroke="#EF5350" strokeWidth="2" fill="none" />
          {/* TJOCK ånga */}
          <path d="M6 2c0-1 1-3 0-4" stroke="#9E9E9E" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <path d="M10 1c0-1 1-2 0-3" stroke="#9E9E9E" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          <path d="M14 2c0-1 1-3 0-4" stroke="#9E9E9E" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </Svg>
      );

    // ═══════════════════════════════════════════════════════════
    // VÅR
    // ═══════════════════════════════════════════════════════════

    case "rainbow":
      return (
        <Svg className={className} style={style} title={title ?? "Regnbåge"}>
          {/* TJOCKA regnbågsbågar för bättre synlighet */}
          <path d="M-1 22c0-12 5.5-18 13-18s13 6 13 18" stroke="#E53935" strokeWidth="4" fill="none" />
          <path d="M2 22c0-10 4-15 10-15s10 5 10 15" stroke="#FF9800" strokeWidth="4" fill="none" />
          <path d="M5 22c0-8 3-12 7-12s7 4 7 12" stroke="#FFEB3B" strokeWidth="4" fill="none" />
          <path d="M8 22c0-5 2-9 4-9s4 4 4 9" stroke="#4CAF50" strokeWidth="4" fill="none" />
          <path d="M11 22c0-2 0.5-5 1-5s1 3 1 5" stroke="#2196F3" strokeWidth="3" fill="none" />
          {/* STORA tydliga moln */}
          <ellipse cx="2" cy="21" rx="5" ry="3" fill="#ECEFF1" stroke="#B0BEC5" strokeWidth="0.5" />
          <circle cx="0" cy="19" r="3" fill="#FFFFFF" />
          <circle cx="4" cy="18" r="2.5" fill="#FFFFFF" />
          <ellipse cx="22" cy="21" rx="5" ry="3" fill="#ECEFF1" stroke="#B0BEC5" strokeWidth="0.5" />
          <circle cx="24" cy="19" r="3" fill="#FFFFFF" />
          <circle cx="20" cy="18" r="2.5" fill="#FFFFFF" />
        </Svg>
      );

    case "bee":
      return (
        <Svg className={className} style={style} title={title ?? "Bi"}>
          <defs>
            <linearGradient id="beeG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFD54F" />
              <stop offset="100%" stopColor="#FF8F00" />
            </linearGradient>
          </defs>
          {/* Stora tydliga vingar */}
          <ellipse cx="5" cy="7" rx="5" ry="4" fill="#E3F2FD" stroke="#90CAF9" strokeWidth="1" />
          <ellipse cx="19" cy="7" rx="5" ry="4" fill="#E3F2FD" stroke="#90CAF9" strokeWidth="1" />
          {/* Stor oval kropp */}
          <ellipse cx="12" cy="14" rx="8" ry="7" fill="url(#beeG)" stroke="#E65100" strokeWidth="1" />
          {/* TJOCKA svarta ränder - mycket tydliga */}
          <rect x="5" y="10" width="14" height="3" fill="#212121" />
          <rect x="5" y="15" width="14" height="3" fill="#212121" />
          {/* Stort runt huvud */}
          <circle cx="12" cy="5" r="5" fill="url(#beeG)" stroke="#E65100" strokeWidth="1" />
          {/* Stora tydliga ögon */}
          <circle cx="9" cy="4.5" r="2" fill="#212121" />
          <circle cx="15" cy="4.5" r="2" fill="#212121" />
          <circle cx="8.5" cy="4" r="0.8" fill="#FFFFFF" />
          <circle cx="14.5" cy="4" r="0.8" fill="#FFFFFF" />
          {/* Tjocka antenner */}
          <path d="M9 0l-1-2M15 0l1-2" stroke="#212121" strokeWidth="2.5" strokeLinecap="round" />
          {/* Tydlig gadd */}
          <path d="M12 21l0 3" stroke="#212121" strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );

    case "tulip":
      return (
        <Svg className={className} style={style} title={title ?? "Tulpan"}>
          <defs>
            <linearGradient id="tulipG1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF80AB" />
              <stop offset="100%" stopColor="#C2185B" />
            </linearGradient>
            <linearGradient id="tulipG2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F48FB1" />
              <stop offset="100%" stopColor="#880E4F" />
            </linearGradient>
          </defs>
          {/* Kronblad */}
          <path d="M12 9c-5-6-10-4-10 2 0 4 4 6 10 6" fill="url(#tulipG1)" />
          <path d="M12 9c5-6 10-4 10 2 0 4-4 6-10 6" fill="url(#tulipG2)" />
          <path d="M12 4c-2-3 0-5 0-5s2 2 0 5" fill="#FCE4EC" />
          {/* Stjälk */}
          <path d="M12 16v8" stroke="#43A047" strokeWidth="4" strokeLinecap="round" />
          {/* Blad */}
          <path d="M12 19c-5 0-7 2-8 4" stroke="#66BB6A" strokeWidth="3" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "chick":
      return (
        <Svg className={className} style={style} title={title ?? "Kyckling"}>
          <defs>
            <radialGradient id="chickG" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFEE58" />
              <stop offset="100%" stopColor="#FFC107" />
            </radialGradient>
          </defs>
          {/* STOR kropp */}
          <ellipse cx="12" cy="15" rx="9" ry="8" fill="url(#chickG)" stroke="#F9A825" strokeWidth="1.5" />
          {/* STORT huvud */}
          <circle cx="12" cy="5" r="6" fill="url(#chickG)" stroke="#F9A825" strokeWidth="1.5" />
          {/* STORA tydliga ögon */}
          <circle cx="9" cy="4" r="2.5" fill="#212121" />
          <circle cx="15" cy="4" r="2.5" fill="#212121" />
          <circle cx="8.3" cy="3.3" r="1" fill="#FFFFFF" />
          <circle cx="14.3" cy="3.3" r="1" fill="#FFFFFF" />
          {/* STOR näbb */}
          <path d="M12 7l4 3-4 2-4-2 4-3z" fill="#FF6F00" stroke="#E65100" strokeWidth="1" />
          {/* STOR tydlig kam */}
          <ellipse cx="9" cy="0" rx="2" ry="2.5" fill="#E53935" stroke="#C62828" strokeWidth="0.5" />
          <ellipse cx="12" cy="-0.5" rx="2" ry="2.5" fill="#EF5350" stroke="#C62828" strokeWidth="0.5" />
          <ellipse cx="15" cy="0" rx="2" ry="2.5" fill="#E53935" stroke="#C62828" strokeWidth="0.5" />
          {/* STORA vingar */}
          <ellipse cx="5" cy="14" rx="4" ry="5" fill="#FFF176" stroke="#FFEE58" strokeWidth="1" />
          <ellipse cx="19" cy="14" rx="4" ry="5" fill="#FFF176" stroke="#FFEE58" strokeWidth="1" />
          {/* TJOCKA fötter */}
          <path d="M8 22l-3 2M8 22l0 2M8 22l2 2" stroke="#FF6F00" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M16 22l-2 2M16 22l0 2M16 22l3 2" stroke="#FF6F00" strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );

    // ═══════════════════════════════════════════════════════════
    // SOMMAR
    // ═══════════════════════════════════════════════════════════

    case "sun":
      return (
        <Svg className={className} style={style} title={title ?? "Sol"}>
          <defs>
            <radialGradient id="sunG" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF59D" />
              <stop offset="70%" stopColor="#FFD600" />
              <stop offset="100%" stopColor="#FF8F00" />
            </radialGradient>
          </defs>
          {/* Strålar */}
          <path d="M12 0v5M12 19v5M0 12h5M19 12h5" stroke="#FFB300" strokeWidth="3" strokeLinecap="round" />
          <path d="M3.5 3.5l3.5 3.5M17 17l3.5 3.5M3.5 20.5l3.5-3.5M17 7l3.5-3.5" stroke="#FFB300" strokeWidth="3" strokeLinecap="round" />
          {/* Sol */}
          <circle cx="12" cy="12" r="7" fill="url(#sunG)" stroke="#FF8F00" strokeWidth="0.5" />
          {/* Ansikte */}
          <circle cx="9.5" cy="11" r="1" fill="#FF8F00" />
          <circle cx="14.5" cy="11" r="1" fill="#FF8F00" />
          <path d="M9 14c1.5 1.5 4.5 1.5 6 0" stroke="#FF8F00" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          {/* Glans */}
          <ellipse cx="9" cy="9" rx="2" ry="1.5" fill="#FFFFFF" opacity="0.5" transform="rotate(-30 9 9)" />
        </Svg>
      );

    case "icecream":
      return (
        <Svg className={className} style={style} title={title ?? "Glass"}>
          <defs>
            <linearGradient id="coneG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFCC80" />
              <stop offset="100%" stopColor="#8D6E63" />
            </linearGradient>
          </defs>
          {/* Strut */}
          <path d="M7 11l5 13 5-13" fill="url(#coneG)" stroke="#6D4C41" strokeWidth="0.5" />
          <path d="M8 13l4 9M10 13l2 6M12 14l1 4" stroke="#D7CCC8" strokeWidth="0.8" opacity="0.5" />
          {/* Glassar */}
          <circle cx="12" cy="7" r="6" fill="#F8BBD0" stroke="#EC407A" strokeWidth="0.5" />
          <circle cx="6.5" cy="5" r="4" fill="#81D4FA" stroke="#29B6F6" strokeWidth="0.5" />
          <circle cx="17.5" cy="5" r="4" fill="#A5D6A7" stroke="#66BB6A" strokeWidth="0.5" />
          <ellipse cx="12" cy="3" rx="3.5" ry="2.5" fill="#CE93D8" stroke="#AB47BC" strokeWidth="0.5" />
          {/* Strössel */}
          <circle cx="10" cy="6" r="0.8" fill="#5D4037" />
          <circle cx="14" cy="4" r="0.6" fill="#5D4037" />
          <circle cx="12" cy="9" r="0.7" fill="#5D4037" />
          <circle cx="7" cy="4" r="0.5" fill="#E53935" />
          <circle cx="16" cy="6" r="0.5" fill="#43A047" />
          {/* Glans */}
          <ellipse cx="9" cy="5" rx="2" ry="1.5" fill="#FFFFFF" opacity="0.4" />
        </Svg>
      );

    case "beachball":
      return (
        <Svg className={className} style={style} title={title ?? "Badboll"}>
          <defs>
            <radialGradient id="ballShine" cx="30%" cy="25%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Boll */}
          <circle cx="12" cy="12" r="11" fill="#FFFFFF" stroke="#424242" strokeWidth="0.5" />
          {/* Sektioner */}
          <path d="M12 1a11 11 0 0 1 9.5 5.5L12 12 2.5 6.5A11 11 0 0 1 12 1z" fill="#E53935" />
          <path d="M21.5 6.5A11 11 0 0 1 21.5 17.5L12 12l9.5-5.5z" fill="#FFEB3B" />
          <path d="M21.5 17.5a11 11 0 0 1-19 0L12 12l9.5 5.5z" fill="#43A047" />
          <path d="M2.5 17.5A11 11 0 0 1 2.5 6.5L12 12l-9.5 5.5z" fill="#2196F3" />
          {/* Glans */}
          <circle cx="12" cy="12" r="11" fill="url(#ballShine)" />
        </Svg>
      );

    case "sunglasses":
      return (
        <Svg className={className} style={style} title={title ?? "Solglasögon"}>
          <defs>
            <linearGradient id="lensG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1A237E" />
              <stop offset="50%" stopColor="#283593" />
              <stop offset="100%" stopColor="#3949AB" />
            </linearGradient>
          </defs>
          {/* Båge */}
          <path d="M1 9c0.5-3 2-4 5-4h4c1.5 0 2.5 0.5 3 1.5 0.5-1 1.5-1.5 3-1.5h4c3 0 4.5 1 5 4" stroke="#212121" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Glas */}
          <ellipse cx="6" cy="12" rx="6" ry="5" fill="url(#lensG)" stroke="#0D47A1" strokeWidth="0.5" />
          <ellipse cx="18" cy="12" rx="6" ry="5" fill="url(#lensG)" stroke="#0D47A1" strokeWidth="0.5" />
          {/* Brygga */}
          <path d="M12 10.5c-0.5-1-1-1.5-1.5-1.5M12 10.5c0.5-1 1-1.5 1.5-1.5" stroke="#212121" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Glans */}
          <ellipse cx="4" cy="10" rx="2.5" ry="1.5" fill="#5C6BC0" opacity="0.4" />
          <ellipse cx="16" cy="10" rx="2.5" ry="1.5" fill="#5C6BC0" opacity="0.4" />
        </Svg>
      );

    case "watermelon":
      return (
        <Svg className={className} style={style} title={title ?? "Vattenmelon"}>
          <defs>
            <linearGradient id="rindG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#66BB6A" />
              <stop offset="100%" stopColor="#2E7D32" />
            </linearGradient>
            <linearGradient id="fleshG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#C62828" />
            </linearGradient>
          </defs>
          {/* Yttre skal */}
          <path d="M1 20a13 13 0 0 1 22 0z" fill="url(#rindG)" />
          {/* Vitt */}
          <path d="M2.5 20a11.5 11.5 0 0 1 19 0z" fill="#E8F5E9" />
          {/* Rött fruktkött */}
          <path d="M4 20a10 10 0 0 1 16 0z" fill="url(#fleshG)" />
          {/* Frön */}
          <ellipse cx="7" cy="15" rx="1.2" ry="2" fill="#212121" transform="rotate(-10 7 15)" />
          <ellipse cx="12" cy="13" rx="1.2" ry="2" fill="#212121" />
          <ellipse cx="17" cy="15" rx="1.2" ry="2" fill="#212121" transform="rotate(10 17 15)" />
          <ellipse cx="9.5" cy="17.5" rx="1" ry="1.5" fill="#212121" transform="rotate(-5 9.5 17.5)" />
          <ellipse cx="14.5" cy="17.5" rx="1" ry="1.5" fill="#212121" transform="rotate(5 14.5 17.5)" />
          {/* Glans */}
          <path d="M6 16c3-2 9-2 12 0" stroke="#FFCDD2" strokeWidth="1" fill="none" opacity="0.4" />
        </Svg>
      );

    // ═══════════════════════════════════════════════════════════
    // HÖST
    // ═══════════════════════════════════════════════════════════

    case "leaf":
      return (
        <Svg className={className} style={style} title={title ?? "Löv"}>
          <defs>
            <linearGradient id="leafG1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFCA28" />
              <stop offset="100%" stopColor="#FF6D00" />
            </linearGradient>
            <linearGradient id="leafG2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF7043" />
              <stop offset="100%" stopColor="#BF360C" />
            </linearGradient>
          </defs>
          {/* Stjälk */}
          <path d="M12 23V11" stroke="#6D4C41" strokeWidth="3" strokeLinecap="round" />
          {/* Vänster blad */}
          <path d="M12 11C6 11 2 6 2 1c6 0 10 5 10 10" fill="url(#leafG1)" />
          {/* Höger blad */}
          <path d="M12 11c6 0 10-5 10-10-6 0-10 5-10 10" fill="url(#leafG2)" />
          {/* Nerver */}
          <path d="M12 11c-3 0-6-3-8-6" stroke="#FFE082" strokeWidth="1" fill="none" opacity="0.6" />
          <path d="M12 11c3 0 6-3 8-6" stroke="#FFAB91" strokeWidth="1" fill="none" opacity="0.6" />
          <path d="M12 11c-2 0-4-2-5-4" stroke="#FFE082" strokeWidth="0.8" fill="none" opacity="0.5" />
          <path d="M12 11c2 0 4-2 5-4" stroke="#FFAB91" strokeWidth="0.8" fill="none" opacity="0.5" />
        </Svg>
      );

    case "pumpkin":
      return (
        <Svg className={className} style={style} title={title ?? "Pumpa"}>
          <defs>
            <linearGradient id="pumpG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFCA28" />
              <stop offset="50%" stopColor="#FF9800" />
              <stop offset="100%" stopColor="#E65100" />
            </linearGradient>
          </defs>
          {/* Huvudkropp */}
          <ellipse cx="12" cy="14" rx="10" ry="8" fill="url(#pumpG)" stroke="#E65100" strokeWidth="0.5" />
          {/* Segment */}
          <ellipse cx="6" cy="14" rx="4" ry="7" fill="#FFA726" />
          <ellipse cx="18" cy="14" rx="4" ry="7" fill="#FB8C00" />
          <ellipse cx="12" cy="14" rx="3" ry="7" fill="#FFCC80" />
          {/* Stjälk */}
          <path d="M12 6c0-3 2-6 4-7" stroke="#5D4037" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <ellipse cx="12" cy="6.5" rx="2.5" ry="1.5" fill="#6D4C41" />
          {/* Blad */}
          <path d="M15 4c2.5-1 5-0.5 6.5 0.5" stroke="#66BB6A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "mushroom":
      return (
        <Svg className={className} style={style} title={title ?? "Svamp"}>
          <defs>
            <linearGradient id="mushCapG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#B71C1C" />
            </linearGradient>
            <linearGradient id="mushStemG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF8E1" />
              <stop offset="100%" stopColor="#D7CCC8" />
            </linearGradient>
          </defs>
          {/* Hatt */}
          <path d="M2 14h20c0-7-4-12-10-12S2 7 2 14z" fill="url(#mushCapG)" stroke="#C62828" strokeWidth="0.5" />
          {/* Prickar */}
          <circle cx="7" cy="8" r="2.2" fill="#FFFFFF" />
          <circle cx="14" cy="6" r="1.8" fill="#FFFFFF" />
          <circle cx="11" cy="11" r="1.6" fill="#FFFFFF" />
          <circle cx="17" cy="10" r="1.3" fill="#FFFFFF" />
          <circle cx="5" cy="12" r="1.2" fill="#FFFFFF" />
          {/* Fot */}
          <path d="M7 14v7c0 2 2.2 3 5 3s5-1 5-3v-7" fill="url(#mushStemG)" stroke="#BCAAA4" strokeWidth="0.5" />
          {/* Fot detalj */}
          <path d="M8 16c0 1.5 1.8 2 4 2s4-0.5 4-2" stroke="#D7CCC8" strokeWidth="1" fill="none" />
        </Svg>
      );

    case "acorn":
      return (
        <Svg className={className} style={style} title={title ?? "Ekollon"}>
          <defs>
            <linearGradient id="acornBodyG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFB74D" />
              <stop offset="100%" stopColor="#8D6E63" />
            </linearGradient>
            <linearGradient id="acornCapG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6D4C41" />
              <stop offset="100%" stopColor="#3E2723" />
            </linearGradient>
          </defs>
          {/* Stor tydlig kropp - ljusare orange/brun */}
          <ellipse cx="12" cy="15" rx="8" ry="9" fill="url(#acornBodyG)" stroke="#5D4037" strokeWidth="1.5" />
          {/* Tydlig hatt med mörk kontrast */}
          <path d="M4 9c0-4 4-7 8-7s8 3 8 7c0 2-3 4-8 4s-8-2-8-4z" fill="url(#acornCapG)" stroke="#3E2723" strokeWidth="1" />
          {/* Tydlig hattkant-linje */}
          <ellipse cx="12" cy="9" rx="7" ry="2.5" fill="#4E342E" />
          {/* Stor stjälk */}
          <rect x="10" y="0" width="4" height="4" rx="1" fill="#5D4037" stroke="#3E2723" strokeWidth="0.8" />
          {/* Tydlig highlight */}
          <ellipse cx="9" cy="15" rx="3" ry="4" fill="#FFE0B2" opacity="0.5" />
        </Svg>
      );

    case "umbrella":
      return (
        <Svg className={className} style={style} title={title ?? "Paraply"}>
          <defs>
            <linearGradient id="umbrellaG" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EC407A" />
              <stop offset="100%" stopColor="#880E4F" />
            </linearGradient>
          </defs>
          {/* Kupol */}
          <path d="M1 13c0-8 5-12 11-12s11 4 11 12" fill="url(#umbrellaG)" stroke="#AD1457" strokeWidth="0.5" />
          {/* Sektioner */}
          <path d="M5 13c0-6 3-9 7-9" fill="#F48FB1" opacity="0.5" />
          <path d="M12 4c4 0 7 3 7 9" fill="#F8BBD0" opacity="0.3" />
          {/* Vågig kant */}
          <path d="M1 13c1.5 1.5 3.5 0 5 0s3.5 1.5 5 0 3.5-1.5 5 0 3.5 1.5 5 0 3.5 0 5 0" stroke="#AD1457" strokeWidth="1.2" fill="none" />
          {/* Skaft */}
          <path d="M12 13V22" stroke="#5D4037" strokeWidth="3" strokeLinecap="round" />
          {/* Handtag */}
          <path d="M12 22c0 2-2 3-4 2.5" stroke="#5D4037" strokeWidth="3" fill="none" strokeLinecap="round" />
        </Svg>
      );

    default:
      return null;
  }
}
