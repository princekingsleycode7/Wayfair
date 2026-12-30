export type TripCategory = 'Boutique Hotel' | 'Open Trip' | 'Private Retreat';

export type SeasonOption =
  | 'Any Month'
  | 'Jun – Aug'
  | 'Sep – Nov'
  | 'Dec – Feb';

export type BudgetBand = 'Any' | 'Under $180' | '$180 – $350' | '$350+';

export interface RoomTier {
  id: string;
  name: string;
  description: string;
  pricePerNight: number;
  capacity: number;
}

export interface Destination {
  id: string;
  title: string;
  region: string;
  country: string;
  category: TripCategory;
  season: Exclude<SeasonOption, 'Any Month'>;
  datesLabel: string;
  defaultDuration: string;
  nightlyRate: number;
  slotsLeft: number;
  rating: number;
  reviewCount: number;
  image: string;
  imageAlt: string;
  summary: string;
  architectureNote: string;
  stayLabel: string;
  transportLabel: string;
  boardLabel: string;
  highlights: string[];
  amenities: string[];
  rooms: RoomTier[];
  featuredStay?: boolean;
}

export interface StorySlide {
  id: string;
  destinationId: string;
  title: string;
  subtitle: string;
  locationTag: string;
  image: string;
  imageAlt: string;
  editorialNote: string;
}

export interface FilterState {
  query: string;
  category: TripCategory | 'All';
  budget: BudgetBand;
  season: SeasonOption;
  savedOnly: boolean;
}

export interface Reservation {
  confirmationCode: string;
  destinationId: string;
  destinationTitle: string;
  region: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  totalPrice: number;
  guestName: string;
  guestEmail: string;
  createdAt: string;
}

export interface GuestDispatch {
  id: string;
  quote: string;
  name: string;
  trip: string;
  date: string;
  outcome: string;
}
