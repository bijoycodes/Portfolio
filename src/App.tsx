import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Cursor } from "@/components/Cursor";
import { GlassLight } from "@/components/GlassLight";
import { PageScroll } from "@/components/PageScroll";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { ThemeProvider } from "@/theme/ThemeProvider";
import Index from "./pages/Index";
import Cv from "./pages/Cv";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Three.js is large, so the page is on screen before it loads
const SpaceCanvas = lazy(() => import("@/components/three/SpaceCanvas"));

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <Suspense fallback={null}>
            <SpaceCanvas />
          </Suspense>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/cv" element={<Cv />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <PageScroll />
          </BrowserRouter>
          <SmoothScroll />
          <ThemeSwitcher />
          <GlassLight />
          <Cursor />
        </ThemeProvider>
      </MotionConfig>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
