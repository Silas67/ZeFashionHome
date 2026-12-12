import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import { Admin } from "./pages/Admin.tsx";
import { Pass } from "./pages/Pass.tsx";
import SoldOut from "./pages/SoldOut.tsx";
import EventGuide from "./pages/EventGuide.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/sold-out" element={<SoldOut />} />
          <Route path="/event-guide" element={<EventGuide />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/pass/:code" element={<Pass />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
