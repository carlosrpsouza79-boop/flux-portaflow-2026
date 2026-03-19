import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardReal from "./pages/DashboardReal";
import DashboardProject from "./pages/DashboardProject";
import UploadPage from "./pages/UploadPage";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";
import DashboardPreview from "./components/dashboard/DashboardPreview";
import PreviewErrorBoundary from "./components/layout/PreviewErrorBoundary";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardReal />} />
          <Route path="/projeto" element={<DashboardProject />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/configuracoes" element={<SettingsPage />} />
          <Route path="/preview/real" element={
            <PreviewErrorBoundary environment="real">
              <DashboardPreview environment="real" />
            </PreviewErrorBoundary>
          } />
          <Route path="/preview/projeto" element={
            <PreviewErrorBoundary environment="project">
              <DashboardPreview environment="project" />
            </PreviewErrorBoundary>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
