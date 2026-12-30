import { useState } from 'react';
import { HERO_IMAGE } from '../data/destinations';
import { BudgetBand, FilterState, SeasonOption, TripCategory } from '../types/travel';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onExplore: (partial: Partial<FilterState>) => void;
}

export function HeroSection({ onExplore }: HeroSectionProps) {
  const [activity, setActivity] = useState<TripCategory | 'All'>('All');
  const [location, setLocation] = useState('');
  const [season, setSeason] = useState<SeasonOption>('Any Month');
  const [budget, setBudget] = useState<BudgetBand>('Any');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExplore({
      category: activity,
      query: location.trim(),
      season,
      budget,
      savedOnly: false,
    });
  };

  return (
    <section
      id="top"
      className="relative w-full min-h-[86svh] md:min-h-[92svh] flex flex-col justify-between overflow-hidden bg-[#1a1d21]"
    >
      {/* Full-bleed background photograph */}
      <SafeImage
        src={HERO_IMAGE}
        alt="Golden-hour sunlit mountain slopes and snow-capped alpine peaks overlooking a valley of white canvas yurts in Kazakhstan"
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Measured scrims for crisp WCAG AA legibility across all tones */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/70"
      />

      {/* Top spacer matching header height */}
      <div className="h-20 shrink-0 relative z-10" />

      {/* Centered monumental headline */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 py-12 md:py-16">
        <h1 className="font-display text-white font-semibold tracking-[-0.04em] leading-[0.95] text-[clamp(4.25rem,11.5vw,8.75rem)] text-balance drop-shadow-[0_2px_24px_rgba(0,0,0,0.28)]">
          Travel
        </h1>
        <p className="mt-5 max-w-[46ch] text-white/92 text-base md:text-lg leading-relaxed font-normal drop-shadow-[0_1px_12px_rgba(0,0,0,0.45)]">
          Travel with intention. Discover boutique stays, curated open trips,
          and quiet mountain retreats in one place.
        </p>
      </div>

      {/* Flush bottom glass search strip — iconic reference signature */}
      <form
        onSubmit={handleSubmit}
        aria-label="Search trips and boutique stays"
        className="relative z-10 w-full border-t border-white/20 bg-black/45 backdrop-blur-md"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {/* Segment 1: Stay / Trip Type */}
          <label className="group flex flex-col justify-center px-6 py-4 md:py-5 border-b sm:border-r border-white/15 cursor-pointer hover:bg-white/5 transition-colors">
            <span className="text-[11px] font-medium text-white/70 tracking-wide">
              Activity / Stay
            </span>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as TripCategory | 'All')}
              className="mt-1 bg-transparent text-white text-sm font-medium focus:outline-none appearance-none cursor-pointer pr-4"
            >
              <option value="All" className="text-[#111315]">
                All stays &amp; trips
              </option>
              <option value="Boutique Hotel" className="text-[#111315]">
                Boutique Hotel
              </option>
              <option value="Open Trip" className="text-[#111315]">
                Open Trip
              </option>
              <option value="Private Retreat" className="text-[#111315]">
                Private Retreat
              </option>
            </select>
          </label>

          {/* Segment 2: Location */}
          <label className="group flex flex-col justify-center px-6 py-4 md:py-5 border-b lg:border-r border-white/15 cursor-text hover:bg-white/5 transition-colors">
            <span className="text-[11px] font-medium text-white/70 tracking-wide">
              Location
            </span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Kazakhstan, Bali, Sumba..."
              className="mt-1 bg-transparent text-white placeholder:text-white/60 text-sm font-medium focus:outline-none w-full"
            />
          </label>

          {/* Segment 3: Season / Dates */}
          <label className="group flex flex-col justify-center px-6 py-4 md:py-5 border-b sm:border-b-0 sm:border-r border-white/15 cursor-pointer hover:bg-white/5 transition-colors">
            <span className="text-[11px] font-medium text-white/70 tracking-wide">
              Date / Season
            </span>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as SeasonOption)}
              className="mt-1 bg-transparent text-white text-sm font-medium focus:outline-none appearance-none cursor-pointer pr-4"
            >
              <option value="Any Month" className="text-[#111315]">
                Anytime · 2–5 nights
              </option>
              <option value="Jun – Aug" className="text-[#111315]">
                Jun – Aug
              </option>
              <option value="Sep – Nov" className="text-[#111315]">
                Sep – Nov
              </option>
              <option value="Dec – Feb" className="text-[#111315]">
                Dec – Feb
              </option>
            </select>
          </label>

          {/* Segment 4: Budget */}
          <label className="group flex flex-col justify-center px-6 py-4 md:py-5 border-b lg:border-b-0 lg:border-r border-white/15 cursor-pointer hover:bg-white/5 transition-colors">
            <span className="text-[11px] font-medium text-white/70 tracking-wide">
              Budget / Night
            </span>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value as BudgetBand)}
              className="mt-1 bg-transparent text-white text-sm font-medium focus:outline-none appearance-none cursor-pointer pr-4 tabular-nums"
            >
              <option value="Any" className="text-[#111315]">
                $150 – $600
              </option>
              <option value="Under $180" className="text-[#111315]">
                Under $180
              </option>
              <option value="$180 – $350" className="text-[#111315]">
                $180 – $350
              </option>
              <option value="$350+" className="text-[#111315]">
                $350+
              </option>
            </select>
          </label>

          {/* Segment 5: High-contrast white Explore CTA */}
          <button
            type="submit"
            className="sm:col-span-2 lg:col-span-1 flex items-center justify-center bg-white text-[#111315] hover:bg-neutral-100 active:bg-neutral-200 text-sm font-semibold py-5 lg:py-0 px-8 transition-colors cursor-pointer whitespace-nowrap"
          >
            Explore
          </button>
        </div>
      </form>
    </section>
  );
}
