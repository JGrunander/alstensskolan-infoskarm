import art0 from "../assets/weekend-v3/host-01.png";
import art1 from "../assets/weekend-v3/host-02.png";
import art2 from "../assets/weekend-v3/host-03.png";
import art3 from "../assets/weekend-v3/host-04.png";
import art4 from "../assets/weekend-v3/vinter-01.png";
import art5 from "../assets/weekend-v3/vinter-02.png";
import art6 from "../assets/weekend-v3/vinter-03.png";
import art7 from "../assets/weekend-v3/vinter-04.png";
import art8 from "../assets/weekend-v3/var-01.png";
import art9 from "../assets/weekend-v3/var-02.png";
import art10 from "../assets/weekend-v3/var-03.png";
import art11 from "../assets/weekend-v3/var-04.png";
import art12 from "../assets/weekend-v3/sommar-01.png";
import art13 from "../assets/weekend-v3/sommar-02.png";
import art14 from "../assets/weekend-v3/sommar-03.png";
import art15 from "../assets/weekend-v3/sommar-04.png";

export const weekendArt = {
  host: [
    { id: "host-01", src: art0, width: 2171, height: 724, viewBox: "0 128 2171 472" },
    { id: "host-02", src: art1, width: 2135, height: 736, viewBox: "0 120 2135 504" },
    { id: "host-03", src: art2, width: 2135, height: 736, viewBox: "0 117 2135 501" },
    { id: "host-04", src: art3, width: 2135, height: 736, viewBox: "0 114 2135 515" }
  ],
  vinter: [
    { id: "vinter-01", src: art4, width: 2135, height: 736, viewBox: "0 135 2135 489" },
    { id: "vinter-02", src: art5, width: 2135, height: 736, viewBox: "0 126 2135 478" },
    { id: "vinter-03", src: art6, width: 2171, height: 724, viewBox: "0 97 2171 529" },
    { id: "vinter-04", src: art7, width: 2135, height: 736, viewBox: "0 126 2135 491" }
  ],
  var: [
    { id: "var-01", src: art8, width: 2135, height: 736, viewBox: "0 116 2135 504" },
    { id: "var-02", src: art9, width: 2171, height: 724, viewBox: "0 118 2171 519" },
    { id: "var-03", src: art10, width: 2172, height: 724, viewBox: "0 98 2172 487" },
    { id: "var-04", src: art11, width: 2135, height: 736, viewBox: "0 142 2135 450" }
  ],
  sommar: [
    { id: "sommar-01", src: art12, width: 2135, height: 736, viewBox: "0 115 2135 509" },
    { id: "sommar-02", src: art13, width: 2135, height: 736, viewBox: "0 103 2135 523" },
    { id: "sommar-03", src: art14, width: 2135, height: 736, viewBox: "0 156 2135 433" },
    { id: "sommar-04", src: art15, width: 2135, height: 736, viewBox: "0 151 2135 434" }
  ],
} as const;
