import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { X } from 'lucide-react';
import { Destination } from '../types/travel';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(CustomEase);

// Signature slow-lift -> rapid ramp -> magnetic settle bezier curve
const BEZEL_EASE = CustomEase.create('wayfareBezel', '0.72, 0.02, 0.16, 1');

export type NavItemId =
  | 'trips'
  | 'saved'
  | 'explore'
  | 'popular'
  | 'stays'
  | 'account'
  | 'policies';

interface FullscreenNavProps {
  isOpen: boolean;
  destinations: Destination[];
  savedCount: number;
  tripsCount: number;
  userLabel?: string;
  onClose: () => void;
  onNavigate: (item: NavItemId) => void;
  onSelectDestination: (destinationId: string) => void;
}

interface NavEntry {
  id: NavItemId;
  label: string;
  carouselIndex: number;
}

const CARD_WIDTH = 236;
const CARD_GAP = 22;
const STEP = CARD_WIDTH + CARD_GAP;

function wrapMod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export function FullscreenNav({
  isOpen,
  destinations,
  savedCount,
  tripsCount,
  userLabel,
  onClose,
  onNavigate,
  onSelectDestination,
}: FullscreenNavProps) {
  const [rendered, setRendered] = useState(isOpen);
  const [activeId, setActiveId] = useState<NavItemId>('popular');

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const ambientBgRef = useRef<HTMLDivElement | null>(null);
  const navListRef = useRef<HTMLUListElement | null>(null);
  const highlightRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<Partial<Record<NavItemId, HTMLButtonElement | null>>>({});
  const leftRailRef = useRef<HTMLDivElement | null>(null);
  const rightRailRef = useRef<HTMLDivElement | null>(null);
  const leftCardsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const rightCardsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const mobilePreviewRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileCardImgRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Cached quick setters for zero-lag magnetic pivot tracking
  const pivotSetters = useRef<{
    x: gsap.QuickToFunc;
    y: gsap.QuickToFunc;
    w: gsap.QuickToFunc;
    h: gsap.QuickToFunc;
  } | null>(null);

  const scrollState = useRef({
    current: 0,
    target: 0,
    velocity: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartTarget: 0,
    dragDistance: 0,
  });

  const touchState = useRef({
    active: false,
    startX: 0,
    startY: 0,
    didSlide: false,
    lastHoverId: 'popular' as NavItemId,
  });

  const navItems: NavEntry[] = useMemo(
    () => [
      {
        id: 'explore',
        label: 'Explore',
        carouselIndex: 0,
      },
      {
        id: 'saved',
        label: `Saved (${savedCount})`,
        carouselIndex: 1,
      },
      {
        id: 'trips',
        label: tripsCount > 0 ? `My trips (${tripsCount})` : 'My trips',
        carouselIndex: 2,
      },
      {
        id: 'popular',
        label: 'Popular',
        carouselIndex: 3,
      },
      {
        id: 'stays',
        label: 'Stays',
        carouselIndex: 4,
      },
      {
        id: 'account',
        label: userLabel ? userLabel : 'Account',
        carouselIndex: 5,
      },
      {
        id: 'policies',
        label: 'Privacy & Terms',
        carouselIndex: 0,
      },
    ],
    [savedCount, tripsCount, userLabel]
  );

  const railItems = useMemo(() => [...destinations, ...destinations], [destinations]);
  const cycleSpan = destinations.length * STEP;

  const activeEntry = useMemo(
    () => navItems.find((item) => item.id === activeId) ?? navItems[3],
    [navItems, activeId]
  );

  const activeDestIndex = activeEntry.carouselIndex % destinations.length;
  const activePreviewDest = destinations[activeDestIndex] ?? destinations[0];

  // Ultra-responsive magnetic pivot highlight (zero lag on rapid thumb slide or mouse hover!)
  const moveHighlight = useCallback((id: NavItemId, immediate = false) => {
    const btn = itemRefs.current[id];
    const list = navListRef.current;
    const highlight = highlightRef.current;
    if (!btn || !list || !highlight) return;

    const x = btn.offsetLeft;
    const y = btn.offsetTop;
    const w = btn.offsetWidth;
    const h = btn.offsetHeight;

    if (immediate || !pivotSetters.current) {
      gsap.set(highlight, { x, y, width: w, height: h, opacity: 1 });
      if (pivotSetters.current) {
        pivotSetters.current.x(x);
        pivotSetters.current.y(y);
        pivotSetters.current.w(w);
        pivotSetters.current.h(h);
      }
      return;
    }

    pivotSetters.current.x(x);
    pivotSetters.current.y(y);
    pivotSetters.current.w(w);
    pivotSetters.current.h(h);
  }, []);

  // Graphic Bezier ramp + zoom settle for the mobile preview image carousel
  const glideMobilePreview = useCallback(
    (destIdx: number, immediate = false) => {
      const track = mobileTrackRef.current;
      const wrapper = mobilePreviewRef.current;
      if (!track || !wrapper) return;

      const cardWidth = 244;
      const gap = 16;
      const cardStep = cardWidth + gap;
      const center = wrapper.clientWidth / 2;
      const targetX = center - (destIdx * cardStep + cardWidth / 2);

      if (immediate) {
        gsap.set(track, { x: targetX });
      } else {
        gsap.to(track, {
          x: targetX,
          duration: 0.72,
          ease: BEZEL_EASE,
          overwrite: 'auto',
        });
      }

      // Graphic zoom-in -> settle on active destination photo, pull back on neighbors
      mobileCardImgRefs.current.forEach((imgWrap, i) => {
        if (!imgWrap) return;
        const isActive = i === destIdx;
        if (immediate) {
          gsap.set(imgWrap, { scale: isActive ? 1.0 : 1.12 });
        } else {
          gsap.fromTo(
            imgWrap,
            { scale: isActive ? 1.18 : 1.06 },
            {
              scale: isActive ? 1.0 : 1.1,
              duration: 0.85,
              ease: BEZEL_EASE,
              overwrite: 'auto',
            }
          );
        }
      });
    },
    []
  );

  // Subtle ambient background drift synced to active nav selection
  useEffect(() => {
    if (!rendered || !isOpen || !ambientBgRef.current) return;
    const shiftY = (activeDestIndex - 2.5) * -10;
    const shiftX = (activeDestIndex % 2 === 0 ? -1 : 1) * 14;
    gsap.to(ambientBgRef.current, {
      x: shiftX,
      y: shiftY,
      scale: 1.14,
      duration: 1.1,
      ease: BEZEL_EASE,
      overwrite: 'auto',
    });
  }, [activeDestIndex, rendered, isOpen]);

  // Mount/unmount GSAP curtain transitions
  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setActiveId('popular');
      return;
    }
    if (!rendered || !overlayRef.current) return;

    const tl = gsap.timeline({
      onComplete: () => {
        pivotSetters.current = null;
        setRendered(false);
      },
    });

    tl.to(
      [leftRailRef.current, rightRailRef.current, mobilePreviewRef.current].filter(Boolean),
      { opacity: 0, scale: 0.94, duration: 0.24, ease: 'power3.in' },
      0
    )
      .to(
        navListRef.current,
        { y: 20, opacity: 0, duration: 0.22, ease: 'power2.in' },
        0
      )
      .to(
        overlayRef.current,
        { opacity: 0, duration: 0.3, ease: BEZEL_EASE },
        0.04
      );

    return () => {
      tl.kill();
    };
  }, [isOpen, rendered]);

  // Entrance animations + initialize snappy quickTo pivot setters
  useEffect(() => {
    if (!rendered || !isOpen || !overlayRef.current) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    scrollState.current.current = 0;
    scrollState.current.target = 0;
    scrollState.current.velocity = 0;
    touchState.current.lastHoverId = 'popular';

    if (highlightRef.current) {
      pivotSetters.current = {
        x: gsap.quickTo(highlightRef.current, 'x', {
          duration: 0.17,
          ease: 'power3.out',
        }),
        y: gsap.quickTo(highlightRef.current, 'y', {
          duration: 0.17,
          ease: 'power3.out',
        }),
        w: gsap.quickTo(highlightRef.current, 'width', {
          duration: 0.17,
          ease: 'power3.out',
        }),
        h: gsap.quickTo(highlightRef.current, 'height', {
          duration: 0.17,
          ease: 'power3.out',
        }),
      };
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.38, ease: 'power3.out' }
      );

      gsap.fromTo(
        topBarRef.current,
        { y: -14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: BEZEL_EASE, delay: 0.05 }
      );

      const buttons = navItems
        .map((n) => itemRefs.current[n.id])
        .filter(Boolean);

      gsap.fromTo(
        buttons,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.032,
          ease: 'power4.out',
          delay: 0.05,
        }
      );

      if (leftRailRef.current) {
        gsap.fromTo(
          leftRailRef.current,
          { x: -72, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.9, ease: BEZEL_EASE, delay: 0.1 }
        );
      }

      if (rightRailRef.current) {
        gsap.fromTo(
          rightRailRef.current,
          { x: 72, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.9, ease: BEZEL_EASE, delay: 0.1 }
        );
      }

      if (mobilePreviewRef.current) {
        gsap.fromTo(
          mobilePreviewRef.current,
          { y: 28, opacity: 0, scale: 0.96 },
          { y: 0, opacity: 1, scale: 1, duration: 0.68, ease: BEZEL_EASE, delay: 0.12 }
        );
      }
    }, overlayRef);

    const raf = requestAnimationFrame(() => {
      moveHighlight('popular', true);
      glideMobilePreview(3, true);
    });
    const timer = window.setTimeout(() => {
      moveHighlight('popular', true);
      glideMobilePreview(3, true);
    }, 80);

    const handleResize = () => {
      moveHighlight(activeId, true);
      glideMobilePreview(activeDestIndex, true);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      ctx.revert();
    };
  }, [rendered, isOpen]);

  // Synchronize pivot + both carousels whenever active item changes
  useEffect(() => {
    if (!rendered || !isOpen) return;
    moveHighlight(activeId);
    glideMobilePreview(activeDestIndex);
    scrollState.current.target = activeEntry.carouselIndex * STEP;
  }, [activeId, activeDestIndex, activeEntry.carouselIndex, rendered, isOpen, moveHighlight, glideMobilePreview]);

  // Desktop flanking rail bezel-smooth inertial ticker with subtle zoom depth
  useEffect(() => {
    if (!rendered || !isOpen || cycleSpan === 0) return;

    const tick = () => {
      const s = scrollState.current;
      const diff = s.target - s.current;
      const lerp = s.isDragging ? 0.28 : 0.1;
      s.velocity = diff * lerp;
      s.current += s.velocity;

      const skew = gsap.utils.clamp(-4, 4, s.velocity * 0.11);
      const count = railItems.length;
      const totalWidth = count * STEP;

      leftCardsRef.current.forEach((card, i) => {
        if (!card) return;
        const rawX = wrapMod(i * STEP - s.current, totalWidth);
        const wrappedX = rawX > totalWidth / 2 ? rawX - totalWidth : rawX;
        const distFromEdge = Math.abs(wrappedX) / totalWidth;
        const scale = 1 - Math.min(0.12, distFromEdge * 0.35);
        gsap.set(card, { x: -wrappedX, skewX: skew, scale });
      });

      rightCardsRef.current.forEach((card, i) => {
        if (!card) return;
        const shiftedIndex = (i + Math.floor(destinations.length / 2)) * STEP;
        const rawX = wrapMod(shiftedIndex + s.current, totalWidth);
        const wrappedX = rawX > totalWidth / 2 ? rawX - totalWidth : rawX;
        const distFromEdge = Math.abs(wrappedX) / totalWidth;
        const scale = 1 - Math.min(0.12, distFromEdge * 0.35);
        gsap.set(card, { x: wrappedX, skewX: -skew, scale });
      });
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [rendered, isOpen, cycleSpan, railItems.length, destinations.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!rendered || !isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = navItems.findIndex((item) => item.id === activeId);
        const nextIdx =
          e.key === 'ArrowDown'
            ? (idx + 1) % navItems.length
            : (idx - 1 + navItems.length) % navItems.length;
        const next = navItems[nextIdx];
        setActiveId(next.id);
        itemRefs.current[next.id]?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rendered, isOpen, activeId, navItems, onClose]);

  const activateHoverItem = (id: NavItemId) => {
    if (touchState.current.lastHoverId === id) return;
    touchState.current.lastHoverId = id;
    setActiveId(id);

    // Move pivot instantaneously via quickTo without waiting for React effect cycle
    moveHighlight(id);

    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(5);
      }
    } catch {
      // Ignore if unsupported
    }
  };

  // True thumb-slide scrubbing over navigation list (zero accidental selection!)
  const handleListTouchStart = (e: React.TouchEvent<HTMLUListElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchState.current.active = true;
    touchState.current.startX = touch.clientX;
    touchState.current.startY = touch.clientY;
    touchState.current.didSlide = false;

    const hit = document.elementFromPoint(touch.clientX, touch.clientY);
    const btn = hit?.closest('button[data-nav-id]') as HTMLButtonElement | null;
    const hitId = btn?.dataset.navId as NavItemId | undefined;
    if (hitId) activateHoverItem(hitId);
  };

  const handleListTouchMove = (e: React.TouchEvent<HTMLUListElement>) => {
    const touch = e.touches[0];
    if (!touch || !touchState.current.active) return;

    const dist = Math.hypot(
      touch.clientX - touchState.current.startX,
      touch.clientY - touchState.current.startY
    );
    if (dist > 8) touchState.current.didSlide = true;

    const hit = document.elementFromPoint(touch.clientX, touch.clientY);
    const btn = hit?.closest('button[data-nav-id]') as HTMLButtonElement | null;
    const hitId = btn?.dataset.navId as NavItemId | undefined;
    if (hitId) activateHoverItem(hitId);
  };

  const handleListTouchEnd = (e: React.TouchEvent<HTMLUListElement>) => {
    const wasSlide = touchState.current.didSlide;
    touchState.current.active = false;
    touchState.current.didSlide = false;
    if (wasSlide) e.preventDefault();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    scrollState.current.target += delta * 0.95;
  };

  const handleDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if ((e.target as HTMLElement).closest('button[data-nav-action="true"]')) {
      return;
    }
    const s = scrollState.current;
    s.isDragging = true;
    s.dragStartX = e.clientX;
    s.dragStartTarget = s.target;
    s.dragDistance = 0;
  };

  const handleDesktopPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const s = scrollState.current;
    if (!s.isDragging) return;
    const dx = e.clientX - s.dragStartX;
    s.dragDistance = Math.max(s.dragDistance, Math.abs(dx));
    s.target = s.dragStartTarget - dx * 1.4;
  };

  const handleDesktopPointerUp = () => {
    const s = scrollState.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    s.target += s.velocity * 5.5;
  };

  const handleCardClick = (destinationId: string) => {
    if (scrollState.current.dragDistance > 8) return;
    onSelectDestination(destinationId);
  };

  if (!rendered) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      onWheel={handleWheel}
      onPointerDown={handleDesktopPointerDown}
      onPointerMove={handleDesktopPointerMove}
      onPointerUp={handleDesktopPointerUp}
      onPointerCancel={handleDesktopPointerUp}
      onPointerLeave={handleDesktopPointerUp}
      className="fixed inset-0 z-50 bg-[#0B0E13] text-white flex flex-col overflow-y-auto lg:overflow-hidden select-none"
    >
      {/* Dynamic subtle ambient blurred backdrop drifting with hovered destination */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          ref={ambientBgRef}
          className="relative w-full h-full will-change-transform scale-110"
        >
          {destinations.map((dest, idx) => (
            <div
              key={`ambient-${dest.id}`}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                idx === activeDestIndex ? 'opacity-30' : 'opacity-0'
              }`}
            >
              <SafeImage
                src={dest.image}
                alt=""
                className="w-full h-full object-cover blur-[38px] saturate-[1.15]"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0E13]/85 via-[#0B0E13]/72 to-[#0B0E13]/92" />
      </div>

      {/* Top minimal chrome */}
      <div
        ref={topBarRef}
        className="relative z-30 flex items-center justify-between px-6 sm:px-10 h-16 sm:h-20 shrink-0"
      >
        <button
          type="button"
          data-nav-action="true"
          onClick={() => {
            onClose();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-semibold tracking-tight text-white hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap"
        >
          Wayfare<span className="text-[#DDF25F]">.</span>
        </button>

        <button
          type="button"
          data-nav-action="true"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full text-white bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors cursor-pointer"
        >
          <X className="w-5 h-5 stroke-[2]" />
        </button>
      </div>

      {/* Main interactive stage */}
      <div className="relative z-20 flex-1 flex flex-col lg:flex-row items-center justify-between lg:justify-center gap-6 lg:gap-0 pb-6 lg:pb-0">
        {/* Desktop Left flanking split carousel */}
        <div
          ref={leftRailRef}
          aria-label="Featured destinations carousel left"
          className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 h-[244px] w-[calc(50%-205px)] overflow-hidden pointer-events-auto will-change-transform"
        >
          <div className="relative w-full h-full">
            {railItems.map((dest, idx) => (
              <button
                key={`left-${dest.id}-${idx}`}
                type="button"
                ref={(el) => {
                  leftCardsRef.current[idx] = el;
                }}
                onClick={() => handleCardClick(dest.id)}
                className="group absolute top-0 right-0 w-[236px] h-[240px] rounded-[22px] overflow-hidden bg-white/5 cursor-grab active:cursor-grabbing will-change-transform focus-visible:outline-white ring-1 ring-white/10"
              >
                <SafeImage
                  src={dest.image}
                  alt={dest.imageAlt}
                  className="w-full h-full object-cover pointer-events-none transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-left opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-xs font-medium text-white truncate">
                    {dest.title}
                  </p>
                  <p className="text-[11px] text-[#DDF25F] tabular-nums font-medium">
                    ${dest.nightlyRate}/night
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center vertical editorial navigation stack with snappy magnetic pivot */}
        <nav
          aria-label="Full-screen menu"
          className="relative z-20 px-6 pt-1 lg:py-4 flex items-center justify-center w-full lg:w-auto"
        >
          <ul
            ref={navListRef}
            onTouchStart={handleListTouchStart}
            onTouchMove={handleListTouchMove}
            onTouchEnd={handleListTouchEnd}
            onTouchCancel={handleListTouchEnd}
            className="relative flex flex-col items-center gap-0.5 sm:gap-1.5 touch-none py-1"
          >
            {/* Zero-lag magnetic highlight pill gliding behind active item */}
            <span
              ref={highlightRef}
              aria-hidden="true"
              className="absolute top-0 left-0 rounded-[14px] bg-[#F2F0EC] pointer-events-none will-change-transform opacity-0 shadow-[0_8px_28px_rgba(242,240,236,0.18)]"
            />

            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id} className="relative z-10">
                  <button
                    type="button"
                    data-nav-action="true"
                    data-nav-id={item.id}
                    ref={(el) => {
                      itemRefs.current[item.id] = el;
                    }}
                    onMouseEnter={() => activateHoverItem(item.id)}
                    onFocus={() => activateHoverItem(item.id)}
                    onClick={() => onNavigate(item.id)}
                    className={`font-display font-semibold tracking-[-0.03em] leading-[1.08] text-[clamp(1.7rem,6.8vw,2.7rem)] px-6 py-2 rounded-[14px] whitespace-nowrap transition-colors duration-100 cursor-pointer tabular-nums ${
                      isActive
                        ? 'text-[#0B0E13]'
                        : 'text-white/88 hover:text-[#0B0E13]'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile bezel-eased zoom destination preview carousel */}
        <div
          ref={mobilePreviewRef}
          className="lg:hidden w-full overflow-hidden pt-1 pb-2 shrink-0"
        >
          <div
            ref={mobileTrackRef}
            className="flex items-center gap-[16px] w-max will-change-transform"
          >
            {destinations.map((dest, idx) => {
              const focused = idx === activeDestIndex;
              return (
                <button
                  key={`mobile-preview-${dest.id}`}
                  type="button"
                  data-nav-action="true"
                  onClick={() => onSelectDestination(dest.id)}
                  className={`relative w-[244px] h-[160px] rounded-[22px] overflow-hidden shrink-0 text-left transition-opacity duration-500 cursor-pointer ring-1 ${
                    focused
                      ? 'opacity-100 ring-white/30 shadow-[0_20px_44px_-16px_rgba(0,0,0,0.65)]'
                      : 'opacity-40 ring-white/10'
                  }`}
                >
                  <div
                    ref={(el) => {
                      mobileCardImgRefs.current[idx] = el;
                    }}
                    className="w-full h-full will-change-transform"
                  >
                    <SafeImage
                      src={dest.image}
                      alt={dest.imageAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/88 via-black/35 to-transparent"
                  />
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-baseline justify-between gap-2">
                    <span className="font-display text-xs font-semibold text-white truncate">
                      {dest.title}
                    </span>
                    <span className="text-[11px] font-semibold text-[#DDF25F] tabular-nums shrink-0">
                      ${dest.nightlyRate}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          {activePreviewDest && (
            <p className="mt-3 text-center text-[11px] text-white/55 tabular-nums px-6">
              Slide across menu · Tap cleanly to open · {activePreviewDest.region}
            </p>
          )}
        </div>

        {/* Desktop Right flanking split carousel */}
        <div
          ref={rightRailRef}
          aria-label="Featured destinations carousel right"
          className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 h-[244px] w-[calc(50%-205px)] overflow-hidden pointer-events-auto will-change-transform"
        >
          <div className="relative w-full h-full">
            {railItems.map((dest, idx) => (
              <button
                key={`right-${dest.id}-${idx}`}
                type="button"
                ref={(el) => {
                  rightCardsRef.current[idx] = el;
                }}
                onClick={() => handleCardClick(dest.id)}
                className="group absolute top-0 left-0 w-[236px] h-[240px] rounded-[22px] overflow-hidden bg-white/5 cursor-grab active:cursor-grabbing will-change-transform focus-visible:outline-white ring-1 ring-white/10"
              >
                <SafeImage
                  src={dest.image}
                  alt={dest.imageAlt}
                  className="w-full h-full object-cover pointer-events-none transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-left opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-xs font-medium text-white truncate">
                    {dest.title}
                  </p>
                  <p className="text-[11px] text-[#DDF25F] tabular-nums font-medium">
                    ${dest.nightlyRate}/night
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop bottom hint */}
      <div className="hidden lg:flex relative z-20 shrink-0 px-10 h-14 items-center justify-between text-xs text-white/50">
        <span>Scroll, drag, or hover items to explore stays</span>
        <span className="tabular-nums">ESC to close</span>
      </div>
    </div>
  );
}
