import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { HERO_IMAGE } from '../data/destinations';
import { SafeImage } from './SafeImage';

interface MobileLandingHeroProps {
  onGetStarted: () => void;
  onViewTrips: () => void;
}

export function MobileLandingHero({
  onGetStarted,
  onViewTrips,
}: MobileLandingHeroProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const brandRef = useRef<HTMLParagraphElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const leavingRef = useRef(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bgRef.current,
        { scale: 1.08 },
        { scale: 1, duration: 1.15, ease: 'power3.out' }
      );
      gsap.fromTo(
        brandRef.current,
        { y: -14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', delay: 0.08 }
      );
      gsap.fromTo(
        headlineRef.current,
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out', delay: 0.16 }
      );
      gsap.fromTo(
        footerRef.current,
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', delay: 0.3 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const triggerExit = (callback: () => void) => {
    if (leavingRef.current || !containerRef.current) {
      callback();
      return;
    }
    leavingRef.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      callback();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        leavingRef.current = false;
        callback();
      },
    });

    tl.to(
      [headlineRef.current, brandRef.current, footerRef.current],
      {
        y: -22,
        opacity: 0,
        duration: 0.28,
        stagger: 0.03,
        ease: 'power2.in',
      },
      0
    )
      .to(
        bgRef.current,
        {
          scale: 1.06,
          duration: 0.45,
          ease: 'power3.inOut',
        },
        0
      )
      .to(
        containerRef.current,
        {
          yPercent: -100,
          duration: 0.55,
          ease: 'power4.inOut',
        },
        0.1
      );
  };

  return (
    <div
      ref={containerRef}
      className="md:hidden fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#111315] text-white"
    >
      <div className="relative min-h-[100dvh] w-full flex flex-col justify-between px-6 pt-12 pb-10">
        {/* Full-bleed background photography */}
        <div
          ref={bgRef}
          className="absolute inset-0 overflow-hidden pointer-events-none will-change-transform"
        >
          <SafeImage
            src={HERO_IMAGE}
            alt="Golden sunlit alpine mountains overlooking a valley of white canvas yurts"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/22 to-black/78"
          />
        </div>

        {/* Top centered brand wordmark in signature lime highlight */}
        <div className="relative z-10 pt-2 text-center">
          <p
            ref={brandRef}
            className="font-display text-2xl font-bold tracking-tight text-[#DDF25F] drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]"
          >
            Wayfare.
          </p>

          <h1
            ref={headlineRef}
            className="mt-7 font-display font-bold tracking-[-0.04em] leading-[0.98] text-[clamp(2.85rem,12.5vw,3.8rem)] text-white text-balance drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)]"
          >
            Find Your
            <span className="block">Perfect</span>
            <span className="block">Place to</span>
            <span className="block">Stay</span>
          </h1>
        </div>

        {/* Bottom CTA anchored comfortably above safe area */}
        <div ref={footerRef} className="relative z-10 pt-16 pb-2 space-y-4">
          <button
            type="button"
            onClick={() => triggerExit(onGetStarted)}
            className="w-full h-14 rounded-full bg-[#DDF25F] text-[#111315] text-[15px] font-semibold tracking-tight active:scale-[0.98] transition-transform shadow-[0_14px_34px_-12px_rgba(221,242,95,0.45)] cursor-pointer"
          >
            Get Started
          </button>

          <p className="text-center text-xs text-white/85">
            Already booked a stay?{' '}
            <button
              type="button"
              onClick={() => triggerExit(onViewTrips)}
              className="font-semibold text-[#DDF25F] underline underline-offset-4 cursor-pointer"
            >
              View my trips
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
