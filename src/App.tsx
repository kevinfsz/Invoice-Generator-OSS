import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Contact from "./pages/Contact";
import Industry from "./pages/Industry";
import InvoicingGuide from "./pages/InvoicingGuide";
import Help from "./pages/Help";
import Industries from "./pages/Industries";
import { useEffect, type PropsWithChildren } from "react";
import { initAnalytics, trackPageView } from "@/lib/analytics";
import { allLocales, fileLocaleToPath, getLocaleFromPath, I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { NavBar } from "@/components/NavBar";

const queryClient = new QueryClient();

// The provider reads the URL on mount. Keep it mounted across same-language edits.
function RouteLocale({ children }: PropsWithChildren) {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  useEffect(() => {
    if (navigation === "PUSH" && !hash && /\/(?:industries|industry\/[^/]+)\/?$/.test(pathname)) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigation]);
  return <I18nProvider key={getLocaleFromPath(pathname)}>{children}</I18nProvider>;
}

const App = () => {
  useEffect(() => {
    initAnalytics();
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ThemeProvider>
          <RouteLocale>
            <NavBar />
            <RouteAnalytics />
            <Routes>
              {/* Default and localized home routes */}
              <Route path="/" element={<Index />} />
              <Route path="/en" element={<Index />} />
              <Route path="/es" element={<Index />} />
              <Route path="/pt-br" element={<Index />} />
              <Route path="/fr" element={<Index />} />
              <Route path="/de" element={<Index />} />
              <Route path="/zh-cn" element={<Index />} />

              {/* Help routes */}
              <Route path="/help" element={<Help />} />
              <Route path="/en/help" element={<Help />} />
              <Route path="/es/help" element={<Help />} />
              <Route path="/pt-br/help" element={<Help />} />
              <Route path="/fr/help" element={<Help />} />
              <Route path="/de/help" element={<Help />} />
              <Route path="/zh-cn/help" element={<Help />} />

              {/* Invoicing Guide routes */}
              <Route path="/guide" element={<InvoicingGuide />} />
              <Route path="/en/guide" element={<InvoicingGuide />} />
              <Route path="/es/guide" element={<InvoicingGuide />} />
              <Route path="/pt-br/guide" element={<InvoicingGuide />} />
              <Route path="/fr/guide" element={<InvoicingGuide />} />
              <Route path="/de/guide" element={<InvoicingGuide />} />
              <Route path="/zh-cn/guide" element={<InvoicingGuide />} />

              {/* Non-localized informational pages remain accessible */}
              <Route path="/about" element={<About />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/industries" element={<Industries />} />
              <Route path="/industry/:slug" element={<Industry />} />
              {allLocales.flatMap(locale => [
                <Route key={`list-${locale}`} path={`${fileLocaleToPath(locale)}industries`} element={<Industries />} />,
                <Route key={`detail-${locale}`} path={`${fileLocaleToPath(locale)}industry/:slug`} element={<Industry />} />,
              ])}
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </RouteLocale>
          </ThemeProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

const RouteAnalytics = () => {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);
  return null;
};

export default App;
