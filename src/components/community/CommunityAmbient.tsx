import React, { useEffect, useRef } from 'react';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface CommunityAmbientProps {
  sectionRef: React.RefObject<HTMLElement | null>;
}

export const CommunityAmbient: React.FC<CommunityAmbientProps> = ({
  sectionRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mobile = window.innerWidth < 1024 || isTouch;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    const particleCount = mobile ? 8 : 18;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = false;
    let isTabActive = !document.hidden;

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.75 + Math.random() * 1.15,
      vy: 0.00025 + Math.random() * 0.00045,
      alpha: 0.14 + Math.random() * 0.28,
    }));

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Faint perspective floor grid at bottom fading out
      const horizonY = height * 0.78;
      const floorH = height - horizonY;
      const vanishX = width * 0.5;
      const rays = mobile ? 7 : 12;

      ctx.save();
      ctx.lineWidth = 1;
      for (let i = -rays; i <= rays; i++) {
        const bottomX = vanishX + (i / rays) * width * 1.1;
        const grad = ctx.createLinearGradient(vanishX, horizonY, bottomX, height);
        grad.addColorStop(0, 'rgba(44, 245, 168, 0.05)');
        grad.addColorStop(1, 'rgba(44, 245, 168, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }
      for (let j = 1; j <= 5; j++) {
        const t = j / 5;
        const y = horizonY + t * t * floorH;
        const a = 0.05 * (1 - t);
        ctx.strokeStyle = `rgba(44, 245, 168, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Silver dust particles drifting upward
      for (const p of particles) {
        ctx.fillStyle = `rgba(228, 232, 236, ${p.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();

        if (!prefersReduced) {
          p.y -= p.vy;
          if (p.y < -0.02) {
            p.y = 1.02;
            p.x = Math.random();
          }
        }
      }
    };

    const tick = () => {
      if (!isVisible || !isTabActive || prefersReduced) return;
      draw();
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    draw();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && isTabActive && !prefersReduced && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        } else if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(section);

    const handleVisibility = () => {
      isTabActive = !document.hidden;
      if (isVisible && isTabActive && !prefersReduced && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!isTabActive && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [sectionRef, isTouch, prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Slow emerald radial bloom */}
      <div
        className={`absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full ${
          prefersReduced || isTouch ? '' : 'ambient-drift'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, rgba(11, 59, 46, 0.03) 48%, transparent 72%)',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
