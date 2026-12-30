import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  Utensils,
  Wifi,
  Car,
} from 'lucide-react';
import { Destination, Reservation } from '../types/travel';
import { SafeImage } from './SafeImage';

interface MobileDetailViewProps {
  destination: Destination | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onConfirmReservation: (reservation: Reservation) => void;
}

function getDefaultCheckIn() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
}

function getDefaultCheckOut() {
  const d = new Date();
  d.setDate(d.getDate() + 17);
  return d.toISOString().split('T')[0];
}

function diffNights(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (Number.isNaN(ms) || ms <= 0) return 1;
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function MobileDetailView({
  destination,
  isSaved,
  onClose,
  onToggleSave,
  onConfirmReservation,
}: MobileDetailViewProps) {
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [checkIn, setCheckIn] = useState(getDefaultCheckIn);
  const [checkOut, setCheckOut] = useState(getDefaultCheckOut);
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  useEffect(() => {
    if (destination) {
      setSelectedRoomId(destination.rooms[0]?.id ?? '');
      setGuests(Math.min(2, destination.rooms[0]?.capacity ?? 2));
      setExpanded(false);
      setShowBookingForm(false);
      setFormError('');
      setConfirmed(null);
    }
  }, [destination]);

  useEffect(() => {
    if (!destination) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [destination]);

  const activeRoom = useMemo(() => {
    if (!destination) return null;
    return (
      destination.rooms.find((r) => r.id === selectedRoomId) ??
      destination.rooms[0]
    );
  }, [destination, selectedRoomId]);

  const nights = useMemo(() => diffNights(checkIn, checkOut), [checkIn, checkOut]);
  const subtotal = activeRoom ? activeRoom.pricePerNight * nights : 0;
  const total = subtotal + Math.round(subtotal * 0.08);

  if (!destination || !activeRoom) return null;

  const facilities = [
    { label: 'Wi-Fi', Icon: Wifi },
    { label: 'Meals', Icon: Utensils },
    { label: 'Suite', Icon: BedDouble },
    { label: 'Transfer', Icon: Car },
  ];

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (new Date(checkOut) <= new Date(checkIn)) {
      setFormError('Check-out must be after check-in.');
      return;
    }
    if (guestName.trim().length < 2) {
      setFormError('Enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      setFormError('Enter a valid email.');
      return;
    }

    const res: Reservation = {
      confirmationCode: `WF-${Math.floor(100000 + Math.random() * 900000)}`,
      destinationId: destination.id,
      destinationTitle: destination.title,
      region: `${destination.region}, ${destination.country}`,
      roomName: activeRoom.name,
      checkIn,
      checkOut,
      nights,
      guests,
      totalPrice: total,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      createdAt: new Date().toISOString(),
    };
    onConfirmReservation(res);
    setConfirmed(res);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={destination.title}
      className="md:hidden fixed inset-0 z-50 bg-white text-[#111315] flex flex-col overflow-hidden"
    >
      {/* Scrollable hero + rounded overlapping white detail sheet */}
      <div className="flex-1 overflow-y-auto pb-28">
        <div className="relative h-[44svh] min-h-[300px] w-full bg-[#1a1d21]">
          <SafeImage
            src={destination.image}
            alt={destination.imageAlt}
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/75"
          />

          {/* Floating Back & Save buttons */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between">
            <button
              type="button"
              aria-label="Go back"
              onClick={onClose}
              className="w-11 h-11 rounded-full bg-white/85 backdrop-blur-md text-[#111315] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              aria-label={isSaved ? 'Remove from saved' : 'Save stay'}
              onClick={() => onToggleSave(destination.id)}
              className={`w-11 h-11 rounded-full backdrop-blur-md flex items-center justify-center active:scale-95 transition-transform cursor-pointer ${
                isSaved
                  ? 'bg-[#111315] text-white'
                  : 'bg-white/85 text-[#111315]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Title + location anchored cleanly above rounded sheet overlap */}
          <div className="absolute bottom-10 left-5 right-5 text-white">
            <p className="text-xs font-medium text-white/85">
              {destination.region}, {destination.country}
            </p>
            <h2 className="mt-1 font-display text-[28px] font-semibold tracking-[-0.025em] leading-tight">
              {destination.title}
            </h2>
            <p className="mt-1.5 text-xs text-white/85 tabular-nums">
              {destination.rating.toFixed(2)} rating · {destination.reviewCount} reviews
            </p>
          </div>
        </div>

        {/* Rounded top white detail sheet matching Screen 3 */}
        <div className="relative -mt-6 rounded-t-[28px] bg-white px-5 pt-6 pb-6 space-y-6">
          {confirmed ? (
            <div className="py-6 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#111315] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#111315]">
                    You are booked
                  </h3>
                  <p className="mt-1 text-sm text-[#5A626D]">
                    Reference <span className="font-semibold text-[#111315] tabular-nums">{confirmed.confirmationCode}</span> saved to My Trips.
                  </p>
                </div>
              </div>
              <div className="bg-[#F7F7F5] rounded-2xl p-4 space-y-2 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Suite</span>
                  <span className="font-medium">{confirmed.roomName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Dates</span>
                  <span className="font-medium">
                    {confirmed.checkIn} – {confirmed.checkOut}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-neutral-200 font-semibold">
                  <span>Total</span>
                  <span>${confirmed.totalPrice.toLocaleString()}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full h-12 rounded-full bg-[#111315] text-white text-sm font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Facilities horizontal row */}
              <div>
                <h3 className="font-display text-sm font-semibold text-[#111315] mb-3">
                  Facilities
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {facilities.map(({ label, Icon }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <span className="w-12 h-12 rounded-full border border-neutral-200 bg-[#F7F7F5] flex items-center justify-center text-[#111315]">
                        <Icon className="w-5 h-5 stroke-[1.7]" />
                      </span>
                      <span className="text-[11px] font-medium text-[#5A626D]">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clean Description with Read more */}
              <div>
                <h3 className="font-display text-sm font-semibold text-[#111315] mb-2">
                  Description
                </h3>
                <p
                  className={`text-sm leading-relaxed text-[#5A626D] ${
                    expanded ? '' : 'line-clamp-3'
                  }`}
                >
                  {destination.summary} {destination.architectureNote}
                </p>
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="mt-1.5 text-xs font-semibold text-[#1D4ED8] cursor-pointer"
                >
                  {expanded ? 'Show less' : 'Read more'}
                </button>
              </div>

              {/* Suite selection thumbnails */}
              <div>
                <h3 className="font-display text-sm font-semibold text-[#111315] mb-3">
                  Choose Suite
                </h3>
                <div className="space-y-2.5">
                  {destination.rooms.map((room) => {
                    const active = room.id === activeRoom.id;
                    return (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() => {
                          setSelectedRoomId(room.id);
                          setGuests((g) => Math.min(g, room.capacity));
                        }}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#111315] bg-[#F7F7F5]'
                            : 'border-neutral-200 bg-white'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[#111315]">
                            {room.name}
                          </span>
                          <span className="text-sm font-semibold text-[#111315] tabular-nums">
                            ${room.pricePerNight}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#6B7280]">
                          {room.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline reservation form revealed on Reserve Your Spot tap */}
              {showBookingForm && (
                <form
                  id="mobile-booking-form"
                  onSubmit={handleConfirm}
                  className="pt-4 border-t border-neutral-200 space-y-4"
                  noValidate
                >
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#5A626D]">
                        Check-in
                      </span>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="h-11 px-3 rounded-xl border border-neutral-200 text-sm tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-[#5A626D]">
                        Check-out
                      </span>
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="h-11 px-3 rounded-xl border border-neutral-200 text-sm tabular-nums"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between py-2 border-y border-neutral-100">
                    <span className="text-xs font-semibold text-[#111315]">
                      Guests (max {activeRoom.capacity})
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-4 text-center text-sm font-semibold tabular-nums">
                        {guests}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setGuests((g) => Math.min(activeRoom.capacity, g + 1))
                        }
                        className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Full name"
                    className="w-full h-11 px-4 rounded-xl border border-neutral-200 text-sm"
                  />
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => {
                      setGuestEmail(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Email address"
                    className="w-full h-11 px-4 rounded-xl border border-neutral-200 text-sm"
                  />

                  {formError && (
                    <p role="alert" className="text-xs text-red-700 font-medium">
                      {formError}
                    </p>
                  )}
                </form>
              )}
            </>
          )}
        </div>
      </div>

      {/* Sticky bottom action bar matching Screen 3: Price + Lime Reserve Your Spot button */}
      {!confirmed && (
        <div className="shrink-0 fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-neutral-200/80 px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="tabular-nums">
            <span className="block text-[11px] text-[#6B7280]">
              {showBookingForm ? `Total (${nights}N)` : 'Total Cost'}
            </span>
            <span className="font-display text-lg font-semibold text-[#111315]">
              ${showBookingForm ? total.toLocaleString() : activeRoom.pricePerNight}
            </span>
            {!showBookingForm && (
              <span className="text-xs text-[#6B7280]"> / night</span>
            )}
          </div>

          {showBookingForm ? (
            <button
              type="submit"
              form="mobile-booking-form"
              className="flex-1 max-w-[220px] h-12 rounded-full bg-[#DDF25F] text-[#111315] text-sm font-semibold active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
            >
              Confirm Booking
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowBookingForm(true)}
              className="flex-1 max-w-[220px] h-12 rounded-full bg-[#DDF25F] text-[#111315] text-sm font-semibold active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
            >
              Reserve Your Spot
            </button>
          )}
        </div>
      )}
    </div>
  );
}
