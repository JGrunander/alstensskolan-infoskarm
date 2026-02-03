import { Settings, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface MaintenanceOverlayProps {
  onExit: () => void;
}

const MaintenanceOverlay = ({ onExit }: MaintenanceOverlayProps) => {
  const [previewMode, setPreviewMode] = useState(false);

  // In preview mode, only show control buttons (content is visible behind)
  if (previewMode) {
    return (
      <div className="fixed bottom-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => setPreviewMode(false)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-all flex items-center gap-2 shadow-lg"
        >
          <EyeOff className="w-4 h-4" />
          Dölj förhandsgranskning
        </button>
        <button
          onClick={onExit}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-all shadow-lg"
        >
          Avsluta underhåll (M)
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 z-50 flex flex-col items-center justify-center">
      <div className="text-center space-y-8 p-8">
        <Settings className="w-24 h-24 text-white/80 mx-auto animate-spin" style={{ animationDuration: '3s' }} />
        <h1 className="text-5xl md:text-7xl font-bold text-white" style={{ fontFamily: "'Nunito', sans-serif" }}>
          Underhåll pågår
        </h1>
        <p className="text-2xl md:text-3xl text-white/80">
          Infoskärmen uppdateras just nu
        </p>
        <p className="text-xl text-white/60">
          Vi är snart tillbaka!
        </p>
      </div>
      
      {/* Control buttons */}
      <div className="fixed bottom-4 right-4 flex gap-2">
        <button
          onClick={() => setPreviewMode(true)}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-sm rounded-lg transition-all flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          Förhandsgranska
        </button>
        <button
          onClick={onExit}
          className="px-4 py-2 bg-green-600/80 hover:bg-green-600 text-white text-sm rounded-lg transition-all"
        >
          Avsluta underhåll (M)
        </button>
      </div>
    </div>
  );
};

export default MaintenanceOverlay;
