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

import { useState } from "react";

const winterIcons = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  src: [winter1, winter2, winter3, winter4, winter5, winter6, winter7, winter8, winter9, winter10,
        winter11, winter12, winter13, winter14, winter15, winter16, winter17, winter18, winter19, winter20][i],
}));

const springIcons = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  src: [spring1, spring2, spring3, spring4, spring5, spring6, spring7, spring8, spring9, spring10,
        spring11, spring12, spring13, spring14, spring15, spring16, spring17, spring18, spring19, spring20][i],
}));

type Season = "winter" | "spring";

const seasonData: Record<Season, { label: string; icons: { id: number; src: string }[] }> = {
  winter: { label: "Vinterikoner", icons: winterIcons },
  spring: { label: "Vårikoner", icons: springIcons },
};

export default function IconGallery() {
  const [season, setSeason] = useState<Season>("spring");
  const { label, icons } = seasonData[season];

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="flex items-center justify-center gap-4 mb-8">
        {Object.entries(seasonData).map(([key, { label }]) => (
          <button
            key={key}
            onClick={() => setSeason(key as Season)}
            className={`px-4 py-2 rounded-lg font-bold text-lg transition-all ${
              season === key
                ? "bg-white text-slate-900"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <h1 className="text-3xl font-bold text-white mb-8 text-center">
        {label} - Galleri
      </h1>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {icons.map((icon) => (
          <div key={icon.id} className="flex flex-col items-center gap-2">
            <div className="bg-white/10 rounded-xl p-4">
              <img
                src={icon.src}
                alt={`${label} ${icon.id}`}
                className="w-40 h-40 object-cover rounded-lg"
              />
            </div>
            <span className="text-white font-bold text-lg">
              Bild {icon.id}
            </span>
          </div>
        ))}
      </div>
      <p className="text-white/70 text-center mt-8">
        Skriv t.ex. "Bild 3: ändra till..." för att beskriva ändringar
      </p>
    </div>
  );
}
