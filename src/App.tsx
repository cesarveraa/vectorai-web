import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Layout } from "@/components/Layout";
import { WatsonxChat } from "@/components/WatsonxChat";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Detection from "./pages/Detection";
import Reports from "./pages/Reports";
import Cameras from "./pages/Cameras";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/detection" element={<Detection />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/cameras" element={<Cameras />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
          <WatsonxChat />
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
