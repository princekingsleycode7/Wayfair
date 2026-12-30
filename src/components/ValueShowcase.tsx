import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { STORY_SLIDES } from '../data/destinations';
import { SafeImage } from './SafeImage';

interface ValueShowcaseProps {
  onSelectDestination: (destinationId: string) => void;
  onReserveClick: () => void;
}

export function ValueShowcase({
  onSelectDestination,
  onReserveClick,
}: ValueShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? STORY_SLIDES.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === STORY_SLIDES.length - 1 ? 0 : prev + 1
    );
  };

  const orderedSlides = [
    STORY_SLIDES[activeIndex],
    STORY_SLIDES[(activeIndex + 1) % STORY_SLIDES.length],
    STORY_SLIDES[(activeIndex + 2) % STORY_SLIDES.length],
  ];

  const primary = orderedSlides[0];
  const secondary = orderedSlides[1];
  const tertiary = orderedSlides[2];

  return (
    <section
      id="value"
      className="w-full bg-white py-20 md:py-28 px-5 sm:px-8 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
        {/* Left editorial column */}
        <div className="lg:col-span-4 flex flex-col justify-between lg:min-h-[440px]">
          <div>
            <p className="text-xs font-medium text-[#5A626D] tracking-wide tabular-nums">
              01. Our Value
            </p>
            <h2 className="mt-4 font-display font-medium text-[#111315] tracking-[-0.03em] leading-[1.1] text-[clamp(1.85rem,3vw,2.6rem)] text-balance">
              Not Your Ordinary Travel House
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[#5A626D] max-w-[34ch]">
              {primary.editorialNote}
            </p>

            <div className="mt-8 flex items-center gap-4">
              <button
                type="button"
                onClick={onReserveClick}
                className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reserve a Spot
              </button>
              <button
                type="button"
                onClick={() => onSelectDestination(primary.destinationId)}
                className="text-sm font-medium text-[#111315] underline underline-offset-4 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View story
              </button>
            </div>
          </div>

          <div className="mt-10 lg:mt-14 pt-6 border-t border-neutral-200 flex items-center justify-between gap-4">
            <div className="text-xs text-[#5A626D] tabular-nums">
              <span className="font-semibold text-[#111315]">
                0{activeIndex + 1}
              </span>{' '}
              / 0{STORY_SLIDES.length}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous destination story"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-neutral-200 text-xs font-medium text-[#111315] hover:bg-neutral-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next destination story"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-neutral-200 text-xs font-medium text-[#111315] hover:bg-neutral-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right staggered 3-photo asymmetric editorial gallery */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-12 gap-5 md:gap-6 items-end">
          {/* Primary tall vertical photograph */}
          <button
            type="button"
            onClick={() => onSelectDestination(primary.destinationId)}
            className="sm:col-span-6 text-left group cursor-pointer focus-visible:outline-offset-4 rounded-2xl"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-neutral-100">
              <SafeImage
                src={primary.image}
                alt={primary.imageAlt}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
              />
              <span className="absolute bottom-4 right-4 text-xs font-medium text-white/95 tracking-wide">
                {primary.locationTag}
              </span>
            </div>
            <div className="mt-3.5 px-0.5">
              <h3 className="font-display text-lg font-medium text-[#111315] group-hover:text-[#1D4ED8] transition-colors">
                {primary.title}
              </h3>
              <p className="mt-0.5 text-sm text-[#5A626D]">
                {primary.subtitle}
              </p>
            </div>
          </button>

          {/* Secondary lower offset photograph */}
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % STORY_SLIDES.length)}
            aria-label={`Focus ${secondary.title}`}
            className="sm:col-span-3 text-left group cursor-pointer rounded-2xl"
          >
            <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl bg-neutral-100">
              <SafeImage
                src={secondary.image}
                alt={secondary.imageAlt}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              />
              <span className="absolute bottom-3 left-3 right-3 text-xs font-medium text-white truncate">
                {secondary.locationTag}
              </span>
            </div>
          </button>

          {/* Tertiary elevated offset photograph */}
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 2) % STORY_SLIDES.length)}
            aria-label={`Focus ${tertiary.title}`}
            className="sm:col-span-3 sm:mb-12 text-left group cursor-pointer rounded-2xl"
          >
            <div className="relative aspect-[3/3.6] w-full overflow-hidden rounded-2xl bg-neutral-100">
              <SafeImage
                src={tertiary.image}
                alt={tertiary.imageAlt}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              />
              <span className="absolute bottom-3 left-3 right-3 text-xs font-medium text-white truncate">
                {tertiary.locationTag}
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
