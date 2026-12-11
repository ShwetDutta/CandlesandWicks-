import React, { useEffect, useState } from 'react';
import { heroCopy } from '../../content/copy';
import { buildEarlyAccessHref } from '../../lib/navigation';
import { Button } from '../ui/Button';

interface StickyMobileCtaProps {
  menuOpen: boolean;
  isHome: boolean;
}

export const StickyMobileCta: React.FC<StickyMobileCtaProps> = ({
  menuOpen,
  isHome,
}) => {
  const [visible, setVisible] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const baselineHeight = window.innerHeight;
    const handleViewportResize = () => {
      const activeEl = document.activeElement;
      const isTextInput =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement;
      const shrunk = vv.height < baselineHeight * 0.72;
      setKeyboardOpen(isTextInput || shrunk);
    };

    vv.addEventListener('resize', handleViewportResize);
    window.addEventListener('focusin', handleViewportResize);
    window.addEventListener('focusout', handleViewportResize);
    return () => {
      vv.removeEventListener('resize', handleViewportResize);
      window.removeEventListener('focusin', handleViewportResize);
      window.removeEventListener('focusout', handleViewportResize);
    };
  }, []);

  useEffect(() => {
    if (!isHome) {
      return;
    }

    let rafId = 0;
    const checkScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const hero = document.getElementById('hero');
        const footer = document.getElementById('site-footer');
        const heroBottom = hero ? hero.getBoundingClientRect().bottom : 500;
        const footerTop = footer ? footer.getBoundingClientRect().top : Infinity;
        const pastHero = heroBottom < 40;
        const nearFooter = footerTop <= window.innerHeight + 60;
        setVisible(pastHero && !nearFooter);
      });
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', checkScroll);
    };
  }, [isHome]);

  if (!isHome) return null;

  const shouldShow = visible && !menuOpen && !keyboardOpen;

  return (
    <div
      aria-hidden={!shouldShow}
      className={`fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--line)] bg-[rgba(10,13,17,0.82)] px-5 pt-3 backdrop-blur-[14px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
        shouldShow ? 'translate-y-0' : 'translate-y-full pointer-events-none'
      }`}
      style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom, 0px))' }}
    >
      <Button
        to={buildEarlyAccessHref()}
        location="sticky_mobile_bar"
        size="md"
        className="w-full"
      >
        {heroCopy.primaryCta}
      </Button>
    </div>
  );
};
