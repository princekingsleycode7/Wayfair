import { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  Compass,
  Heart,
  Home,
  Menu,
  Mountain,
  Search,
  Sparkles,
  Star,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Destination, Reservation, TripCategory } from '../types/travel';
import { SafeImage } from './SafeImage';

export type MobileTab = 'home' | 'explore' | 'saved' | 'trips';

interface MobileExperienceProps {
  destinations: Destination[];
  savedIds: string[];
  reservations: Reservation[];
  activeTab: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  onToggleSave: (id: string) => void;
  onSelectDestination: (id: string) => void;
  onCancelReservation: (confirmationCode: string) => void;
  onOpenFullMenu: () => void;
  onShowIntro?: () => void;
  onOpenAccount?: () => void;
  onOpenLegal?: () => void;
  userLabel?: string;
}

const CATEGORY_CHIPS: Array<{
  id: TripCategory | 'All';
  label: string;
  Icon: typeof Building2;
}> = [
  { id: 'All', label: 'All Stays', Icon: Compass },
  { id: 'Boutique Hotel', label: 'Hotels', Icon: Building2 },
  { id: 'Open Trip', label: 'Trips', Icon: Mountain },
  { id: 'Private Retreat', label: 'Retreats', Icon: Sparkles },
];

export function MobileExperience({
  destinations,
  savedIds,
  reservations,
  activeTab,
  onTabChange,
  onToggleSave,
  onSelectDestination,
  onCancelReservation,
  onOpenFullMenu,
  onShowIntro,
  onOpenAccount,
  onOpenLegal,
  userLabel,
}: MobileExperienceProps) {
  const [category, setCategory] = useState<TripCategory | 'All'>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (q) {
        const hay = `${d.title} ${d.region} ${d.country} ${d.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [destinations, category, query]);

  const savedList = useMemo(
    () => destinations.filter((d) => savedIds.includes(d.id)),
    [destinations, savedIds]
  );

  const recommended = filtered[0] ?? destinations[0];
  const quickPicks = useMemo(() => {
    const rest = filtered.filter((d) => d.id !== recommended?.id);
    return rest.length > 0 ? rest : destinations.slice(1, 5);
  }, [filtered, recommended, destinations]);

  return (
    <div className="md:hidden min-h-[100dvh] overflow-x-clip bg-[#F7F7F5] text-[#111315] pb-28">
      {/* Compact native top bar */}
      <header className="sticky top-0 z-30 bg-[#F7F7F5]/92 backdrop-blur-md px-5 h-14 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (activeTab === 'home' && onShowIntro) {
              onShowIntro();
            } else {
              onTabChange('home');
            }
          }}
          className="flex flex-col text-left cursor-pointer"
        >
          <span className="font-display text-lg font-semibold tracking-tight leading-none text-[#111315]">
            Wayfare
          </span>
          <span className="text-[11px] text-[#6B7280] mt-0.5 leading-none">
            {activeTab === 'home' && 'Choose your next journey'}
            {activeTab === 'explore' && 'All curated stays'}
            {activeTab === 'saved' && `${savedList.length} saved stays`}
            {activeTab === 'trips' && `${reservations.length} booked trips`}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Search destinations"
            onClick={() => onTabChange('explore')}
            className="w-10 h-10 rounded-full bg-white border border-neutral-200/80 flex items-center justify-center text-[#111315] active:scale-95 transition-transform cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            aria-label="Open full-screen menu"
            onClick={onOpenFullMenu}
            className="w-10 h-10 rounded-full bg-white border border-neutral-200/80 flex items-center justify-center text-[#111315] active:scale-95 transition-transform cursor-pointer"
          >
            <Menu className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* Main dynamic mobile tab content */}
      <main className="px-5 pt-3">
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Editorial headline with signature soft lime highlight */}
            <div className="pt-1">
              <h1 className="font-display text-[32px] font-medium tracking-[-0.03em] leading-[1.08] text-[#111315]">
                Find The
                <span className="block mt-1">
                  <span className="inline-block bg-[#DDF25F] px-2 -mx-1 rounded-lg">
                    Perfect
                  </span>{' '}
                  Place
                </span>
              </h1>
            </div>

            {/* Interactive category chips matching reference pills */}
            <div
              role="tablist"
              aria-label="Browse stay categories"
              className="flex items-center gap-2.5 overflow-x-auto no-scrollbar -mx-5 px-5 py-0.5"
            >
              {CATEGORY_CHIPS.map(({ id, label, Icon }) => {
                const active = category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(id)}
                    className={`inline-flex items-center gap-2 h-11 pl-1.5 pr-4 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'bg-[#111315] text-white shadow-[0_8px_20px_-8px_rgba(17,19,21,0.45)]'
                        : 'bg-white text-[#39404a] border border-neutral-200/80'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        active ? 'bg-white text-[#111315]' : 'bg-[#F4F5F6] text-[#111315]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Recommended hero card matching reference Screen 2 */}
            {recommended && (
              <section aria-label="Recommended stay">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display text-base font-semibold text-[#111315]">
                    Recommended
                  </h2>
                  <button
                    type="button"
                    onClick={() => onTabChange('explore')}
                    className="text-xs font-medium text-[#5A626D] active:text-[#111315] cursor-pointer"
                  >
                    See all
                  </button>
                </div>

                <div className="bg-white rounded-[26px] p-2.5 border border-neutral-200/70 shadow-[0_14px_34px_-18px_rgba(17,19,21,0.16)]">
                  <div className="relative aspect-[16/11] w-full rounded-[20px] overflow-hidden bg-neutral-100">
                    <button
                      type="button"
                      onClick={() => onSelectDestination(recommended.id)}
                      className="block w-full h-full cursor-pointer"
                    >
                      <SafeImage
                        src={recommended.image}
                        alt={recommended.imageAlt}
                        loading="eager"
                        className="w-full h-full object-cover"
                      />
                    </button>

                    {/* Rating overlay badge */}
                    <div className="pointer-events-none absolute top-3 left-3 h-8 px-3 rounded-full bg-white/95 backdrop-blur-sm flex items-center gap-1 text-xs font-semibold text-[#111315] tabular-nums shadow-sm">
                      <Star className="w-3.5 h-3.5 fill-[#F5B400] text-[#F5B400]" />
                      <span>{recommended.rating.toFixed(1)}</span>
                    </div>

                    {/* Save heart button — 40px touch target */}
                    <button
                      type="button"
                      aria-label={
                        savedIds.includes(recommended.id)
                          ? `Remove ${recommended.title} from saved`
                          : `Save ${recommended.title}`
                      }
                      onClick={() => onToggleSave(recommended.id)}
                      className={`absolute top-2.5 right-2.5 w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-sm ${
                        savedIds.includes(recommended.id)
                          ? 'bg-[#111315] text-white'
                          : 'bg-white/95 text-[#111315]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          savedIds.includes(recommended.id) ? 'fill-current' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* Clean card bottom info bar */}
                  <button
                    type="button"
                    onClick={() => onSelectDestination(recommended.id)}
                    className="w-full flex items-center justify-between gap-3 px-2 pt-3 pb-1.5 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#F4F5F6] flex items-center justify-center shrink-0 text-[#111315]">
                        <BedDouble className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-[15px] font-semibold text-[#111315] truncate">
                          {recommended.title}
                        </p>
                        <p className="text-xs text-[#6B7280] truncate">
                          {recommended.region}, {recommended.country}
                        </p>
                      </div>
                    </div>

                    <span className="font-display text-lg font-semibold text-[#111315] tabular-nums shrink-0">
                      ${recommended.nightlyRate}
                    </span>
                  </button>
                </div>
              </section>
            )}

            {/* Quick Stays horizontal swipe strip */}
            <section aria-label="Curated quick stays">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-base font-semibold text-[#111315]">
                  Curated Stays
                </h2>
                <button
                  type="button"
                  onClick={() => onTabChange('explore')}
                  className="text-xs font-medium text-[#5A626D] active:text-[#111315] cursor-pointer"
                >
                  View all
                </button>
              </div>

              <div className="flex gap-3.5 overflow-x-auto no-scrollbar -mx-5 px-5 pb-1">
                {quickPicks.map((dest) => {
                  const isSaved = savedIds.includes(dest.id);
                  return (
                    <div
                      key={dest.id}
                      className="w-[218px] shrink-0 bg-white rounded-[22px] p-2 border border-neutral-200/70"
                    >
                      <div className="relative aspect-[4/3] w-full rounded-[16px] overflow-hidden bg-neutral-100">
                        <button
                          type="button"
                          onClick={() => onSelectDestination(dest.id)}
                          className="block w-full h-full cursor-pointer"
                        >
                          <SafeImage
                            src={dest.image}
                            alt={dest.imageAlt}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <button
                          type="button"
                          aria-label={isSaved ? 'Unsave stay' : 'Save stay'}
                          onClick={() => onToggleSave(dest.id)}
                          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-[#111315] text-white'
                              : 'bg-white/90 text-[#111315]'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                          />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectDestination(dest.id)}
                        className="w-full px-1.5 pt-2.5 pb-1 text-left cursor-pointer"
                      >
                        <p className="font-display text-sm font-semibold text-[#111315] truncate">
                          {dest.title}
                        </p>
                        <div className="mt-1 flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
                          <span className="truncate">{dest.region}</span>
                          <span className="font-semibold text-[#111315] shrink-0 ml-2">
                            ${dest.nightlyRate}
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Primary obsidian pill CTA matching Screen 1 */}
            <button
              type="button"
              onClick={() => onTabChange('explore')}
              className="w-full h-14 rounded-full bg-[#111315] text-white pl-2 pr-5 flex items-center justify-between active:scale-[0.99] transition-transform cursor-pointer shadow-[0_14px_30px_-14px_rgba(17,19,21,0.5)]"
            >
              <span className="w-10 h-10 rounded-full bg-[#DDF25F] text-[#111315] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </span>
              <span className="text-sm font-medium">Explore All Stays</span>
              <span className="text-white/60 text-sm tracking-tighter">››</span>
            </button>
          </div>
        )}

        {activeTab === 'explore' && (
          <div className="space-y-4">
            {/* Clean search input */}
            <div className="flex items-center gap-2.5 h-12 px-4 rounded-full bg-white border border-neutral-200/80">
              <Search className="w-4 h-4 text-[#6B7280] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search destinations or hotels..."
                className="flex-1 bg-transparent text-sm text-[#111315] placeholder:text-[#8A929E] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery('')}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#6B7280]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category filter chips */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 py-0.5">
              {CATEGORY_CHIPS.map(({ id, label, Icon }) => {
                const active = category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCategory(id)}
                    className={`inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#111315] text-white'
                        : 'bg-white text-[#39404a] border border-neutral-200/80'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {filtered.length === 0 ? (
              <div className="bg-white rounded-[24px] p-10 text-center border border-neutral-200/70">
                <p className="font-display text-base font-semibold text-[#111315]">
                  No stays match your search
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                  }}
                  className="mt-4 h-10 px-5 rounded-full bg-[#111315] text-white text-xs font-medium cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((dest) => {
                  const isSaved = savedIds.includes(dest.id);
                  return (
                    <div
                      key={dest.id}
                      className="bg-white rounded-[24px] p-2.5 border border-neutral-200/70"
                    >
                      <div className="relative aspect-[16/10] w-full rounded-[18px] overflow-hidden bg-neutral-100">
                        <button
                          type="button"
                          onClick={() => onSelectDestination(dest.id)}
                          className="block w-full h-full cursor-pointer"
                        >
                          <SafeImage
                            src={dest.image}
                            alt={dest.imageAlt}
                            className="w-full h-full object-cover"
                          />
                        </button>
                        <div className="pointer-events-none absolute top-2.5 left-2.5 h-7 px-2.5 rounded-full bg-white/95 flex items-center gap-1 text-[11px] font-semibold text-[#111315] tabular-nums">
                          <Star className="w-3 h-3 fill-[#F5B400] text-[#F5B400]" />
                          <span>{dest.rating.toFixed(1)}</span>
                        </div>
                        <button
                          type="button"
                          aria-label={isSaved ? 'Unsave stay' : 'Save stay'}
                          onClick={() => onToggleSave(dest.id)}
                          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                            isSaved
                              ? 'bg-[#111315] text-white'
                              : 'bg-white/95 text-[#111315]'
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                          />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectDestination(dest.id)}
                        className="w-full flex items-center justify-between gap-3 px-1.5 pt-3 pb-1 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-[15px] font-semibold text-[#111315] truncate">
                            {dest.title}
                          </p>
                          <p className="text-xs text-[#6B7280] truncate">
                            {dest.region} · {dest.category} · {dest.defaultDuration}
                          </p>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <span className="font-display text-base font-semibold text-[#111315]">
                            ${dest.nightlyRate}
                          </span>
                          <span className="block text-[11px] text-[#6B7280]">
                            / night
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="space-y-4">
            <h1 className="font-display text-2xl font-medium tracking-[-0.03em] text-[#111315]">
              Saved Shortlist
            </h1>

            {savedList.length === 0 ? (
              <div className="bg-white rounded-[24px] p-10 text-center border border-neutral-200/70">
                <Heart className="w-7 h-7 mx-auto text-[#6B7280] mb-3" />
                <p className="font-display text-base font-semibold text-[#111315]">
                  No saved stays yet
                </p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Tap the heart icon on any stay to keep it handy here.
                </p>
                <button
                  type="button"
                  onClick={() => onTabChange('explore')}
                  className="mt-5 h-10 px-6 rounded-full bg-[#111315] text-white text-xs font-medium cursor-pointer"
                >
                  Browse stays
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {savedList.map((dest) => (
                  <div
                    key={dest.id}
                    className="flex items-center gap-3.5 bg-white p-2.5 rounded-[22px] border border-neutral-200/70"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDestination(dest.id)}
                      className="w-24 h-20 rounded-[16px] overflow-hidden shrink-0 cursor-pointer"
                    >
                      <SafeImage
                        src={dest.image}
                        alt={dest.imageAlt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDestination(dest.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <p className="font-display text-sm font-semibold text-[#111315] truncate">
                        {dest.title}
                      </p>
                      <p className="text-xs text-[#6B7280] truncate">
                        {dest.region}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#111315] tabular-nums">
                        ${dest.nightlyRate} / night
                      </p>
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${dest.title}`}
                      onClick={() => onToggleSave(dest.id)}
                      className="w-9 h-9 rounded-full bg-[#111315] text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'trips' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h1 className="font-display text-2xl font-medium tracking-[-0.03em] text-[#111315]">
                My Trips
              </h1>
              {onOpenAccount && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="h-9 px-4 rounded-full bg-[#111315] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  {userLabel ? userLabel : 'Sign In'}
                </button>
              )}
            </div>

            {reservations.length === 0 ? (
              <div className="bg-white rounded-[24px] p-10 text-center border border-neutral-200/70">
                <p className="font-display text-base font-semibold text-[#111315]">
                  No upcoming bookings
                </p>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Your confirmed stays and itinerary codes will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => onTabChange('explore')}
                  className="mt-5 h-10 px-6 rounded-full bg-[#DDF25F] text-[#111315] text-xs font-semibold cursor-pointer"
                >
                  Find a stay
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {reservations.map((res) => (
                  <div
                    key={res.confirmationCode}
                    className="bg-white rounded-[22px] p-4 border border-neutral-200/70 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-base font-semibold text-[#111315]">
                          {res.destinationTitle}
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          {res.roomName} · {res.region}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-[#111315] bg-[#F4F5F6] px-2.5 py-1 rounded-full tabular-nums">
                        {res.confirmationCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#5A626D] pt-2 border-t border-neutral-100 tabular-nums">
                      <span>
                        {res.checkIn} · {res.nights}N · {res.guests} guests
                      </span>
                      <span className="font-semibold text-[#111315]">
                        ${res.totalPrice.toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCancelReservation(res.confirmationCode)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] active:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Cancel booking</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {onOpenLegal && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={onOpenLegal}
                  className="text-xs text-[#6B7280] underline underline-offset-4 cursor-pointer"
                >
                  Privacy Policy, Terms &amp; Cancellation
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating obsidian bottom pill navigation dock matching reference Screen 2 */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 h-14 px-2 rounded-full bg-[#111315] text-white flex items-center gap-1 shadow-[0_18px_40px_-10px_rgba(17,19,21,0.55)]"
      >
        {(
          [
            { id: 'home', label: 'Home', Icon: Home },
            { id: 'explore', label: 'Explore', Icon: Compass },
            { id: 'saved', label: 'Saved', Icon: Heart },
            { id: 'trips', label: 'Trips', Icon: User },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`h-10 rounded-full flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-[#DDF25F] text-[#111315] px-4 font-semibold'
                  : 'w-11 text-white/75 active:text-white'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] ${active && id === 'saved' ? 'fill-current' : ''}`} />
              {active && <span className="text-xs whitespace-nowrap">{label}</span>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
