import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll(isDesktop: boolean, isPaused: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Never mount Lenis on mobile/touch viewports so native momentum scrolling stays 100% unlocked
    if (!isDesktop || prefersReduced) {
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      return;
    }

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isDesktop]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis || !isDesktop) return;
    if (isPaused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isPaused, isDesktop]);

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenisRef.current && isDesktop) {
      lenisRef.current.scrollTo(el as HTMLElement, {
        offset: -16,
        duration: 1.05,
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return { lenisRef, scrollToSection };
}
