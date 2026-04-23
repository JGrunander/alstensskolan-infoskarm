import { useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import IconGallery from "./pages/IconGallery";
import Oversikt from "./pages/Oversikt";
import { isEditorMode } from "./lib/editorMode";

const queryClient = new QueryClient();

// I Lovables redigeringsläge (preview-iframe) visas översikten direkt på "/"
// så man kan överblicka alla skärmar. Riktiga TV-skärmar (top-fönster eller
// med ?tv=1/2/3) får alltid den vanliga dashboarden.
const RootRoute = () => {
  const params = new URLSearchParams(window.location.search);
  const hasTvParam = params.has("tv");
  if (isEditorMode() && !hasTvParam) return <Oversikt />;
  return <Index />;
};

const useCursorAutoHide = (delayMs = 2000) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const showCursor = () => {
      document.body.style.cursor = "auto";
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        document.body.style.cursor = "none";
      }, delayMs);
    };

    document.addEventListener("mousemove", showCursor);
    timerRef.current = setTimeout(() => {
      document.body.style.cursor = "none";
    }, delayMs);

    return () => {
      document.removeEventListener("mousemove", showCursor);
      if (timerRef.current) clearTimeout(timerRef.current);
      document.body.style.cursor = "auto";
    };
  }, [delayMs]);
};

const AppContent = () => {
  useCursorAutoHide(2000);

  useEffect(() => {
    const handler = (event: PromiseRejectionEvent) => {
      if (event.reason?.message?.includes('removeChild')) {
        event.preventDefault();
        console.warn('Suppressed removeChild error (likely HMR or browser extension)');
      }
    };
    window.addEventListener("unhandledrejection", handler);
    return () => window.removeEventListener("unhandledrejection", handler);
  }, []);

  return (
    <>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRoute />} />
          <Route path="/ikoner" element={<IconGallery />} />
          <Route path="/oversikt" element={<Oversikt />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppContent />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
