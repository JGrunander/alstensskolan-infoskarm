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
          <defs>
            <linearGradient id="starGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE566" />
              <stop offset="50%" stopColor="#FFD700" />
              <stop offset="100%" stopColor="#FFA500" />
            </linearGradient>
          </defs>
          <path
            d="M12 2l2.9 6.3 6.9 0.8-5.1 4.7 1.3 6.8L12 17.5l-6 3.1 1.3-6.8-5.1-4.7 6.9-0.8L12 2z"
            fill="url(#starGrad)"
            stroke="#E6A800"
            strokeWidth="0.5"
          />
          <path
            d="M12 4l1.8 4 4.4 0.5-3.2 3 0.8 4.3L12 14"
            fill="#FFFACD"
            opacity="0.4"
          />
        </Svg>
      );

    case "sparkle":
      return (
        <Svg className={className} style={style} title={title ?? "Gnista"}>
          <defs>
            <linearGradient id="sparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFEF0" />
              <stop offset="50%" stopColor="#FFE566" />
              <stop offset="100%" stopColor="#FFD700" />
            </linearGradient>
            <filter id="sparkleGlow">
              <feGaussianBlur stdDeviation="0.8" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <path
            d="M12 1l1.8 7.2L21 10l-7.2 1.8L12 19l-1.8-7.2L3 10l7.2-1.8L12 1z"
            fill="url(#sparkleGrad)"
            filter="url(#sparkleGlow)"
          />
          <path
            d="M19 15l0.6 2.4L22 18l-2.4 0.6L19 21l-0.6-2.4L16 18l2.4-0.6L19 15z"
            fill="#FFE566"
            opacity="0.9"
          />
          <circle cx="12" cy="10" r="1.5" fill="#FFFFFF" opacity="0.8" />
        </Svg>
      );

    case "balloon":
      return (
        <Svg className={className} style={style} title={title ?? "Ballong"}>
          <defs>
            <linearGradient id="balloonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="50%" stopColor="#EE4444" />
              <stop offset="100%" stopColor="#CC2222" />
            </linearGradient>
            <radialGradient id="balloonShine" cx="30%" cy="30%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="12" cy="9" rx="6" ry="7" fill="url(#balloonGrad)" />
          <ellipse cx="12" cy="9" rx="6" ry="7" fill="url(#balloonShine)" />
          <path d="M10 15.5L12 17l2-1.5" fill="#AA2222" />
          <path d="M12 17q-1 3-2 5" stroke="#666" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <ellipse cx="9.5" cy="6" rx="1.8" ry="2.5" fill="#FFFFFF" opacity="0.3" transform="rotate(-20 9.5 6)" />
        </Svg>
      );

    case "kite":
      return (
        <Svg className={className} style={style} title={title ?? "Drake"}>
          <defs>
            <linearGradient id="kiteGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="100%" stopColor="#EE4444" />
            </linearGradient>
            <linearGradient id="kiteGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4ECDC4" />
              <stop offset="100%" stopColor="#26A69A" />
            </linearGradient>
          </defs>
          <path d="M12 2l-7 9 7 9 7-9-7-9z" fill="url(#kiteGrad1)" />
          <path d="M12 2l7 9-7 9" fill="url(#kiteGrad2)" />
          <path d="M5 11h14" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.5" />
          <path d="M12 2v18" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.5" />
          <path d="M12 20q-2 2-2.5 3t0.5 1" stroke="#FFE066" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="10" cy="22" r="1" fill="#FF6B6B" />
          <circle cx="11" cy="23.5" r="0.8" fill="#4ECDC4" />
        </Svg>
      );

    case "butterfly":
      return (
        <Svg className={className} style={style} title={title ?? "Fjäril"}>
          <defs>
            <linearGradient id="wingL" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E040FB" />
              <stop offset="100%" stopColor="#9C27B0" />
            </linearGradient>
            <linearGradient id="wingR" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C4DFF" />
              <stop offset="100%" stopColor="#512DA8" />
            </linearGradient>
          </defs>
          <path d="M12 12c-2-4-7-5-8-1s2 6 5 6c1.5 0 2.5-1 3-2" fill="url(#wingL)" />
          <path d="M12 12c2-4 7-5 8-1s-2 6-5 6c-1.5 0-2.5-1-3-2" fill="url(#wingR)" />
          <circle cx="7" cy="10" r="1.5" fill="#F8BBD0" opacity="0.7" />
          <circle cx="17" cy="10" r="1.5" fill="#B388FF" opacity="0.7" />
          <ellipse cx="12" cy="15" rx="1.2" ry="4" fill="#4A148C" />
          <path d="M10.5 11c-0.5-2-1.5-3.5-2.5-4M13.5 11c0.5-2 1.5-3.5 2.5-4" stroke="#4A148C" strokeWidth="1" fill="none" strokeLinecap="round" />
          <circle cx="8" cy="7" r="1" fill="#E040FB" />
          <circle cx="16" cy="7" r="1" fill="#7C4DFF" />
        </Svg>
      );

    case "flower":
      return (
        <Svg className={className} style={style} title={title ?? "Blomma"}>
          <defs>
            <linearGradient id="petalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF69B4" />
              <stop offset="100%" stopColor="#FF1493" />
            </linearGradient>
          </defs>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cx="12"
              cy="6"
              rx="2.8"
              ry="4.5"
              fill="url(#petalGrad)"
              transform={`rotate(${angle} 12 10)`}
            />
          ))}
          <circle cx="12" cy="10" r="3" fill="#FFD700" />
          <circle cx="12" cy="10" r="2" fill="#FFA500" />
          <circle cx="11.5" cy="9.5" r="0.8" fill="#FFEB3B" opacity="0.7" />
          <path d="M12 13v9" stroke="#228B22" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 17c-2.5 0-4 1-5 2.5" stroke="#32CD32" strokeWidth="2" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "heart":
      return (
        <Svg className={className} style={style} title={title ?? "Hjärta"}>
          <defs>
            <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B9D" />
              <stop offset="50%" stopColor="#FF4081" />
              <stop offset="100%" stopColor="#E91E63" />
            </linearGradient>
            <radialGradient id="heartShine" cx="30%" cy="25%" r="40%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M12 21C12 21 3 15 2 9c-1-4 2-6 5-6 2 0 4 1.5 5 3.5C13 4.5 15 3 17 3c3 0 6 2 5 6-1 6-10 12-10 12z"
            fill="url(#heartGrad)"
          />
          <path
            d="M12 21C12 21 3 15 2 9c-1-4 2-6 5-6 2 0 4 1.5 5 3.5C13 4.5 15 3 17 3c3 0 6 2 5 6-1 6-10 12-10 12z"
            fill="url(#heartShine)"
          />
          <path d="M7 6c1.5-1 3.5 0 4 2" stroke="#FFCDD2" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.7" />
        </Svg>
      );

    case "cupcake":
      return (
        <Svg className={className} style={style} title={title ?? "Cupcake"}>
          <defs>
            <linearGradient id="cupGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#A1887F" />
              <stop offset="100%" stopColor="#6D4C41" />
            </linearGradient>
            <linearGradient id="frostGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE4E1" />
              <stop offset="50%" stopColor="#FFB6C1" />
              <stop offset="100%" stopColor="#FF69B4" />
            </linearGradient>
          </defs>
          <path d="M6 12h12l-1.5 10h-9L6 12z" fill="url(#cupGrad)" />
          <path d="M6.5 13h11l-0.3 2h-10.4l-0.3-2z" fill="#BCAAA4" opacity="0.5" />
          <path d="M7 12c0-3 2-5 5-5s5 2 5 5" fill="url(#frostGrad)" />
          <ellipse cx="12" cy="9" rx="3" ry="2" fill="#FFE4E1" />
          <circle cx="12" cy="5" r="2.2" fill="#DC143C" />
          <ellipse cx="11" cy="4.2" rx="0.8" ry="0.5" fill="#FF6B6B" opacity="0.7" />
          <path d="M12 2.8c0.8-1 1.8-1.2 2.5-0.8" stroke="#228B22" strokeWidth="1" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "lollipop":
      return (
        <Svg className={className} style={style} title={title ?? "Klubba"}>
          <defs>
            <linearGradient id="lolliGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF69B4" />
              <stop offset="50%" stopColor="#FF1493" />
              <stop offset="100%" stopColor="#C71585" />
            </linearGradient>
          </defs>
          <circle cx="10" cy="9" r="7" fill="url(#lolliGrad)" />
          <path d="M10 2a7 7 0 0 1 7 7" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M10 4a5 5 0 0 1 5 5" stroke="#9C27B0" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M10 6a3 3 0 0 1 3 3" stroke="#FFFFFF" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <circle cx="8" cy="7" r="1.5" fill="#FFFFFF" opacity="0.4" />
          <path d="M15 14l6 7" stroke="#DEB887" strokeWidth="3" strokeLinecap="round" />
          <path d="M15.5 14.5l5.5 6.5" stroke="#D2B48C" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    case "gamepad":
      return (
        <Svg className={className} style={style} title={title ?? "Spel"}>
          <defs>
            <linearGradient id="padGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7986CB" />
              <stop offset="100%" stopColor="#3F51B5" />
            </linearGradient>
          </defs>
          <path d="M5 10h14c2.5 0 4 2 4 4.5S21.5 19 19 19H5c-2.5 0-4-2-4-4.5S2.5 10 5 10z" fill="url(#padGrad)" />
          <path d="M3 14.5c0 1.8 1 3.2 2.5 4h13c1.5-.8 2.5-2.2 2.5-4" fill="#5C6BC0" opacity="0.3" />
          <rect x="7" y="13" width="4" height="1.5" rx="0.5" fill="#FFFFFF" />
          <rect x="8.25" y="11.5" width="1.5" height="4" rx="0.5" fill="#FFFFFF" />
          <circle cx="16" cy="12.5" r="1.3" fill="#FF5252" />
          <circle cx="18.5" cy="14.5" r="1.3" fill="#69F0AE" />
          <circle cx="16" cy="16.5" r="1.3" fill="#448AFF" />
          <circle cx="13.5" cy="14.5" r="1.3" fill="#FFEB3B" />
        </Svg>
      );

    case "target":
      return (
        <Svg className={className} style={style} title={title ?? "Mål"}>
          <circle cx="12" cy="12" r="10" fill="#FF5252" />
          <circle cx="12" cy="12" r="7.5" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="5" fill="#FF5252" />
          <circle cx="12" cy="12" r="2.5" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="1" fill="#FF5252" />
          <ellipse cx="9" cy="9" rx="2" ry="1.5" fill="#FFFFFF" opacity="0.3" transform="rotate(-45 9 9)" />
        </Svg>
      );

    case "carousel":
      return (
        <Svg className={className} style={style} title={title ?? "Karusell"}>
          <defs>
            <linearGradient id="canopyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#FFB300" />
            </linearGradient>
          </defs>
          <path d="M3 10c2-5 14-5 18 0" fill="url(#canopyGrad)" />
          <path d="M5 10c1-3 5-4 7-4" stroke="#FF5252" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M12 6c2 0 6 1 7 4" stroke="#4FC3F7" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M12 1v19" stroke="#E0E0E0" strokeWidth="2" />
          <polygon points="12,1 14,4 10,4" fill="url(#canopyGrad)" />
          <path d="M7 10v8" stroke="#FF80AB" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M17 10v8" stroke="#80D8FF" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="12" cy="19" rx="10" ry="2.5" fill="#8D6E63" />
          <ellipse cx="12" cy="18.5" rx="9" ry="2" fill="#A1887F" />
          <ellipse cx="7" cy="13" rx="1.8" ry="2.5" fill="#FF80AB" />
          <ellipse cx="17" cy="14" rx="1.8" ry="2.5" fill="#80D8FF" />
        </Svg>
      );

    case "football":
      return (
        <Svg className={className} style={style} title={title ?? "Fotboll"}>
          <defs>
            <radialGradient id="fbGrad" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E0E0E0" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="10" fill="url(#fbGrad)" stroke="#333" strokeWidth="0.5" />
          <path d="M12 4l4 3v5l-4 3-4-3V7l4-3z" fill="#333" />
          <path d="M12 4l-4 3-4-2M12 4l4 3 4-2" stroke="#333" strokeWidth="1" fill="none" />
          <path d="M8 12l-4 2M16 12l4 2" stroke="#333" strokeWidth="1" fill="none" />
          <path d="M12 15l-2 5M12 15l2 5" stroke="#333" strokeWidth="1" fill="none" />
        </Svg>
      );

    case "basketball":
      return (
        <Svg className={className} style={style} title={title ?? "Basket"}>
          <defs>
            <linearGradient id="bbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF8A65" />
              <stop offset="50%" stopColor="#FF6D00" />
              <stop offset="100%" stopColor="#E65100" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="10" fill="url(#bbGrad)" />
          <path d="M2 12h20" stroke="#333" strokeWidth="1.2" />
          <path d="M12 2v20" stroke="#333" strokeWidth="1.2" />
          <path d="M4 4c4 4 4 12 0 16" stroke="#333" strokeWidth="1.2" fill="none" />
          <path d="M20 4c-4 4-4 12 0 16" stroke="#333" strokeWidth="1.2" fill="none" />
          <ellipse cx="8" cy="8" rx="3" ry="2" fill="#FFAB91" opacity="0.4" transform="rotate(-45 8 8)" />
        </Svg>
      );

    case "tennis":
      return (
        <Svg className={className} style={style} title={title ?? "Tennis"}>
          <defs>
            <radialGradient id="tennisGrad" cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#E4FF54" />
              <stop offset="100%" stopColor="#AEEA00" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="9" fill="url(#tennisGrad)" />
          <path d="M5 4c3 4 3 12 0 16" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M19 4c-3 4-3 12 0 16" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="8" cy="8" rx="2.5" ry="1.5" fill="#F4FF81" opacity="0.5" transform="rotate(-45 8 8)" />
        </Svg>
      );

    case "bicycle":
      return (
        <Svg className={className} style={style} title={title ?? "Cykel"}>
          <defs>
            <linearGradient id="bikeFrame" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E53935" />
              <stop offset="100%" stopColor="#C62828" />
            </linearGradient>
          </defs>
          <circle cx="5" cy="16" r="4" fill="none" stroke="#333" strokeWidth="1.8" />
          <circle cx="19" cy="16" r="4" fill="none" stroke="#333" strokeWidth="1.8" />
          <circle cx="5" cy="16" r="1" fill="#666" />
          <circle cx="19" cy="16" r="1" fill="#666" />
          <path d="M5 16l7-7 7 7M12 9v7M12 9l4-4h4" stroke="url(#bikeFrame)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="14" cy="5" rx="2.5" ry="0.8" fill="#333" />
          <path d="M16 5h4" stroke="#333" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case "swimming":
      return (
        <Svg className={className} style={style} title={title ?? "Simning"}>
          <defs>
            <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#42A5F5" />
              <stop offset="50%" stopColor="#2196F3" />
              <stop offset="100%" stopColor="#1E88E5" />
            </linearGradient>
          </defs>
          <path d="M1 17c2.5-1.5 4 1 6.5 0s4-1.5 6.5 0 4 1.5 6.5 0 4-1.5 6.5 0" stroke="url(#waterGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M1 21c2.5-1 3 0.5 5.5 0s3.5-1 6 0 3.5 1 6 0 3.5-1 6-0" stroke="#64B5F6" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="7" cy="9" r="3" fill="#FFCC80" />
          <ellipse cx="14" cy="11" rx="6" ry="2.5" fill="#FFCC80" />
          <path d="M11 9l-3-4" stroke="#FFCC80" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M17 10l4-3" stroke="#FFCC80" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="5.5" cy="8.5" rx="2" ry="1.2" fill="#29B6F6" />
          <path d="M3.5 8.5h-1.5" stroke="#333" strokeWidth="1" strokeLinecap="round" />
        </Svg>
      );

    case "skateboard":
      return (
        <Svg className={className} style={style} title={title ?? "Skateboard"}>
          <defs>
            <linearGradient id="deckGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8D6E63" />
              <stop offset="50%" stopColor="#795548" />
              <stop offset="100%" stopColor="#8D6E63" />
            </linearGradient>
          </defs>
          <path d="M3 13c0-1.5 1.5-2.5 4-2.5h10c2.5 0 4 1 4 2.5s-1.5 2.5-4 2.5H7c-2.5 0-4-1-4-2.5z" fill="url(#deckGrad)" />
          <path d="M5 12h14" stroke="#FF5722" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 14h12" stroke="#4CAF50" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="5.5" y="15.5" width="3" height="1.5" rx="0.5" fill="#9E9E9E" />
          <rect x="15.5" y="15.5" width="3" height="1.5" rx="0.5" fill="#9E9E9E" />
          <circle cx="6.5" cy="18" r="1.8" fill="#333" />
          <circle cx="17.5" cy="18" r="1.8" fill="#333" />
          <ellipse cx="6" cy="17.5" rx="0.6" ry="0.4" fill="#666" />
          <ellipse cx="17" cy="17.5" rx="0.6" ry="0.4" fill="#666" />
        </Svg>
      );

    // === VINTER IKONER ===
    case "snowflake":
      return (
        <Svg className={className} style={style} title={title ?? "Snöflinga"}>
          <defs>
            <linearGradient id="snowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E3F2FD" />
              <stop offset="50%" stopColor="#90CAF9" />
              <stop offset="100%" stopColor="#42A5F5" />
            </linearGradient>
            <filter id="snowGlow">
              <feGaussianBlur stdDeviation="0.5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#snowGlow)">
            <path d="M12 1v22M1 12h22" stroke="url(#snowGrad)" strokeWidth="2" strokeLinecap="round" />
            <path d="M12 1l-2.5 3.5M12 1l2.5 3.5M12 23l-2.5-3.5M12 23l2.5-3.5" stroke="url(#snowGrad)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M1 12l3.5 2.5M1 12l3.5-2.5M23 12l-3.5 2.5M23 12l-3.5-2.5" stroke="url(#snowGrad)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" stroke="url(#snowGrad)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M4.93 4.93l2.5 1.2M4.93 4.93l1.2 2.5" stroke="url(#snowGrad)" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M19.07 4.93l-2.5 1.2M19.07 4.93l-1.2 2.5" stroke="url(#snowGrad)" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M4.93 19.07l2.5-1.2M4.93 19.07l1.2-2.5" stroke="url(#snowGrad)" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M19.07 19.07l-2.5-1.2M19.07 19.07l-1.2-2.5" stroke="url(#snowGrad)" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <circle cx="12" cy="12" r="2.5" fill="#E3F2FD" />
          <circle cx="12" cy="12" r="1.2" fill="#FFFFFF" />
        </Svg>
      );

    case "snowman":
      return (
        <Svg className={className} style={style} title={title ?? "Snögubbe"}>
          <defs>
            <radialGradient id="snowballGrad" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E0E0E0" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="17" r="5.5" fill="url(#snowballGrad)" />
          <circle cx="12" cy="9" r="4.5" fill="url(#snowballGrad)" />
          <circle cx="12" cy="3" r="3" fill="url(#snowballGrad)" />
          {/* Hat */}
          <rect x="9" y="-0.5" width="6" height="2" rx="0.3" fill="#333" />
          <rect x="7.5" y="1.5" width="9" height="1.5" rx="0.3" fill="#333" />
          {/* Face */}
          <circle cx="10.5" cy="2.5" r="0.6" fill="#333" />
          <circle cx="13.5" cy="2.5" r="0.6" fill="#333" />
          <path d="M12 3.5l1.5 1" fill="#FF6B00" />
          <polygon points="12,3.5 14,4.5 12,4" fill="#FF8C00" />
          <path d="M10 5c1 0.5 3 0.5 4 0" stroke="#333" strokeWidth="0.5" fill="none" strokeLinecap="round" />
          {/* Buttons */}
          <circle cx="12" cy="8" r="0.7" fill="#333" />
          <circle cx="12" cy="10" r="0.7" fill="#333" />
          <circle cx="12" cy="15" r="0.7" fill="#333" />
          <circle cx="12" cy="17" r="0.7" fill="#333" />
          <circle cx="12" cy="19" r="0.7" fill="#333" />
          {/* Scarf */}
          <path d="M7.5 6.5h9" stroke="#E53935" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M14.5 6.5v4" stroke="#E53935" strokeWidth="2" strokeLinecap="round" />
          {/* Arms */}
          <path d="M7 9l-3-1.5M17 9l3-1.5" stroke="#8D6E63" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M4 7.5l-0.5-1M4 7.5l1-0.5" stroke="#8D6E63" strokeWidth="1" strokeLinecap="round" />
          <path d="M20 7.5l0.5-1M20 7.5l-1-0.5" stroke="#8D6E63" strokeWidth="1" strokeLinecap="round" />
        </Svg>
      );

    case "mittens":
      return (
        <Svg className={className} style={style} title={title ?? "Vantar"}>
          <defs>
            <linearGradient id="mittenRed" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#C62828" />
            </linearGradient>
            <linearGradient id="mittenBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#42A5F5" />
              <stop offset="100%" stopColor="#1565C0" />
            </linearGradient>
          </defs>
          {/* Left mitten */}
          <path d="M5 7c-2.5 0-4 1.5-4 4v7c0 2.5 1.5 4 4 4h2.5c1.5 0 2.5-1 2.5-2.5V9c0-1.5-1-2.5-2.5-2.5H5z" fill="url(#mittenRed)" />
          <path d="M4 7V4.5c0-1.5 0.8-2.5 2-2.5" stroke="url(#mittenRed)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M2 10h6" stroke="#FFCDD2" strokeWidth="2" strokeLinecap="round" />
          <path d="M2 12.5h5" stroke="#FFCDD2" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          {/* Right mitten */}
          <path d="M19 7c2.5 0 4 1.5 4 4v7c0 2.5-1.5 4-4 4h-2.5c-1.5 0-2.5-1-2.5-2.5V9c0-1.5 1-2.5 2.5-2.5H19z" fill="url(#mittenBlue)" />
          <path d="M20 7V4.5c0-1.5-0.8-2.5-2-2.5" stroke="url(#mittenBlue)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M16 10h6" stroke="#BBDEFB" strokeWidth="2" strokeLinecap="round" />
          <path d="M17 12.5h5" stroke="#BBDEFB" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          {/* Snowflake decorations */}
          <circle cx="5.5" cy="15" r="1" fill="#FFFFFF" opacity="0.6" />
          <circle cx="18.5" cy="15" r="1" fill="#FFFFFF" opacity="0.6" />
        </Svg>
      );

    case "sled":
      return (
        <Svg className={className} style={style} title={title ?? "Kälke"}>
          <defs>
            <linearGradient id="sledGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#B71C1C" />
            </linearGradient>
          </defs>
          {/* Seat */}
          <path d="M5 8h14c1 0 1.5 0.5 1.5 1.5v6c0 1-0.5 1.5-1.5 1.5H5c-1 0-1.5-0.5-1.5-1.5v-6C3.5 8.5 4 8 5 8z" fill="url(#sledGrad)" />
          <path d="M5 8h14" stroke="#FFCDD2" strokeWidth="1.5" strokeLinecap="round" />
          {/* Slats */}
          <path d="M7 8v9M12 8v9M17 8v9" stroke="#EF9A9A" strokeWidth="1.5" />
          {/* Runners */}
          <path d="M3 18c0-1.5 1-2 2-2h14c1 0 2 0.5 2 2" stroke="#5D4037" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M2 19h20" stroke="#8D6E63" strokeWidth="1.5" strokeLinecap="round" />
          {/* Rope */}
          <path d="M5 8l-2-3h3" stroke="#FFB74D" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case "hotcocoa":
      return (
        <Svg className={className} style={style} title={title ?? "Varm choklad"}>
          <defs>
            <linearGradient id="mugGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E53935" />
              <stop offset="100%" stopColor="#B71C1C" />
            </linearGradient>
            <linearGradient id="cocoaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8D6E63" />
              <stop offset="100%" stopColor="#5D4037" />
            </linearGradient>
          </defs>
          {/* Mug */}
          <path d="M4 7h12v12c0 2-2.5 3-6 3s-6-1-6-3V7z" fill="url(#mugGrad)" />
          <path d="M4 7h12" stroke="#FFCDD2" strokeWidth="1.5" />
          {/* Cocoa */}
          <path d="M5 8h10v4c0 1.5-2 2.5-5 2.5s-5-1-5-2.5V8z" fill="url(#cocoaGrad)" />
          {/* Marshmallows */}
          <ellipse cx="7.5" cy="10" rx="1.8" ry="1.3" fill="#FFFFFF" />
          <ellipse cx="11" cy="9.5" rx="1.5" ry="1.1" fill="#FFFFFF" />
          <ellipse cx="9" cy="11.5" rx="1.3" ry="1" fill="#FFFFFF" />
          {/* Handle */}
          <path d="M16 9c2.5 0 4 1 4 3s-1.5 3-4 3" stroke="url(#mugGrad)" strokeWidth="2.5" fill="none" />
          {/* Steam */}
          <path d="M7 4c0.5-2 0-3 0.5-4" stroke="#BDBDBD" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
          <path d="M10 3c0.5-1.5 0-2.5 0.5-3.5" stroke="#BDBDBD" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
          <path d="M13 4c0.5-2 0-3 0.5-4" stroke="#BDBDBD" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        </Svg>
      );

    // === VÅR IKONER ===
    case "rainbow":
      return (
        <Svg className={className} style={style} title={title ?? "Regnbåge"}>
          <path d="M1 19c0-9 4.5-14 11-14s11 5 11 14" stroke="#E53935" strokeWidth="2.2" fill="none" />
          <path d="M3 19c0-7 3.8-12 9-12s9 5 9 12" stroke="#FF9800" strokeWidth="2.2" fill="none" />
          <path d="M5 19c0-6 3-10 7-10s7 4 7 10" stroke="#FFEB3B" strokeWidth="2.2" fill="none" />
          <path d="M7 19c0-4 2.2-8 5-8s5 4 5 8" stroke="#4CAF50" strokeWidth="2.2" fill="none" />
          <path d="M9 19c0-3 1.3-6 3-6s3 3 3 6" stroke="#2196F3" strokeWidth="2.2" fill="none" />
          <path d="M11 19c0-1.5 0.5-3 1-3s1 1.5 1 3" stroke="#9C27B0" strokeWidth="2.2" fill="none" />
          {/* Clouds */}
          <ellipse cx="3" cy="19" rx="3" ry="2" fill="#ECEFF1" />
          <ellipse cx="21" cy="19" rx="3" ry="2" fill="#ECEFF1" />
        </Svg>
      );

    case "bee":
      return (
        <Svg className={className} style={style} title={title ?? "Bi"}>
          <defs>
            <linearGradient id="beeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#FFB300" />
            </linearGradient>
          </defs>
          {/* Wings */}
          <ellipse cx="7" cy="9" rx="4" ry="2.5" fill="#FFFFFF" opacity="0.85" transform="rotate(-25 7 9)" />
          <ellipse cx="17" cy="9" rx="4" ry="2.5" fill="#FFFFFF" opacity="0.85" transform="rotate(25 17 9)" />
          {/* Body */}
          <ellipse cx="12" cy="13" rx="5.5" ry="4.5" fill="url(#beeGrad)" />
          <path d="M8.5 11h7M8.5 13h7M8.5 15h7" stroke="#333" strokeWidth="1.8" strokeLinecap="round" />
          {/* Head */}
          <circle cx="12" cy="7" r="3.5" fill="url(#beeGrad)" />
          <circle cx="10.5" cy="6.5" r="1.2" fill="#333" />
          <circle cx="13.5" cy="6.5" r="1.2" fill="#333" />
          <circle cx="10.2" cy="6.2" r="0.4" fill="#FFFFFF" />
          <circle cx="13.2" cy="6.2" r="0.4" fill="#FFFFFF" />
          {/* Antennae */}
          <path d="M10 4l-1.5-2.5M14 4l1.5-2.5" stroke="#333" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="8.5" cy="1.5" r="0.8" fill="#333" />
          <circle cx="15.5" cy="1.5" r="0.8" fill="#333" />
          {/* Stinger */}
          <path d="M12 17.5l0 2" stroke="#333" strokeWidth="1.2" strokeLinecap="round" />
        </Svg>
      );

    case "tulip":
      return (
        <Svg className={className} style={style} title={title ?? "Tulpan"}>
          <defs>
            <linearGradient id="tulipGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF4081" />
              <stop offset="100%" stopColor="#C2185B" />
            </linearGradient>
            <linearGradient id="tulipGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E91E63" />
              <stop offset="100%" stopColor="#880E4F" />
            </linearGradient>
            <linearGradient id="stemGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#66BB6A" />
              <stop offset="100%" stopColor="#2E7D32" />
            </linearGradient>
          </defs>
          {/* Petals */}
          <path d="M12 10c-4-5-8-3-8 1 0 3 3 5 8 5" fill="url(#tulipGrad1)" />
          <path d="M12 10c4-5 8-3 8 1 0 3-3 5-8 5" fill="url(#tulipGrad2)" />
          <path d="M12 5c-1.5-3 0-5 0-5s1.5 2 0 5" fill="#F8BBD0" />
          {/* Highlights */}
          <path d="M8 9c1-1 2-0.5 2.5 0.5" stroke="#FF80AB" strokeWidth="0.8" fill="none" opacity="0.6" />
          <path d="M16 9c-1-1-2-0.5-2.5 0.5" stroke="#F48FB1" strokeWidth="0.8" fill="none" opacity="0.6" />
          {/* Stem */}
          <path d="M12 15v8" stroke="url(#stemGrad)" strokeWidth="3" strokeLinecap="round" />
          {/* Leaf */}
          <path d="M12 18c-4 0-6 1.5-7 3" stroke="url(#stemGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "chick":
      return (
        <Svg className={className} style={style} title={title ?? "Kyckling"}>
          <defs>
            <radialGradient id="chickGrad" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF59D" />
              <stop offset="100%" stopColor="#FFEB3B" />
            </radialGradient>
          </defs>
          {/* Body */}
          <ellipse cx="12" cy="15" rx="7" ry="6" fill="url(#chickGrad)" />
          {/* Head */}
          <circle cx="12" cy="7" r="5" fill="url(#chickGrad)" />
          {/* Eyes */}
          <circle cx="10" cy="6" r="1.3" fill="#333" />
          <circle cx="14" cy="6" r="1.3" fill="#333" />
          <circle cx="9.7" cy="5.7" r="0.4" fill="#FFFFFF" />
          <circle cx="13.7" cy="5.7" r="0.4" fill="#FFFFFF" />
          {/* Beak */}
          <path d="M12 8l2 1.5-2 0.5-2-0.5 2-1.5z" fill="#FF8C00" />
          {/* Crest */}
          <path d="M10 2c0-1.2 0.8-2 2-2s2 0.8 2 2" fill="#FF5722" />
          <circle cx="12" cy="2" r="1" fill="#FF7043" />
          {/* Wings */}
          <ellipse cx="7" cy="14" rx="2.5" ry="4" fill="#FFF176" />
          <ellipse cx="17" cy="14" rx="2.5" ry="4" fill="#FFF176" />
          {/* Feet */}
          <path d="M9 20l-2 3M9 20l0 3M9 20l2 2" stroke="#FF8C00" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M15 20l-2 2M15 20l0 3M15 20l2 3" stroke="#FF8C00" strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );

    // === SOMMAR IKONER ===
    case "sun":
      return (
        <Svg className={className} style={style} title={title ?? "Sol"}>
          <defs>
            <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFEE58" />
              <stop offset="70%" stopColor="#FFD600" />
              <stop offset="100%" stopColor="#FFAB00" />
            </radialGradient>
            <filter id="sunGlow">
              <feGaussianBlur stdDeviation="1" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#sunGlow)">
            {/* Rays */}
            <path d="M12 1v4M12 19v4M1 12h4M19 12h4" stroke="#FFB300" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" stroke="#FFB300" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Sun body */}
          <circle cx="12" cy="12" r="6" fill="url(#sunGrad)" />
          {/* Face */}
          <circle cx="10" cy="11" r="0.8" fill="#FF8F00" />
          <circle cx="14" cy="11" r="0.8" fill="#FF8F00" />
          <path d="M9.5 13.5c1.2 1 3.8 1 5 0" stroke="#FF8F00" strokeWidth="0.8" fill="none" strokeLinecap="round" />
          {/* Highlight */}
          <ellipse cx="9.5" cy="9.5" rx="2" ry="1.5" fill="#FFFFFF" opacity="0.4" transform="rotate(-30 9.5 9.5)" />
        </Svg>
      );

    case "icecream":
      return (
        <Svg className={className} style={style} title={title ?? "Glass"}>
          <defs>
            <linearGradient id="coneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFCC80" />
              <stop offset="100%" stopColor="#A1887F" />
            </linearGradient>
            <linearGradient id="scoopPink" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8BBD0" />
              <stop offset="100%" stopColor="#F06292" />
            </linearGradient>
            <linearGradient id="scoopBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B3E5FC" />
              <stop offset="100%" stopColor="#4FC3F7" />
            </linearGradient>
            <linearGradient id="scoopGreen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C8E6C9" />
              <stop offset="100%" stopColor="#81C784" />
            </linearGradient>
          </defs>
          {/* Cone */}
          <path d="M7.5 11l4.5 12 4.5-12" fill="url(#coneGrad)" />
          <path d="M8 12l4 10 4-10" stroke="#8D6E63" strokeWidth="0.5" fill="none" opacity="0.3" />
          <path d="M8.5 13l3.5 8M9.5 13l2.5 7M11 14l1 5" stroke="#D7CCC8" strokeWidth="0.5" opacity="0.5" />
          {/* Scoops */}
          <circle cx="12" cy="8" r="5" fill="url(#scoopPink)" />
          <circle cx="7.5" cy="6" r="3.5" fill="url(#scoopBlue)" />
          <circle cx="16.5" cy="6" r="3.5" fill="url(#scoopGreen)" />
          <ellipse cx="12" cy="4" rx="3" ry="2.2" fill="#E1BEE7" />
          {/* Sprinkles */}
          <ellipse cx="10" cy="7" rx="0.8" ry="0.4" fill="#8B4513" transform="rotate(30 10 7)" />
          <ellipse cx="14" cy="5" rx="0.7" ry="0.35" fill="#8B4513" transform="rotate(-20 14 5)" />
          <ellipse cx="12" cy="9" rx="0.7" ry="0.35" fill="#8B4513" transform="rotate(45 12 9)" />
          <circle cx="8" cy="5" r="0.5" fill="#FF5722" />
          <circle cx="15" cy="7" r="0.4" fill="#4CAF50" />
          {/* Highlight */}
          <ellipse cx="10" cy="6" rx="1.5" ry="1" fill="#FFFFFF" opacity="0.4" />
        </Svg>
      );

    case "beachball":
      return (
        <Svg className={className} style={style} title={title ?? "Badboll"}>
          <defs>
            <radialGradient id="ballShine" cx="30%" cy="25%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="12" cy="12" r="10" fill="#FFFFFF" />
          {/* Colored segments */}
          <path d="M12 2a10 10 0 0 1 8.66 5l-8.66 5-8.66-5A10 10 0 0 1 12 2z" fill="#FF4081" />
          <path d="M20.66 7A10 10 0 0 1 20.66 17l-8.66-5 8.66-5z" fill="#FFEB3B" />
          <path d="M20.66 17a10 10 0 0 1-17.32 0l8.66-5 8.66 5z" fill="#4CAF50" />
          <path d="M3.34 17A10 10 0 0 1 3.34 7l8.66 5-8.66 5z" fill="#2196F3" />
          {/* Shine */}
          <circle cx="12" cy="12" r="10" fill="url(#ballShine)" />
          <circle cx="12" cy="12" r="10" fill="none" stroke="#333" strokeWidth="0.5" />
        </Svg>
      );

    case "sunglasses":
      return (
        <Svg className={className} style={style} title={title ?? "Solglasögon"}>
          <defs>
            <linearGradient id="lensGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1A237E" />
              <stop offset="50%" stopColor="#283593" />
              <stop offset="100%" stopColor="#3949AB" />
            </linearGradient>
          </defs>
          {/* Frame */}
          <path d="M1.5 10c0.3-2 1.5-3 3.5-3h4c1 0 2 0.5 2.5 1.5 0.5-1 1.5-1.5 2.5-1.5h4c2 0 3.2 1 3.5 3" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Lenses */}
          <ellipse cx="6.5" cy="12" rx="5" ry="4" fill="url(#lensGrad)" />
          <ellipse cx="17.5" cy="12" rx="5" ry="4" fill="url(#lensGrad)" />
          {/* Bridge */}
          <path d="M11.5 11c0.3-0.8 0.7-1 1-1s0.7 0.2 1 1" stroke="#333" strokeWidth="1.5" fill="none" />
          {/* Lens shine */}
          <ellipse cx="5" cy="10.5" rx="2" ry="1.2" fill="#5C6BC0" opacity="0.4" />
          <ellipse cx="16" cy="10.5" rx="2" ry="1.2" fill="#5C6BC0" opacity="0.4" />
        </Svg>
      );

    case "watermelon":
      return (
        <Svg className={className} style={style} title={title ?? "Vattenmelon"}>
          <defs>
            <linearGradient id="rindGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#66BB6A" />
              <stop offset="100%" stopColor="#2E7D32" />
            </linearGradient>
            <linearGradient id="fleshGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#C62828" />
            </linearGradient>
          </defs>
          {/* Outer rind */}
          <path d="M2 18a12 12 0 0 1 20 0z" fill="url(#rindGrad)" />
          {/* White part */}
          <path d="M3 18a11 11 0 0 1 18 0z" fill="#E8F5E9" />
          {/* Red flesh */}
          <path d="M4 18a10 10 0 0 1 16 0z" fill="url(#fleshGrad)" />
          {/* Seeds */}
          <ellipse cx="8" cy="14" rx="0.9" ry="1.4" fill="#333" transform="rotate(-15 8 14)" />
          <ellipse cx="12" cy="12" rx="0.9" ry="1.4" fill="#333" />
          <ellipse cx="16" cy="14" rx="0.9" ry="1.4" fill="#333" transform="rotate(15 16 14)" />
          <ellipse cx="10" cy="16" rx="0.7" ry="1.1" fill="#333" transform="rotate(-10 10 16)" />
          <ellipse cx="14" cy="16" rx="0.7" ry="1.1" fill="#333" transform="rotate(10 14 16)" />
          {/* Highlight */}
          <path d="M6 15c2-2 8-2 10 0" stroke="#FFCDD2" strokeWidth="0.8" fill="none" opacity="0.4" />
        </Svg>
      );

    // === HÖST IKONER ===
    case "leaf":
      return (
        <Svg className={className} style={style} title={title ?? "Löv"}>
          <defs>
            <linearGradient id="leafGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9800" />
              <stop offset="100%" stopColor="#E65100" />
            </linearGradient>
            <linearGradient id="leafGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF5722" />
              <stop offset="100%" stopColor="#BF360C" />
            </linearGradient>
          </defs>
          {/* Stem */}
          <path d="M12 22V12" stroke="#795548" strokeWidth="2.5" strokeLinecap="round" />
          {/* Left leaf */}
          <path d="M12 12C7 12 3 7 3 3c5 0 9 4 9 9" fill="url(#leafGrad1)" />
          {/* Right leaf */}
          <path d="M12 12c5 0 9-5 9-9-5 0-9 4-9 9" fill="url(#leafGrad2)" />
          {/* Veins */}
          <path d="M12 12c-2.5 0-5-2.5-6-5" stroke="#FFB74D" strokeWidth="0.8" fill="none" opacity="0.6" />
          <path d="M12 12c2.5 0 5-2.5 6-5" stroke="#FF8A65" strokeWidth="0.8" fill="none" opacity="0.6" />
          <path d="M12 12c-1.5 0-3-1.5-4-3" stroke="#FFB74D" strokeWidth="0.6" fill="none" opacity="0.5" />
          <path d="M12 12c1.5 0 3-1.5 4-3" stroke="#FF8A65" strokeWidth="0.6" fill="none" opacity="0.5" />
        </Svg>
      );

    case "pumpkin":
      return (
        <Svg className={className} style={style} title={title ?? "Pumpa"}>
          <defs>
            <linearGradient id="pumpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFB74D" />
              <stop offset="50%" stopColor="#FF9800" />
              <stop offset="100%" stopColor="#E65100" />
            </linearGradient>
            <radialGradient id="pumpShine" cx="30%" cy="30%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Main body */}
          <ellipse cx="12" cy="14" rx="9" ry="7" fill="url(#pumpGrad)" />
          {/* Segments */}
          <ellipse cx="7" cy="14" rx="3.5" ry="6" fill="#FFA726" />
          <ellipse cx="17" cy="14" rx="3.5" ry="6" fill="#FB8C00" />
          <ellipse cx="12" cy="14" rx="2.5" ry="6" fill="#FFCC80" />
          {/* Shine */}
          <ellipse cx="12" cy="14" rx="9" ry="7" fill="url(#pumpShine)" />
          {/* Stem */}
          <path d="M12 7c0-2.5 1.5-5 3-6" stroke="#6D4C41" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="12" cy="7.5" rx="2" ry="1" fill="#8D6E63" />
          {/* Leaf */}
          <path d="M14 5c2-1 4-0.5 5 0" stroke="#66BB6A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </Svg>
      );

    case "mushroom":
      return (
        <Svg className={className} style={style} title={title ?? "Svamp"}>
          <defs>
            <linearGradient id="mushCapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EF5350" />
              <stop offset="100%" stopColor="#B71C1C" />
            </linearGradient>
            <linearGradient id="mushStemGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF8E1" />
              <stop offset="100%" stopColor="#D7CCC8" />
            </linearGradient>
          </defs>
          {/* Cap */}
          <path d="M4 13h16c0-6-3.5-10-8-10s-8 4-8 10z" fill="url(#mushCapGrad)" />
          {/* Spots */}
          <circle cx="8" cy="8" r="1.8" fill="#FFFFFF" />
          <circle cx="14" cy="6" r="1.5" fill="#FFFFFF" />
          <circle cx="11" cy="10" r="1.3" fill="#FFFFFF" />
          <circle cx="16" cy="10" r="1" fill="#FFFFFF" />
          <circle cx="6" cy="11" r="1" fill="#FFFFFF" />
          {/* Stem */}
          <path d="M7.5 13v7c0 1.5 2 2.5 4.5 2.5s4.5-1 4.5-2.5v-7" fill="url(#mushStemGrad)" />
          {/* Stem detail */}
          <path d="M8.5 15c0 1 1.5 1.5 3.5 1.5s3.5-0.5 3.5-1.5" stroke="#BCAAA4" strokeWidth="0.8" fill="none" />
        </Svg>
      );

    case "acorn":
      return (
        <Svg className={className} style={style} title={title ?? "Ekollon"}>
          <defs>
            <linearGradient id="acornBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A1887F" />
              <stop offset="100%" stopColor="#5D4037" />
            </linearGradient>
            <linearGradient id="acornCapGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#8D6E63" />
              <stop offset="100%" stopColor="#4E342E" />
            </linearGradient>
          </defs>
          {/* Body */}
          <ellipse cx="12" cy="15" rx="5.5" ry="7" fill="url(#acornBodyGrad)" />
          <path d="M12 22c0 0-3.5-2.5-3.5-7s2-6 3.5-6 3.5 1 3.5 6-3.5 7-3.5 7z" fill="#8D6E63" opacity="0.3" />
          {/* Cap */}
          <path d="M6 10c0-2.5 2.5-5 6-5s6 2.5 6 5c0 1.5-1.5 2.5-6 2.5s-6-1-6-2.5z" fill="url(#acornCapGrad)" />
          {/* Cap texture */}
          <path d="M7 9c0-1 2-2 5-2s5 1 5 2" fill="#6D4C41" opacity="0.5" />
          <ellipse cx="12" cy="8.5" rx="4" ry="1.5" fill="#795548" opacity="0.3" />
          {/* Stem */}
          <path d="M12 5V2" stroke="#5D4037" strokeWidth="2.5" strokeLinecap="round" />
          {/* Highlight */}
          <ellipse cx="10" cy="14" rx="1.5" ry="2" fill="#BCAAA4" opacity="0.4" />
        </Svg>
      );

    case "umbrella":
      return (
        <Svg className={className} style={style} title={title ?? "Paraply"}>
          <defs>
            <linearGradient id="umbrellaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E91E63" />
              <stop offset="100%" stopColor="#880E4F" />
            </linearGradient>
          </defs>
          {/* Canopy */}
          <path d="M2 12c0-7 4.5-10 10-10s10 3 10 10" fill="url(#umbrellaGrad)" />
          {/* Segments */}
          <path d="M6 12c0-5 2-8 6-8" fill="#F48FB1" opacity="0.4" />
          <path d="M12 12c0-5 2-8 6-8" fill="none" />
          {/* Edge scallops */}
          <path d="M2 12c1 1 2.5 0 4 0s3-1 4 0 2.5 1 4 0 3-1 4 0 2.5 1 4 0" fill="none" stroke="#AD1457" strokeWidth="1" />
          {/* Handle */}
          <path d="M12 12V21" stroke="#5D4037" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 21c0 1.5-1.5 2.5-3 2" stroke="#5D4037" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Handle detail */}
          <path d="M12 12V20" stroke="#8D6E63" strokeWidth="1" opacity="0.3" />
        </Svg>
      );

    default:
      return null;
  }
}
