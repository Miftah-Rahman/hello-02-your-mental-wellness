import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DownloadAppProvider } from "@/components/DownloadAppDialog";
import { Routes, Route } from "react-router-dom";
import Index from "./pages/Index.tsx";
import Support from "./pages/Support.tsx";
import MindGen from "./pages/MindGen.tsx";
import NotFound from "./pages/NotFound.tsx";

export function render(url: string, helmetContext: Record<string, unknown> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const appHtml = renderToString(
    <HelmetProvider context={helmetContext}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <StaticRouter location={url}>
            <DownloadAppProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/support" element={<Support />} />
              <Route path="/mindgen" element={<MindGen />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </DownloadAppProvider>
          </StaticRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );

  return { appHtml };
}

