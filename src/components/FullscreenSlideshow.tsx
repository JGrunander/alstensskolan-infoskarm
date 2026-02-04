import { useState, useEffect, useCallback } from "react";
import Clock from "@/components/Clock";

// Import slideshow images
import bild1 from "@/assets/slideshow/bild-1.jpg";
import bild2 from "@/assets/slideshow/bild-2.jpg";
import bild3 from "@/assets/slideshow/bild-3.jpg";
import bild4 from "@/assets/slideshow/bild-4.jpg";
import bild5 from "@/assets/slideshow/bild-5.jpg";
import bild6 from "@/assets/slideshow/bild-6.jpg";
import bild7 from "@/assets/slideshow/bild-7.jpg";
import bild8 from "@/assets/slideshow/bild-8.jpg";
import bild9 from "@/assets/slideshow/bild-9.jpg";
import bild10 from "@/assets/slideshow/bild-10.jpg";
import bild11 from "@/assets/slideshow/bild-11.jpg";

const images = [bild1, bild2, bild3, bild4, bild5, bild6, bild7, bild8, bild9, bild10, bild11];

const TRANSITION_DURATION = 1500; // 1.5 second crossfade

interface FullscreenSlideshowProps {
  onComplete: () => void;
  imageDuration?: number; // Duration per image in ms
}

const FullscreenSlideshow = ({ 
  onComplete, 
  imageDuration = 15000 
}: FullscreenSlideshowProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goToNext = useCallback(() => {
    const upcoming = currentIndex + 1;
    
    if (upcoming >= images.length) {
      // Start transition to main screen
      setIsTransitioning(true);
      setTimeout(() => {
        onComplete();
      }, TRANSITION_DURATION);
    } else {
      // Start crossfade to next image
      setNextIndex(upcoming);
      setIsTransitioning(true);
      
      setTimeout(() => {
        setCurrentIndex(upcoming);
        setNextIndex(null);
        setIsTransitioning(false);
      }, TRANSITION_DURATION);
    }
  }, [currentIndex, onComplete]);

  useEffect(() => {
    const timer = setTimeout(goToNext, imageDuration);
    return () => clearTimeout(timer);
  }, [currentIndex, imageDuration, goToNext]);

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* Current image - using will-change and translateZ for GPU acceleration */}
      <div 
        className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ willChange: 'opacity', transform: 'translateZ(0)' }}
      >
        <img
          src={images[currentIndex]}
          alt={`Bild ${currentIndex + 1}`}
          className="w-full h-full object-cover"
          style={{ transform: 'translateZ(0)' }}
        />
      </div>

      {/* Next image (fades in during transition) */}
      {nextIndex !== null && (
        <div 
          className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
            isTransitioning ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ willChange: 'opacity', transform: 'translateZ(0)' }}
        >
          <img
            src={images[nextIndex]}
            alt={`Bild ${nextIndex + 1}`}
            className="w-full h-full object-cover"
            style={{ transform: 'translateZ(0)' }}
          />
        </div>
      )}

      {/* Digital clock overlay - bottom left with black background */}
      <div className="absolute bottom-8 left-6 z-10">
        <Clock slideshow />
      </div>

      {/* Progress dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-10">
        {images.map((_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-500 ${
              index === currentIndex
                ? "bg-white scale-125 shadow-lg"
                : index < currentIndex
                ? "bg-white/60"
                : "bg-white/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default FullscreenSlideshow;
