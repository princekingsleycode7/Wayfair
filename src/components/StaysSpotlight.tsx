import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Destination } from '../types/travel';
import { SafeImage } from './SafeImage';

interface StaysSpotlightProps {
  stays: Destination[];
  onReserveStay: (id: string) => void;
}

export function StaysSpotlight({ stays, onReserveStay }: StaysSpotlightProps) {
  const [selectedId, setSelectedId] = useState(
    stays[2]?.id ?? stays[0]?.id ?? ''
  );

  const activeStay = stays.find((s) => s.id === selectedId) ?? stays[0];
  if (!activeStay) return null;

  return (
    <section
      id="stays"
      className="w-full bg-white py-20 md:py-28 px-5 sm:px-8 border-b border-neutral-100"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[#5A626D] tracking-wide tabular-nums">
            03. Signature Stays
          </p>
          <h2 className="mt-3 font-display font-medium text-[#111315] tracking-[-0.03em] leading-[1.08] text-[clamp(2rem,3.6vw,3rem)] text-balance">
            Architecture Built Around Silence
          </h2>
        </div>

        {/* Balanced 2-column split with items-stretch */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left selector list */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {stays.map((stay, idx) => {
                const active = stay.id === activeStay.id;
                return (
                  <button
                    key={stay.id}
                    type="button"
                    onClick={() => setSelectedId(stay.id)}
                    className={`w-full text-left py-6 transition-colors cursor-pointer group ${
                      active ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="text-xs text-[#5A626D] tabular-nums shrink-0">
                          0{idx + 1}
                        </span>
                        <h3 className="font-display text-xl font-medium text-[#111315] truncate">
                          {stay.title}
                        </h3>
                      </div>
                      <span className="text-sm font-medium text-[#111315] tabular-nums whitespace-nowrap shrink-0">
                        ${stay.nightlyRate}/night
                      </span>
                    </div>

                    <p className="mt-1.5 pl-7 text-xs text-[#5A626D]">
                      {stay.region}, {stay.country}
                      <span className="mx-1.5 text-neutral-300">·</span>
                      {stay.category}
                    </p>

                    {active && (
                      <p className="mt-3 pl-7 text-sm leading-relaxed text-[#39404a]">
                        {stay.architectureNote}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#5A626D] tabular-nums">
                <span className="font-medium text-[#111315]">
                  {activeStay.amenities.slice(0, 2).join(' · ')}
                </span>
                <span className="block mt-1">
                  Free cancellation up to 14 days before arrival
                </span>
              </div>

              <button
                type="button"
                onClick={() => onReserveStay(activeStay.id)}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Reserve This Stay</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right full-height architectural photography */}
          <div className="lg:col-span-7 relative min-h-[360px] lg:min-h-[480px] rounded-2xl overflow-hidden bg-neutral-100">
            <SafeImage
              src={activeStay.image}
              alt={activeStay.imageAlt}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
            />
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs text-white/80">
                  {activeStay.region}, {activeStay.country}
                </p>
                <p className="mt-1 font-display text-2xl font-medium tracking-tight">
                  {activeStay.title}
                </p>
              </div>
              <p className="text-sm text-white/95 font-medium tabular-nums">
                From ${activeStay.nightlyRate} / night
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
