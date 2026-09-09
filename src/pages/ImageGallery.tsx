import { useState } from "react";

type Slot = {
  id: number;
  src?: string;
  label?: string;
};

// Bildplatser – fyll i src med en importerad bild när den ska ersättas.
// Skriv t.ex. "Bild 3 ska vara ..." så uppdaterar vi platsen här.
const slots: Slot[] = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
}));

export default function ImageGallery() {
  const [images] = useState<Slot[]>(slots);

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <h1 className="text-3xl font-bold text-white mb-8 text-center">
        Våra bilder - Galleri
      </h1>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {images.map((image) => (
          <div key={image.id} className="flex flex-col items-center gap-2">
            <div className="bg-white/10 rounded-xl p-4 w-40 h-40 flex items-center justify-center">
              {image.src ? (
                <img
                  src={image.src}
                  alt={image.label ?? `Bild ${image.id}`}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <span className="text-white/40 font-bold text-lg">
                  Tom plats
                </span>
              )}
            </div>
            <span className="text-white font-bold text-lg">
              Bild {image.id}
            </span>
          </div>
        ))}
      </div>
      <p className="text-white/70 text-center mt-8">
        Skriv t.ex. "Bild 3 ska vara ..." så lägger vi in bilden på rätt plats
      </p>
    </div>
  );
}
