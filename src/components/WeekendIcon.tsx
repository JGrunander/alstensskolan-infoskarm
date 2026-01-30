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
  | "carousel";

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
          <path
            d="M12 2.6l2.78 5.63 6.22.9-4.5 4.38 1.06 6.2L12 17.9 6.44 20.7l1.06-6.2L3 9.13l6.22-.9L12 2.6z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "sparkle":
      return (
        <Svg className={className} style={style} title={title ?? "Gnista"}>
          <path
            d="M12 2l1.2 5.2L18.4 9 13.2 10.2 12 15.4 10.8 10.2 5.6 9l5.2-1.8L12 2z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M19 13l.7 3.1L23 17l-3.3.9L19 21l-.7-3.1L15 17l3.3-.9L19 13z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "balloon":
      return (
        <Svg className={className} style={style} title={title ?? "Ballong"}>
          <path
            d="M12 3c3.2 0 5.5 2.6 5.5 5.8 0 3.6-2.4 6.5-5.5 6.5S6.5 12.4 6.5 8.8C6.5 5.6 8.8 3 12 3z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M10.5 15.3L12 17l1.5-1.7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 17c0 2.5-2.2 3.4-3.2 4.7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "kite":
      return (
        <Svg className={className} style={style} title={title ?? "Drake"}>
          <path
            d="M12 3l7 9-7 9-7-9 7-9z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 12l7-9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M12 21c0-2.8-2.2-3.7-3.8-5.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "butterfly":
      return (
        <Svg className={className} style={style} title={title ?? "Fjäril"}>
          <path
            d="M12 7c-1.4-2.6-4.7-2.9-6.2-.9C4 8.4 5.3 11 7.8 11c1.4 0 2.6-.7 3.2-2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 7c1.4-2.6 4.7-2.9 6.2-.9C20 8.4 18.7 11 16.2 11c-1.4 0-2.6-.7-3.2-2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 7v10"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10.5 6l-1-2M13.5 6l1-2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "flower":
      return (
        <Svg className={className} style={style} title={title ?? "Blomma"}>
          <path
            d="M12 9c-2.2-4-6-3-6 0 0 1.6 1.2 2.7 2.8 2.7 1.2 0 2.3-.6 3.2-1.7z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 9c2.2-4 6-3 6 0 0 1.6-1.2 2.7-2.8 2.7-1.2 0-2.3-.6-3.2-1.7z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 9c-4-2.2-3-6 0-6 1.6 0 2.7 1.2 2.7 2.8 0 1.2-.6 2.3-1.7 3.2z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 9c4-2.2 3-6 0-6-1.6 0-2.7 1.2-2.7 2.8 0 1.2.6 2.3 1.7 3.2z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          <path
            d="M12 13.8V22"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "heart":
      return (
        <Svg className={className} style={style} title={title ?? "Hjärta"}>
          <path
            d="M12 20s-7-4.6-9-9.2C1.4 7 3.8 4 7 4c1.7 0 3.2.9 4 2.2C11.8 4.9 13.3 4 15 4c3.2 0 5.6 3 4 6.8C19 15.4 12 20 12 20z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case "cupcake":
      return (
        <Svg className={className} style={style} title={title ?? "Cupcake"}>
          <path
            d="M8 10c0-2 1.6-4 4-4s4 2 4 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M7 10h10l-1.2 10H8.2L7 10z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M10 6V3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10 3c1 0 1.6.6 2 1.4.4-.8 1-1.4 2-1.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "lollipop":
      return (
        <Svg className={className} style={style} title={title ?? "Klubba"}>
          <circle
            cx="10"
            cy="10"
            r="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M13.5 13.5L20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M8 7c2.5-1.2 4.5.8 3.3 3.3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </Svg>
      );

    case "gamepad":
      return (
        <Svg className={className} style={style} title={title ?? "Spel"}>
          <path
            d="M7.5 11h9c1.9 0 3.5 1.6 3.5 3.5S18.4 18 16.5 18H7.5C5.6 18 4 16.4 4 14.5S5.6 11 7.5 11z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M8 14.5h3M9.5 13v3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="16" cy="14" r="1" fill="currentColor" />
          <circle cx="18" cy="15.5" r="1" fill="currentColor" />
        </Svg>
      );

    case "target":
      return (
        <Svg className={className} style={style} title={title ?? "Mål"}>
          <circle
            cx="12"
            cy="12"
            r="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            cx="12"
            cy="12"
            r="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" />
        </Svg>
      );

    case "carousel":
      return (
        <Svg className={className} style={style} title={title ?? "Karusell"}>
          <path
            d="M6 10c2-3 10-3 12 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M8 10v8M12 10v10M16 10v8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M5 18h14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 2l2 3h-4l2-3z"
            fill="currentColor"
          />
        </Svg>
      );

    default:
      return null;
  }
}
