import React, { useEffect, useState } from 'react';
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
import { WaitlistPage } from './pages/WaitlistPage';
import { ThankYouPage } from './pages/ThankYouPage';
import { WaitlistActionPage } from './pages/WaitlistActionPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

const RouteView: React.FC = () => {
  const { route } = useRouter();

  switch (route) {
    case '/':
      return <HomePage />;
    case '/waitlist':
      return <WaitlistPage />;
    case '/waitlist/thank-you':
      return <ThankYouPage />;
    case '/waitlist/unsubscribe':
      return <WaitlistActionPage action="unsubscribe" />;
    case '/waitlist/cancel':
      return <WaitlistActionPage action="cancel" />;
    case '/privacy':
      return <LegalPage title="Privacy Policy" eyebrow="LEGAL" docKey="privacy" />;
    case '/terms':
      return <LegalPage title="Terms of Use" eyebrow="LEGAL" docKey="terms" />;
    case '/risk-disclaimer':
      return (
        <LegalPage
          title="Risk Disclaimer"
          eyebrow="LEGAL"
          docKey="riskDisclaimer"
        />
      );
    default:
      return <NotFoundPage />;
  }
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
