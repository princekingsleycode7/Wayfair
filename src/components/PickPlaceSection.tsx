import { ArrowUpRight, Bookmark, RotateCcw, Search } from 'lucide-react';
import {
  BudgetBand,
  Destination,
  FilterState,
  SeasonOption,
  TripCategory,
} from '../types/travel';
import { SafeImage } from './SafeImage';

interface PickPlaceSectionProps {
  destinations: Destination[];
  filters: FilterState;
  onFilterChange: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenDestination: (id: string) => void;
  reservationCount: number;
  onOpenTrips: () => void;
}

const CATEGORIES: Array<TripCategory | 'All'> = [
  'All',
  'Boutique Hotel',
  'Open Trip',
  'Private Retreat',
];

export function PickPlaceSection({
  destinations,
  filters,
  onFilterChange,
  onResetFilters,
  savedIds,
  onToggleSave,
  onOpenDestination,
  reservationCount,
  onOpenTrips,
}: PickPlaceSectionProps) {
  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.category !== 'All' ||
    filters.budget !== 'Any' ||
    filters.season !== 'Any Month' ||
    filters.savedOnly;

  return (
    <section
      id="destinations"
      className="w-full bg-[#F4F5F6] py-20 md:py-28 px-5 sm:px-8 border-y border-neutral-200/70"
    >
      <div className="max-w-[1280px] mx-auto">
        {/* Header row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#5A626D] tracking-wide tabular-nums">
              02. Popular Destinations 2026
            </p>
            <h2 className="mt-3 font-display font-medium text-[#111315] tracking-[-0.035em] leading-[1.05] text-[clamp(2.25rem,4.5vw,3.5rem)]">
              Pick the Place
            </h2>
          </div>

          <p className="text-sm md:text-[15px] leading-relaxed text-[#5A626D] max-w-[38ch]">
            Quiet architectural hotels, small-group mountain routes, and coastal
            retreats curated for unhurried stays.
          </p>
        </div>

        {/* Elevated white horizontal filter bar matching reference rhythm */}
        <div className="mt-10 bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <label className="lg:col-span-3 flex flex-col gap-1.5 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:pr-4">
              <span className="text-xs font-semibold text-[#111315]">
                Destination
              </span>
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#5A626D] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  value={filters.query}
                  onChange={(e) => onFilterChange({ query: e.target.value })}
                  placeholder="Find a spot..."
                  className="w-full text-sm text-[#111315] placeholder:text-[#848C96] bg-transparent focus:outline-none"
                />
              </div>
            </label>

            <label className="lg:col-span-2 flex flex-col gap-1.5 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:pr-4">
              <span className="text-xs font-semibold text-[#111315]">
                Category
              </span>
              <select
                value={filters.category}
                onChange={(e) =>
                  onFilterChange({
                    category: e.target.value as TripCategory | 'All',
                  })
                }
                className="w-full text-sm text-[#39404a] bg-transparent focus:outline-none cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All types' : cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="lg:col-span-2 flex flex-col gap-1.5 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:pr-4">
              <span className="text-xs font-semibold text-[#111315]">
                Price / Night
              </span>
              <select
                value={filters.budget}
                onChange={(e) =>
                  onFilterChange({ budget: e.target.value as BudgetBand })
                }
                className="w-full text-sm text-[#39404a] bg-transparent focus:outline-none cursor-pointer tabular-nums"
              >
                <option value="Any">Any budget</option>
                <option value="Under $180">Under $180</option>
                <option value="$180 – $350">$180 – $350</option>
                <option value="$350+">$350+</option>
              </select>
            </label>

            <label className="lg:col-span-3 flex flex-col gap-1.5 pb-1 lg:pb-0 lg:pr-4">
              <span className="text-xs font-semibold text-[#111315]">
                Season
              </span>
              <select
                value={filters.season}
                onChange={(e) =>
                  onFilterChange({ season: e.target.value as SeasonOption })
                }
                className="w-full text-sm text-[#39404a] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="Any Month">Select season</option>
                <option value="Jun – Aug">Jun – Aug</option>
                <option value="Sep – Nov">Sep – Nov</option>
                <option value="Dec – Feb">Dec – Feb</option>
              </select>
            </label>

            <div className="lg:col-span-2 flex items-center justify-end gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  aria-label="Reset filters"
                  className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-neutral-200 text-[#5A626D] hover:text-[#111315] hover:bg-neutral-50 transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const grid = document.getElementById('destination-grid');
                  grid?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                className="flex-1 lg:flex-initial inline-flex items-center justify-center h-10 px-6 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] transition-colors whitespace-nowrap cursor-pointer"
              >
                Discover
              </button>
            </div>
          </div>
        </div>

        {/* Interactive segmented filter row + My Trips button */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter destinations by category"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
          >
            {CATEGORIES.map((category) => {
              const active = !filters.savedOnly && filters.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() =>
                    onFilterChange({ category, savedOnly: false })
                  }
                  className={`h-9 px-4 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111315] text-white'
                      : 'bg-white text-[#5A626D] border border-neutral-200 hover:text-[#111315]'
                  }`}
                >
                  {category === 'All' ? 'All Places' : category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() =>
                onFilterChange({ savedOnly: !filters.savedOnly })
              }
              className={`inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                filters.savedOnly
                  ? 'text-[#1D4ED8] underline underline-offset-4'
                  : 'text-[#5A626D] hover:text-[#111315]'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  filters.savedOnly ? 'fill-current' : ''
                }`}
              />
              <span className="tabular-nums">Saved ({savedIds.length})</span>
            </button>

            <button
              type="button"
              onClick={onOpenTrips}
              className="text-[#111315] hover:text-[#1D4ED8] underline underline-offset-4 whitespace-nowrap cursor-pointer tabular-nums"
            >
              My Trips ({reservationCount})
            </button>
          </div>
        </div>

        {/* 3-column destination & boutique hotel grid */}
        {destinations.length === 0 ? (
          <div className="mt-10 bg-white border border-neutral-200 rounded-2xl py-16 px-6 text-center">
            <p className="font-display text-xl font-medium text-[#111315]">
              No matching stays or trips found
            </p>
            <p className="mt-2 text-sm text-[#5A626D] max-w-md mx-auto">
              {filters.savedOnly
                ? 'Bookmark any stay or trip card to build your shortlist for later.'
                : 'Try broadening your destination search, budget band, or season.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 inline-flex items-center justify-center h-10 px-6 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] transition-colors cursor-pointer"
            >
              Show all destinations
            </button>
          </div>
        ) : (
          <div
            id="destination-grid"
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {destinations.map((dest) => {
              const isSaved = savedIds.includes(dest.id);
              return (
                <article
                  key={dest.id}
                  className="bg-white border border-neutral-200 rounded-2xl p-5 flex flex-col transition-colors hover:border-neutral-300"
                >
                  {/* Header: clean title + unboxed availability & bookmark */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-medium text-[#111315] leading-snug truncate">
                        {dest.title}
                      </h3>
                      <p className="text-xs text-[#5A626D] mt-0.5 truncate">
                        {dest.region}, {dest.country}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-[#5A626D] tabular-nums whitespace-nowrap">
                        {dest.slotsLeft} left
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSave(dest.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${dest.title} from saved`
                            : `Save ${dest.title}`
                        }
                        aria-pressed={isSaved}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors cursor-pointer ${
                          isSaved
                            ? 'border-[#111315] bg-[#111315] text-white'
                            : 'border-neutral-200 text-[#5A626D] hover:text-[#111315] hover:border-neutral-300'
                        }`}
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Photography with measured bottom dark scrim */}
                  <button
                    type="button"
                    onClick={() => onOpenDestination(dest.id)}
                    className="mt-4 relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-100 text-left group cursor-pointer"
                  >
                    <SafeImage
                      src={dest.image}
                      alt={dest.imageAlt}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                    />
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs text-white/95 font-medium tabular-nums">
                      <span>
                        ${dest.nightlyRate}/night
                        <span className="mx-1.5 text-white/50">·</span>
                        {dest.category}
                      </span>
                      <span className="whitespace-nowrap">{dest.datesLabel}</span>
                    </div>
                  </button>

                  {/* Unboxed 3-column architectural spec row */}
                  <div className="mt-4 grid grid-cols-3 gap-2 pb-4 border-b border-neutral-100 text-xs">
                    <div>
                      <span className="block text-[#6B7280]">Accommodation</span>
                      <span className="block mt-0.5 font-medium text-[#111315] truncate">
                        {dest.stayLabel}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[#6B7280]">Transfer</span>
                      <span className="block mt-0.5 font-medium text-[#111315] truncate">
                        {dest.transportLabel}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[#6B7280]">Meals</span>
                      <span className="block mt-0.5 font-medium text-[#111315] truncate">
                        {dest.boardLabel}
                      </span>
                    </div>
                  </div>

                  {/* Card footer: rating + inspect trigger */}
                  <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#5A626D] tabular-nums">
                      <span className="font-semibold text-[#111315]">
                        {dest.rating.toFixed(2)}
                      </span>{' '}
                      · {dest.reviewCount} reviews
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenDestination(dest.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315] hover:text-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>View &amp; Book</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
