import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Destination } from '../types/travel';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface PopularToursShowcaseProps {
  destinations: Destination[];
  onExploreDestination: (id: string) => void;
  onViewAll: () => void;
}

function getRelativeOffset(index: number, active: number, total: number) {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export function PopularToursShowcase({
  destinations,
  onExploreDestination,
  onViewAll,
}: PopularToursShowcaseProps) {
  // Feature the first 5 iconic stays/trips symmetrically (center card index 2)
  const items = destinations.slice(0, 5);
  const total = items.length;
  const [activeIndex, setActiveIndex] = useState(Math.floor(total / 2));

  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lightRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rimRefs = useRef<Array<HTMLDivElement | null>>([]);
  const hasEnteredRef = useRef(false);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  // Initial stepped responsive position calculator
  const getLayoutProps = (offset: number, width: number) => {
    const abs = Math.abs(offset);
    // Spacing scales cleanly across laptop (1024) to wide desktop (1440+)
    const xStep1 = width >= 1280 ? 286 : width >= 1024 ? 236 : 190;
    const xStep2 = width >= 1280 ? 526 : width >= 1024 ? 430 : 340;

    if (abs === 0) {
      return {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        zIndex: 30,
        blur: 0,
        brightness: 1,
      };
    }
    if (abs === 1) {
      return {
        x: offset * xStep1,
        y: 12,
        scale: 0.87,
        opacity: 0.96,
        zIndex: 20,
        blur: 0,
        brightness: 0.92,
      };
    }
    return {
      x: Math.sign(offset) * xStep2,
      y: 26,
      scale: 0.74,
      opacity: width >= 768 ? 0.86 : 0,
      zIndex: 10,
      blur: 0.5,
      brightness: 0.82,
    };
  };

  // Animate cards into stepped fan layout whenever activeIndex or viewport changes
  const animateDeck = (immediate = false) => {
    const stageWidth = stageRef.current?.clientWidth ?? 1200;

    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const offset = getRelativeOffset(i, activeIndex, total);
      const props = getLayoutProps(offset, stageWidth);

      const vars: gsap.TweenVars = {
        x: props.x,
        y: props.y,
        scale: props.scale,
        opacity: props.opacity,
        zIndex: props.zIndex,
        rotateX: 0,
        rotateY: 0,
        filter: `brightness(${props.brightness}) blur(${props.blur}px)`,
      };

      if (immediate) {
        gsap.set(card, vars);
      } else {
        gsap.to(card, {
          ...vars,
          duration: 0.72,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    });
  };

  // ScrollTrigger center-out stagger entrance on desktop/mobile
  useEffect(() => {
    if (!sectionRef.current || total === 0) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const stageWidth = stageRef.current?.clientWidth ?? 1200;

      const revealCards = (instant = false) => {
        if (hasEnteredRef.current && !instant) return;
        hasEnteredRef.current = true;
        const currentWidth = stageRef.current?.clientWidth ?? 1200;
        const ordered = cardRefs.current
          .map((el, i) => ({
            el,
            i,
            dist: Math.abs(getRelativeOffset(i, activeIndex, total)),
          }))
          .sort((a, b) => a.dist - b.dist);

        ordered.forEach(({ el, i, dist }) => {
          if (!el) return;
          const offset = getRelativeOffset(i, activeIndex, total);
          const props = getLayoutProps(offset, currentWidth);
          const targetVars = {
            x: props.x,
            y: props.y,
            scale: props.scale,
            opacity: props.opacity,
            zIndex: props.zIndex,
            filter: `brightness(${props.brightness}) blur(${props.blur}px)`,
          };
          if (instant) {
            gsap.set(el, targetVars);
          } else {
            gsap.to(el, {
              ...targetVars,
              duration: 0.95,
              delay: dist * 0.09,
              ease: 'power4.out',
            });
          }
        });
      };

      if (prefersReduced) {
        revealCards(true);
        return;
      }

      // Heading subtle upward settle
      gsap.fromTo(
        headingRef.current,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        }
      );

      // Cards start tucked lower and reveal in smooth center-out stagger
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const offset = getRelativeOffset(i, activeIndex, total);
        const props = getLayoutProps(offset, stageWidth);
        gsap.set(card, {
          x: props.x * 0.65,
          y: props.y + 56,
          scale: props.scale * 0.9,
          opacity: 0,
          zIndex: props.zIndex,
        });
      });

      ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top 84%',
        once: true,
        onEnter: () => revealCards(false),
        onEnterBack: () => revealCards(false),
      });

      ScrollTrigger.refresh();
    }, sectionRef);

    const handleResize = () => {
      if (hasEnteredRef.current) animateDeck(true);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, [total]);

  // Smoothly update stepped positions when activeIndex changes post-entrance
  useEffect(() => {
    if (!hasEnteredRef.current) return;
    animateDeck(false);
  }, [activeIndex]);

  // Desktop cursor-reactive specular light + gentle 3D tilt per card
  const handleCardPointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    if (e.pointerType !== 'mouse') return;
    const card = cardRefs.current[idx];
    const light = lightRefs.current[idx];
    const rim = rimRefs.current[idx];
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nx = px / rect.width - 0.5; // -0.5 .. 0.5
    const ny = py / rect.height - 0.5;

    const offset = getRelativeOffset(idx, activeIndex, total);
    const maxTilt = offset === 0 ? 7 : 5;

    gsap.to(card, {
      rotateY: nx * maxTilt * 2,
      rotateX: -ny * maxTilt * 2,
      transformPerspective: 1000,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    if (light) {
      gsap.to(light, {
        opacity: 1,
        background: `radial-gradient(320px circle at ${px}px ${py}px, rgba(255,255,255,0.34), rgba(255,255,255,0.08) 38%, transparent 70%)`,
        duration: 0.25,
        ease: 'power2.out',
      });
    }

    if (rim) {
      gsap.to(rim, {
        opacity: 1,
        background: `radial-gradient(260px circle at ${px}px ${py}px, rgba(255,255,255,0.75), transparent 65%)`,
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };

  const handleCardPointerLeave = (idx: number) => {
    const card = cardRefs.current[idx];
    const light = lightRefs.current[idx];
    const rim = rimRefs.current[idx];
    if (card) {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (light) {
      gsap.to(light, { opacity: 0, duration: 0.4, ease: 'power2.out' });
    }
    if (rim) {
      gsap.to(rim, { opacity: 0, duration: 0.4, ease: 'power2.out' });
    }
  };

  // Subtle drag/swipe support for touchscreens
  const dragStartX = useRef<number | null>(null);
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    dragStartX.current = e.clientX;
  };
  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 42) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  if (items.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="popular-tours"
      className="relative w-full bg-white py-20 md:py-28 overflow-x-clip"
    >
      {/* Centered editorial headline matching reference typography */}
      <div
        ref={headingRef}
        className="max-w-[900px] mx-auto px-5 text-center"
      >
        <p className="text-xs font-medium text-[#5A626D] tracking-wide">
          Your Journey
        </p>
        <h2 className="mt-4 font-display font-medium text-[#111315] tracking-[-0.03em] leading-[1.06] text-[clamp(2.25rem,5vw,3.9rem)] text-balance">
          Discover{' '}
          <span
            className="italic font-medium text-[#111315]"
            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
          >
            Our Most
            <br className="hidden sm:inline" /> Popular
          </span>{' '}
          Tours
        </h2>
      </div>

      {/* Symmetric 5-card stepped perspective stage */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        className="relative mt-14 md:mt-16 h-[430px] sm:h-[455px] md:h-[470px] w-full max-w-[1440px] mx-auto flex items-center justify-center touch-pan-y"
        style={{ perspective: '1200px' }}
      >
        {items.map((dest, idx) => {
          const offset = getRelativeOffset(idx, activeIndex, total);
          const isCenter = offset === 0;

          return (
            <div
              key={dest.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onPointerMove={(e) => handleCardPointerMove(e, idx)}
              onPointerLeave={() => handleCardPointerLeave(idx)}
              onClick={() => {
                if (!isCenter) setActiveIndex(idx);
              }}
              className={`absolute w-[280px] sm:w-[304px] md:w-[318px] h-[410px] sm:h-[430px] md:h-[448px] rounded-[24px] p-[1px] will-change-transform ${
                isCenter
                  ? 'shadow-[0_28px_70px_-20px_rgba(17,19,21,0.34)]'
                  : 'shadow-[0_18px_40px_-24px_rgba(17,19,21,0.28)] cursor-pointer'
              }`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Cursor-reactive subtle rim glow border */}
              <div
                ref={(el) => {
                  rimRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[24px] opacity-0"
              />

              {/* Inner card clip container */}
              <div className="relative w-full h-full rounded-[23px] overflow-hidden bg-[#1a1e24] flex flex-col justify-end">
                <SafeImage
                  src={dest.image}
                  alt={dest.imageAlt}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />

                {/* Measured scrim for crisp text legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/38 to-black/10"
                />

                {/* Cursor-reactive soft specular light overlay */}
                <div
                  ref={(el) => {
                    lightRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen"
                />

                {/* Card content */}
                <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-3 text-white">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg sm:text-[19px] font-medium tracking-tight truncate">
                      {dest.title}
                    </h3>
                    <span className="text-sm font-semibold tabular-nums text-white/95 shrink-0">
                      ${dest.nightlyRate}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-white/82 line-clamp-2">
                    {dest.summary}
                  </p>

                  <p className="text-[11px] font-medium text-white/75 flex items-center gap-2 tabular-nums">
                    <span>{dest.category}</span>
                    <span aria-hidden="true" className="text-white/40">
                      ·
                    </span>
                    <span>{dest.defaultDuration}</span>
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isCenter) {
                        onExploreDestination(dest.id);
                      } else {
                        setActiveIndex(idx);
                      }
                    }}
                    className="mt-1 w-full h-11 rounded-full bg-white text-[#111315] hover:bg-neutral-100 active:scale-[0.99] text-sm font-medium transition-all cursor-pointer whitespace-nowrap"
                  >
                    Explore
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom control row: Prev arrow · View More Tours · Next arrow */}
      <div className="mt-10 md:mt-12 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Show previous tour"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-neutral-300 text-[#111315] hover:border-[#111315] hover:bg-neutral-50 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onViewAll}
          className="text-sm font-medium text-[#111315] hover:text-[#1D4ED8] underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap"
        >
          View More Tours
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Show next tour"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-neutral-300 text-[#111315] hover:border-[#111315] hover:bg-neutral-50 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
