import { useEffect, useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { Destination, Reservation } from '../types/travel';
import { SafeImage } from './SafeImage';

export type DrawerMode = 'detail' | 'trips' | null;

interface BookingDrawerProps {
  mode: DrawerMode;
  destination: Destination | null;
  allDestinations: Destination[];
  savedIds: string[];
  reservations: Reservation[];
  onClose: () => void;
  onSelectDestination: (id: string) => void;
  onToggleSave: (id: string) => void;
  onConfirmReservation: (reservation: Reservation) => void;
  onCancelReservation: (confirmationCode: string) => void;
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
  const a = new Date(start);
  const b = new Date(end);
  const ms = b.getTime() - a.getTime();
  if (Number.isNaN(ms) || ms <= 0) return 1;
  return Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function BookingDrawer({
  mode,
  destination,
  allDestinations,
  savedIds,
  reservations,
  onClose,
  onSelectDestination,
  onToggleSave,
  onConfirmReservation,
  onCancelReservation,
}: BookingDrawerProps) {
  const [selectedRoomId, setSelectedRoomId] = useState('');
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
      setConfirmed(null);
      setFormError('');
    }
  }, [destination]);

  useEffect(() => {
    if (!mode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [mode, onClose]);

  const activeRoom = useMemo(() => {
    if (!destination) return null;
    return (
      destination.rooms.find((r) => r.id === selectedRoomId) ??
      destination.rooms[0]
    );
  }, [destination, selectedRoomId]);

  const nights = useMemo(() => diffNights(checkIn, checkOut), [checkIn, checkOut]);
  const subtotal = activeRoom ? activeRoom.pricePerNight * nights : 0;
  const serviceFee = Math.round(subtotal * 0.08);
  const total = subtotal + serviceFee;

  if (!mode) return null;

  const isSaved = destination ? savedIds.includes(destination.id) : false;
  const savedList = allDestinations.filter((d) => savedIds.includes(d.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination || !activeRoom) return;

    if (new Date(checkOut) <= new Date(checkIn)) {
      setFormError('Check-out date must be after your check-in date.');
      return;
    }
    if (guestName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError('');
    const code = `WF-${Math.floor(100000 + Math.random() * 900000)}`;
    const reservation: Reservation = {
      confirmationCode: code,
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
    onConfirmReservation(reservation);
    setConfirmed(reservation);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'trips' ? 'My Trips and Saved Stays' : destination?.title ?? 'Reservation'}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Slide-over sheet */}
      <div className="relative z-10 w-full max-w-[560px] h-full bg-white text-[#111315] flex flex-col border-l border-neutral-200 overflow-hidden">
        {/* Sticky top header */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-white">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#5A626D]">
              {mode === 'trips' ? 'Your Travel Ledger' : destination?.category}
            </p>
            <h2 className="font-display text-lg font-medium text-[#111315] truncate">
              {mode === 'trips' ? 'My Trips & Saved Stays' : destination?.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'detail' && destination && (
              <button
                type="button"
                onClick={() => onToggleSave(destination.id)}
                aria-label={isSaved ? 'Remove from saved' : 'Save stay'}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors cursor-pointer ${
                  isSaved
                    ? 'bg-[#111315] border-[#111315] text-white'
                    : 'border-neutral-200 text-[#5A626D] hover:text-[#111315]'
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-neutral-200 text-[#111315] hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-6">
          {mode === 'trips' ? (
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-semibold text-[#111315]">
                  Confirmed Reservations ({reservations.length})
                </h3>
                {reservations.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5A626D]">
                    No reservations yet. Select any stay or open trip to hold dates.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">
                    {reservations.map((res) => (
                      <div key={res.confirmationCode} className="py-4 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-display font-medium text-[#111315]">
                              {res.destinationTitle}
                            </p>
                            <p className="text-xs text-[#5A626D]">
                              {res.roomName} · {res.region}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#111315] tabular-nums">
                            {res.confirmationCode}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#5A626D] tabular-nums">
                          <span>
                            {res.checkIn} to {res.checkOut} · {res.nights}N · {res.guests} guests
                          </span>
                          <span className="font-semibold text-[#111315]">
                            ${res.totalPrice.toLocaleString()}
                          </span>
                        </div>
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => onCancelReservation(res.confirmationCode)}
                            className="inline-flex items-center gap-1.5 text-xs text-[#5A626D] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Cancel booking</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#111315]">
                  Saved Shortlist ({savedList.length})
                </h3>
                {savedList.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5A626D]">
                    Use the bookmark icon on any property card to save it here.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {savedList.map((stay) => (
                      <div
                        key={stay.id}
                        className="flex items-center gap-4 p-3 rounded-xl border border-neutral-200"
                      >
                        <SafeImage
                          src={stay.image}
                          alt={stay.imageAlt}
                          className="w-20 h-16 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-sm font-medium text-[#111315] truncate">
                            {stay.title}
                          </p>
                          <p className="text-xs text-[#5A626D] tabular-nums">
                            {stay.region} · ${stay.nightlyRate}/night
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectDestination(stay.id)}
                          className="text-xs font-medium text-[#111315] underline underline-offset-4 hover:text-[#1D4ED8] whitespace-nowrap cursor-pointer"
                        >
                          Book
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : confirmed && destination ? (
            <div className="py-6 space-y-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#111315]">
                    Reservation confirmed
                  </h3>
                  <p className="mt-1 text-sm text-[#5A626D]">
                    We have saved your booking reference locally and prepared
                    your arrival dossier for {confirmed.guestEmail}.
                  </p>
                </div>
              </div>

              <div className="border-y border-neutral-200 py-5 space-y-3 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#5A626D]">Reference</span>
                  <span className="font-semibold text-[#111315]">
                    {confirmed.confirmationCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A626D]">Stay</span>
                  <span className="font-medium text-[#111315]">
                    {confirmed.destinationTitle}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A626D]">Room</span>
                  <span className="font-medium text-[#111315]">
                    {confirmed.roomName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A626D]">Dates</span>
                  <span className="font-medium text-[#111315]">
                    {confirmed.checkIn} – {confirmed.checkOut} ({confirmed.nights}{' '}
                    {confirmed.nights === 1 ? 'night' : 'nights'})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A626D]">Guests</span>
                  <span className="font-medium text-[#111315]">
                    {confirmed.guests}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-neutral-100 text-base font-semibold">
                  <span>Total</span>
                  <span>${confirmed.totalPrice.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] transition-colors cursor-pointer"
              >
                Return to Wayfare
              </button>
            </div>
          ) : destination && activeRoom ? (
            <div className="space-y-6">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-neutral-100">
                <SafeImage
                  src={destination.image}
                  alt={destination.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <p className="text-xs text-[#5A626D] tabular-nums">
                  {destination.region}, {destination.country}
                  <span className="mx-1.5 text-neutral-300">·</span>
                  {destination.rating.toFixed(2)} ({destination.reviewCount} reviews)
                  <span className="mx-1.5 text-neutral-300">·</span>
                  {destination.slotsLeft} slots left
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#39404a]">
                  {destination.summary}
                </p>
              </div>

              <div className="border-t border-neutral-200 pt-5">
                <h3 className="text-xs font-semibold text-[#111315]">
                  Included Highlights
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-sm text-[#5A626D]">
                  {destination.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#1D4ED8] mt-1">
                        ·
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Booking form */}
              <form onSubmit={handleSubmit} className="border-t border-neutral-200 pt-5 space-y-5" noValidate>
                <div>
                  <label className="block text-xs font-semibold text-[#111315] mb-2.5">
                    Select Room / Suite
                  </label>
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
                          className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#111315] bg-neutral-50'
                              : 'border-neutral-200 hover:border-neutral-300'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-[#111315]">
                              {room.name}
                            </span>
                            <span className="text-sm font-semibold text-[#111315] tabular-nums whitespace-nowrap">
                              ${room.pricePerNight}/night
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#5A626D]">
                            {room.description} · Up to {room.capacity} guests
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#111315]">
                      Check-in
                    </span>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-neutral-200 text-sm tabular-nums focus:outline-none focus:border-[#111315]"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#111315]">
                      Check-out
                    </span>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-neutral-200 text-sm tabular-nums focus:outline-none focus:border-[#111315]"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between py-2 border-y border-neutral-100">
                  <div>
                    <span className="text-xs font-semibold text-[#111315] block">
                      Guests
                    </span>
                    <span className="text-xs text-[#5A626D]">
                      Max {activeRoom.capacity} for selected suite
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease guests"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="w-8 h-8 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-medium tabular-nums">
                      {guests}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase guests"
                      onClick={() =>
                        setGuests((g) => Math.min(activeRoom.capacity, g + 1))
                      }
                      className="w-8 h-8 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-50 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#111315]">
                      Full Name
                    </span>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => {
                        setGuestName(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Alex Mercer"
                      className="h-10 px-3 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:border-[#111315]"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#111315]">
                      Email
                    </span>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => {
                        setGuestEmail(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="alex@example.com"
                      className="h-10 px-3 rounded-lg border border-neutral-200 text-sm focus:outline-none focus:border-[#111315]"
                    />
                  </label>
                </div>

                {/* Live itemized summary */}
                <div className="bg-[#F4F5F6] rounded-xl p-4 space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between text-[#5A626D]">
                    <span>
                      ${activeRoom.pricePerNight} × {nights}{' '}
                      {nights === 1 ? 'night' : 'nights'}
                    </span>
                    <span className="text-[#111315] font-medium">
                      ${subtotal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5A626D]">
                    <span>Taxes &amp; local stewardship fee</span>
                    <span className="text-[#111315] font-medium">
                      ${serviceFee.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-neutral-200 text-sm font-semibold text-[#111315]">
                    <span>Estimated total</span>
                    <span>${total.toLocaleString()}</span>
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-12 rounded-full bg-[#111315] text-white text-sm font-medium hover:bg-[#272b31] transition-colors cursor-pointer"
                >
                  Confirm Reservation · ${total.toLocaleString()}
                </button>
              </form>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
