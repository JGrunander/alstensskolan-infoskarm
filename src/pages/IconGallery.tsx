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

const winterIcons = [
  { id: 1, src: winter1 },
  { id: 2, src: winter2 },
  { id: 3, src: winter3 },
  { id: 4, src: winter4 },
  { id: 5, src: winter5 },
  { id: 6, src: winter6 },
  { id: 7, src: winter7 },
  { id: 8, src: winter8 },
  { id: 9, src: winter9 },
  { id: 10, src: winter10 },
  { id: 11, src: winter11 },
  { id: 12, src: winter12 },
  { id: 13, src: winter13 },
  { id: 14, src: winter14 },
  { id: 15, src: winter15 },
  { id: 16, src: winter16 },
  { id: 17, src: winter17 },
  { id: 18, src: winter18 },
  { id: 19, src: winter19 },
  { id: 20, src: winter20 },
];

// Icon Gallery Component
export default function IconGallery() {
  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <h1 className="text-3xl font-bold text-white mb-8 text-center">
        Vinterikoner - Galleri
      </h1>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {winterIcons.map((icon) => (
          <div key={icon.id} className="flex flex-col items-center gap-2">
            <div className="bg-white/10 rounded-xl p-4">
              <img
                src={icon.src}
                alt={`Winter icon ${icon.id}`}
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
