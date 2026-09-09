import { useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import IconGallery from "./pages/IconGallery";
import ImageGallery from "./pages/ImageGallery";
import Oversikt from "./pages/Oversikt";
import { isEditorMode } from "./lib/editorMode";

// I Lovables redigeringsläge vill vi att översiktsvyn (huvudskärm + TV1/2/3)
// är standard på "/", så att man enkelt kan jobba med Visual Edits.
// På riktiga TV-skärmar/published-domänen visas alltid Index direkt.
// Vi tittar även på ?tv= så att iframes inuti Oversikt fortfarande får Index.
const RootRoute = () => {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.has("tv")) return <Index />;
    if (isEditorMode()) return <Oversikt />;
  }
  return <Index />;
};

const queryClient = new QueryClient();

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
          <Route path="/bilder" element={<ImageGallery />} />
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
