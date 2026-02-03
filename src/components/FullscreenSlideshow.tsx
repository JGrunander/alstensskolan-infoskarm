import { useState, useEffect, useCallback } from "react";

// Import slideshow images
import bild1 from "@/assets/slideshow/bild-1.jpg";
import bild2 from "@/assets/slideshow/bild-2.jpg";
import bild3 from "@/assets/slideshow/bild-3.jpg";
import bild4 from "@/assets/slideshow/bild-4.jpg";
import bild5 from "@/assets/slideshow/bild-5.jpg";

const images = [bild1, bild2, bild3, bild4, bild5];

// Different animation sets that rotate after every 10 complete slideshow cycles
const animationSets = [
  // Set 1: Elegant Fade + Scale
  {
    enter: "animate-[fadeScale_1.2s_cubic-bezier(0.4,0,0.2,1)_forwards]",
    exit: "animate-[fadeScaleOut_1s_cubic-bezier(0.4,0,0.2,1)_forwards]",
  },
  // Set 2: Smooth Slide from right
  {
    enter: "animate-[slideInRight_1s_cubic-bezier(0.22,1,0.36,1)_forwards]",
    exit: "animate-[slideOutLeft_1s_cubic-bezier(0.22,1,0.36,1)_forwards]",
  },
  // Set 3: Cinematic Zoom with blur
  {
    enter: "animate-[zoomBlurIn_1.4s_cubic-bezier(0.4,0,0.2,1)_forwards]",
    exit: "animate-[zoomBlurOut_1.2s_cubic-bezier(0.4,0,0.2,1)_forwards]",
  },
  // Set 4: Gentle 3D Flip
  {
    enter: "animate-[flipIn_1.2s_cubic-bezier(0.4,0,0.2,1)_forwards]",
    exit: "animate-[flipOut_1s_cubic-bezier(0.4,0,0.2,1)_forwards]",
  },
  // Set 5: Ken Burns cinematic pan
  {
    enter: "animate-[kenBurnsIn_15s_ease-out_forwards]",
    exit: "animate-[fadeOut_1s_ease-out_forwards]",
  },
  // Set 6: Crossfade dissolve
  {
    enter: "animate-[dissolveIn_1.5s_ease-in-out_forwards]",
    exit: "animate-[dissolveOut_1.5s_ease-in-out_forwards]",
  },
  // Set 7: Slide up reveal
  {
    enter: "animate-[slideUpIn_1s_cubic-bezier(0.22,1,0.36,1)_forwards]",
    exit: "animate-[slideDownOut_1s_cubic-bezier(0.22,1,0.36,1)_forwards]",
  },
];

const ROUNDS_BEFORE_ANIMATION_CHANGE = 10;

interface FullscreenSlideshowProps {
  onComplete: () => void;
  imageDuration?: number; // Duration per image in ms
}

const FullscreenSlideshow = ({ 
  onComplete, 
  imageDuration = 15000 
}: FullscreenSlideshowProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [animationSetIndex, setAnimationSetIndex] = useState(0);
  const [roundCount, setRoundCount] = useState(0);

  const currentAnimation = animationSets[animationSetIndex];

  const goToNext = useCallback(() => {
    setIsTransitioning(true);
    
    setTimeout(() => {
      const nextIndex = currentIndex + 1;
      
      if (nextIndex >= images.length) {
        // Completed a round
        const newRoundCount = roundCount + 1;
        setRoundCount(newRoundCount);
        
        // Change animation set every 10 rounds
        if (newRoundCount % ROUNDS_BEFORE_ANIMATION_CHANGE === 0) {
          setAnimationSetIndex((prev) => (prev + 1) % animationSets.length);
        }
        
        setCurrentIndex(0);
        onComplete();
      } else {
        setCurrentIndex(nextIndex);
      }
      
      setIsTransitioning(false);
    }, 1000); // Match exit animation duration
  }, [currentIndex, roundCount, onComplete]);

  useEffect(() => {
    const timer = setTimeout(goToNext, imageDuration);
    return () => clearTimeout(timer);
  }, [currentIndex, imageDuration, goToNext]);

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* Custom styles for animations */}
      <style>{`
        @keyframes fadeScale {
          from {
            opacity: 0;
            transform: scale(1.1);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes fadeScaleOut {
          from {
            opacity: 1;
            transform: scale(1);
          }
          to {
            opacity: 0;
            transform: scale(0.95);
          }
        }
        
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes slideOutLeft {
          from {
            opacity: 1;
            transform: translateX(0);
          }
          to {
            opacity: 0;
            transform: translateX(-100%);
          }
        }
        
        @keyframes zoomBlurIn {
          from {
            opacity: 0;
            transform: scale(1.3);
            filter: blur(20px);
          }
          to {
            opacity: 1;
            transform: scale(1);
            filter: blur(0);
          }
        }
        
        @keyframes zoomBlurOut {
          from {
            opacity: 1;
            transform: scale(1);
            filter: blur(0);
          }
          to {
            opacity: 0;
            transform: scale(1.2);
            filter: blur(10px);
          }
        }
        
        @keyframes flipIn {
          from {
            opacity: 0;
            transform: perspective(1000px) rotateY(-90deg);
          }
          to {
            opacity: 1;
            transform: perspective(1000px) rotateY(0deg);
          }
        }
        
        @keyframes flipOut {
          from {
            opacity: 1;
            transform: perspective(1000px) rotateY(0deg);
          }
          to {
            opacity: 0;
            transform: perspective(1000px) rotateY(90deg);
          }
        }
        
        @keyframes kenBurnsIn {
          from {
            opacity: 0;
            transform: scale(1);
          }
          10% {
            opacity: 1;
          }
          to {
            opacity: 1;
            transform: scale(1.1) translateX(-2%) translateY(-2%);
          }
        }
        
        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }
        
        @keyframes dissolveIn {
          from {
            opacity: 0;
            filter: brightness(2) saturate(0);
          }
          to {
            opacity: 1;
            filter: brightness(1) saturate(1);
          }
        }
        
        @keyframes dissolveOut {
          from {
            opacity: 1;
            filter: brightness(1) saturate(1);
          }
          to {
            opacity: 0;
            filter: brightness(2) saturate(0);
          }
        }
        
        @keyframes slideUpIn {
          from {
            opacity: 0;
            transform: translateY(100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideDownOut {
          from {
            opacity: 1;
            transform: translateY(0);
          }
          to {
            opacity: 0;
            transform: translateY(-100%);
          }
        }
      `}</style>

      {/* Current image */}
      <div 
        className={`absolute inset-0 flex items-center justify-center ${
          isTransitioning ? currentAnimation.exit : currentAnimation.enter
        }`}
      >
        <img
          src={images[currentIndex]}
          alt={`Bild ${currentIndex + 1}`}
          className="w-full h-full object-cover scale-[0.85]"
        />
      </div>

      {/* Progress dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-10">
        {images.map((_, index) => (
          <div
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? "bg-white scale-125 shadow-lg"
                : "bg-white/40"
            }`}
          />
        ))}
      </div>

      {/* Animation set indicator - hidden in production, useful for debugging */}
      <div className="absolute top-4 right-4 text-white/30 text-xs opacity-0 hover:opacity-100 transition-opacity">
        Runda {roundCount + 1} • Animering {animationSetIndex + 1}/{animationSets.length}
      </div>
    </div>
  );
};

export default FullscreenSlideshow;
