import React, { Suspense, lazy, useEffect, useState } from 'react';
import { initAnalytics } from './lib/analytics';
import { initDesktopLenis } from './lib/lenis';
import { RouterProvider } from './lib/router';
import { type AppRoute, useRouter } from './lib/routerContext';
import { AmbientBackground } from './components/ui/AmbientBackground';
import { CustomCursor } from './components/ui/CustomCursor';
import { PageTransition } from './components/ui/PageTransition';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { StickyMobileCta } from './components/layout/StickyMobileCta';
import { HomePage } from './pages/HomePage';

const WaitlistPage = lazy(() => import('./pages/WaitlistPage'));
const ThankYouPage = lazy(() => import('./pages/ThankYouPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const RouteView: React.FC = () => {
  const { route } = useRouter();

  if (route === '/') {
    return <HomePage />;
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-[75dvh] py-40" aria-busy="true" />
      }
    >
      {route === '/waitlist' && <WaitlistPage />}
      {route === '/waitlist/thank-you' && <ThankYouPage />}
      {route === '/privacy' && (
        <LegalPage title="Privacy Policy" eyebrow="LEGAL" docKey="privacy" />
      )}
      {route === '/terms' && (
        <LegalPage title="Terms of Use" eyebrow="LEGAL" docKey="terms" />
      )}
      {route === '/risk-disclaimer' && (
        <LegalPage
          title="Risk Disclaimer"
          eyebrow="LEGAL"
          docKey="riskDisclaimer"
        />
      )}
      {route === '/404' && <NotFoundPage />}
    </Suspense>
  );
};

const AppShell: React.FC = () => {
  const { route, isTransitioning } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = route === '/';

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    let controller: { destroy: () => void } | null = null;
    let active = true;

    initDesktopLenis().then((instance) => {
      if (!active) {
        instance?.destroy();
        return;
      }
      controller = instance;
    });

    return () => {
      active = false;
      controller?.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]">
      <AmbientBackground />
      <ScrollProgress isHome={isHome} />
      <CustomCursor />
      <PageTransition active={isTransitioning} />

      <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main id="main-content" className="relative z-10">
        <RouteView />
      </main>

      <Footer />
      <StickyMobileCta menuOpen={menuOpen} isHome={isHome} />
    </div>
  );
};

export function App({ initialRoute }: { initialRoute?: AppRoute }) {
  return (
    <RouterProvider initialRoute={initialRoute}>
      <AppShell />
    </RouterProvider>
  );
}

export default App;
