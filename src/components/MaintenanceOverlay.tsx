import { Settings } from "lucide-react";

interface MaintenanceOverlayProps {
  onExit: () => void;
}

const MaintenanceOverlay = ({ onExit }: MaintenanceOverlayProps) => {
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
      
      {/* Exit button - small and subtle in corner */}
      <button
        onClick={onExit}
        className="fixed bottom-4 right-4 px-4 py-2 bg-white/10 hover:bg-white/20 text-white/60 hover:text-white text-sm rounded-lg transition-all"
      >
        Visa infoskärm
      </button>
    </div>
  );
};

export default MaintenanceOverlay;
