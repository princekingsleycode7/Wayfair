import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { GUEST_DISPATCHES } from '../data/destinations';
import { subscribeNewsletterEmail } from '../lib/firestoreData';
import { LegalTab } from './LegalPage';

interface DispatchesAndFooterProps {
  onOpenBooking: () => void;
  onOpenLegal: (tab: LegalTab) => void;
  onOpenAccount: () => void;
}

export function DispatchesAndFooter({
  onOpenBooking,
  onOpenLegal,
  onOpenAccount,
}: DispatchesAndFooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await subscribeNewsletterEmail(trimmed);
      setSubscribed(true);
      setEmail('');
    } catch {
      setError('Could not save your subscription right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="dispatches"
        className="w-full bg-white py-20 md:py-24 px-5 sm:px-8"
      >
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-neutral-200">
            <div>
              <p className="text-xs font-medium text-[#5A626D] tracking-wide tabular-nums">
                04. Guest Dispatches
              </p>
              <h2 className="mt-3 font-display font-medium text-[#111315] tracking-[-0.03em] leading-[1.1] text-[clamp(1.85rem,3vw,2.6rem)]">
                Notes From Recent Travellers
              </h2>
            </div>
            <p className="text-sm text-[#5A626D] tabular-nums">
              4.93 average rating across 483 verified stays
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 pt-10">
            {GUEST_DISPATCHES.map((item) => (
              <figure key={item.id} className="flex flex-col justify-between">
                <blockquote className="text-[15px] leading-relaxed text-[#111315]">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 pt-4 border-t border-neutral-100 text-xs">
                  <span className="block font-semibold text-[#111315]">
                    {item.name}
                  </span>
                  <span className="block mt-1 text-[#5A626D] tabular-nums">
                    {item.trip}
                    <span className="mx-1.5 text-neutral-300">·</span>
                    {item.date}
                  </span>
                  <span className="block mt-1 text-[#6B7280] tabular-nums">
                    {item.outcome}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full bg-[#111315] text-white py-20 md:py-24 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <h2 className="font-display font-medium tracking-[-0.03em] leading-[1.08] text-[clamp(1.9rem,3.4vw,2.75rem)] text-balance">
              Seasonal departures and newly opened stays, sent once a month.
            </h2>
            <p className="mt-3 text-sm text-white/70 max-w-[50ch]">
              Quiet field notes with first access to small-group routes before
              they open publicly. No daily promotions.
            </p>
          </div>

          <div className="lg:col-span-5">
            {subscribed ? (
              <div
                role="status"
                className="flex items-center gap-3 py-4 px-5 rounded-xl bg-white/10 text-sm text-white"
              >
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  You are on the list. Watch for our next seasonal dispatch.
                </span>
              </div>
            ) : (
              <form onSubmit={(e) => void handleSubscribe(e)} noValidate>
                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="dispatch-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="dispatch-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@example.com"
                    className="flex-1 h-12 px-4 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-white"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-white text-[#111315] text-sm font-medium hover:bg-neutral-100 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{submitting ? 'Saving...' : 'Subscribe'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                {error && (
                  <p role="alert" className="mt-2.5 text-xs text-red-300 pl-2">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="w-full bg-white border-t border-neutral-200 py-14 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-neutral-100">
          <div className="lg:col-span-5">
            <a
              href="#top"
              className="font-display text-2xl font-semibold tracking-tight text-[#111315]"
            >
              Wayfare<span className="text-[#1D4ED8]">.</span>
            </a>
            <p className="mt-3 text-sm text-[#5A626D] max-w-[34ch] leading-relaxed">
              Independent travel house curating architectural hotels, mountain
              yurt camps, and quiet retreats across Asia and Europe.
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold text-[#111315]">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5A626D]">
              <li>
                <a href="#destinations" className="hover:text-[#111315]">
                  Destinations
                </a>
              </li>
              <li>
                <a href="#stays" className="hover:text-[#111315]">
                  Boutique Stays
                </a>
              </li>
              <li>
                <a href="#value" className="hover:text-[#111315]">
                  Our Value
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="hover:text-[#111315] cursor-pointer"
                >
                  Account &amp; Sign In
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold text-[#111315]">Regional Desks</p>
            <p className="mt-4 text-sm text-[#5A626D] leading-relaxed">
              Ubud · Almaty · Zurich
            </p>
            <p className="mt-2 text-sm text-[#5A626D]">
              concierge@wayfare-stays.com
            </p>
          </div>

          <div className="lg:col-span-2 lg:text-right">
            <p className="text-xs font-semibold text-[#111315]">Reservations</p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="mt-4 inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#111315] text-white text-xs font-medium hover:bg-[#272b31] transition-colors whitespace-nowrap cursor-pointer"
            >
              Book a Stay
            </button>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7280]">
          <p>© {new Date().getFullYear()} Wayfare Travel House. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#111315] cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[#111315] cursor-pointer"
            >
              Terms of Service
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onOpenLegal('cancellation')}
              className="hover:text-[#111315] cursor-pointer"
            >
              Cancellation Policy
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
