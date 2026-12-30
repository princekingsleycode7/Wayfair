import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

export type LegalTab = 'privacy' | 'terms' | 'cancellation';

interface LegalPageProps {
  initialTab?: LegalTab;
  onBack: () => void;
}

const SECTIONS: Record<
  LegalTab,
  {
    title: string;
    updated: string;
    intro: string;
    items: Array<{ heading: string; body: string }>;
  }
> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Updated December 2026',
    intro:
      'Wayfare respects your privacy and collects only the information needed to confirm reservations, sync your saved shortlist, and support your travels.',
    items: [
      {
        heading: '1. Information We Collect',
        body: 'When you sign in or make a reservation, we store your name, email address, profile photo URL provided by your sign-in provider, saved destination IDs, and booking details such as dates, suite choices, and guest counts.',
      },
      {
        heading: '2. How We Use Your Data',
        body: 'Your account data is used strictly to confirm bookings, maintain your personal trip ledger across devices, communicate arrival logistics, and comply with local hospitality registration requirements where our properties operate.',
      },
      {
        heading: '3. Data Protection & Access',
        body: 'All account records and reservations are stored in Cloud Firestore protected by per-user security rules so only the authenticated owner can read or modify their private profile, shortlist, and bookings.',
      },
      {
        heading: '4. Sharing & Third Parties',
        body: 'We never sell your personal information or run third-party advertising trackers. Essential trip logistics (guest name and arrival time) are shared exclusively with the host property you reserve.',
      },
      {
        heading: '5. Your Rights & Deletion',
        body: 'You may update your profile details, cancel upcoming bookings, or request full deletion of your Wayfare account and stored records at any time by writing to concierge@wayfare-stays.com.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Updated December 2026',
    intro:
      'These terms govern your use of the Wayfare platform, boutique hotel reservations, private retreats, and small-group open trips.',
    items: [
      {
        heading: '1. Account Responsibility',
        body: 'You are responsible for maintaining accurate contact information on your Wayfare account and for safeguarding access to your authenticated session.',
      },
      {
        heading: '2. Reservations & Pricing',
        body: 'All nightly rates are displayed in USD before local stewardship fees and taxes. A booking reference is generated immediately upon submission and recorded in your account trip ledger.',
      },
      {
        heading: '3. Check-In & Guest Conduct',
        body: 'Wayfare partners with quiet architectural residences and rural communities. Guests agree to follow property house guidelines, maximum suite occupancy limits, and local environmental stewardship practices.',
      },
      {
        heading: '4. Small-Group Open Trips',
        body: 'Itinerary sequences for alpine or coastal routes may be adjusted by local guides for weather or terrain safety. If a departure is materially altered prior to start, guests may reschedule or cancel without penalty.',
      },
      {
        heading: '5. Limitation of Liability',
        body: 'Wayfare acts as a curated booking house connecting travellers with vetted independent properties. Personal travel and medical insurance covering remote destinations is strongly recommended.',
      },
    ],
  },
  cancellation: {
    title: 'Cancellation & Refunds',
    updated: 'Updated December 2026',
    intro:
      'Plans change. Our cancellation terms are written plainly so you know where you stand before holding dates.',
    items: [
      {
        heading: '1. Flexible Standard Stays',
        body: 'Cancel up to 14 days before check-in for a full refund with zero administrative fee. Cancellations between 7 and 13 days before arrival receive a 50% refund or full date-change credit.',
      },
      {
        heading: '2. Last-Minute Cancellations',
        body: 'Within 7 days of check-in, nightly charges are non-refundable unless our concierge team re-books your suite, in which case we return the recovered portion less a 5% handling fee.',
      },
      {
        heading: '3. Open Trips & Retreats',
        body: 'Because small-group expeditions cap attendance and reserve regional vehicles in advance, full refunds apply up to 21 days prior to departure. Date transfers are complimentary up to 10 days prior.',
      },
      {
        heading: '4. Force Majeure & Weather',
        body: 'If regional weather alerts, volcanic activity, or flight closures prevent safe access to a destination, you may choose between a full refund or an open credit valid for 18 months.',
      },
    ],
  },
};

export function LegalPage({ initialTab = 'privacy', onBack }: LegalPageProps) {
  const [tab, setTab] = useState<LegalTab>(initialTab);
  const content = SECTIONS[tab];

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  return (
    <div className="min-h-[100dvh] bg-white text-[#111315] pb-20">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-[920px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#111315] hover:text-[#1D4ED8] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Wayfare</span>
          </button>

          <span className="font-display text-lg font-semibold tracking-tight">
            Wayfare<span className="text-[#1D4ED8]">.</span>
          </span>
        </div>
      </header>

      <main className="max-w-[920px] mx-auto px-5 sm:px-8 pt-12 md:pt-16">
        <div
          role="tablist"
          aria-label="Policy sections"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2"
        >
          {(
            [
              { id: 'privacy', label: 'Privacy Policy' },
              { id: 'terms', label: 'Terms of Service' },
              { id: 'cancellation', label: 'Cancellation Policy' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`h-10 px-4 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111315] text-white'
                    : 'bg-[#F4F5F6] text-[#5A626D] hover:text-[#111315]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10 pb-8 border-b border-neutral-200">
          <p className="text-xs font-medium text-[#5A626D] tabular-nums">
            {content.updated}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-medium tracking-[-0.03em] leading-tight">
            {content.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#39404a] max-w-[65ch]">
            {content.intro}
          </p>
        </div>

        <div className="divide-y divide-neutral-200">
          {content.items.map((section) => (
            <section key={section.heading} className="py-8">
              <h2 className="font-display text-lg font-medium text-[#111315]">
                {section.heading}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#5A626D] max-w-[68ch]">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-8 p-6 rounded-2xl bg-[#F4F5F6] text-sm text-[#39404a]">
          Questions about your booking or data privacy? Reach our regional desk
          at{' '}
          <a
            href="mailto:concierge@wayfare-stays.com"
            className="font-semibold text-[#111315] underline underline-offset-4"
          >
            concierge@wayfare-stays.com
          </a>
          .
        </div>
      </main>
    </div>
  );
}
