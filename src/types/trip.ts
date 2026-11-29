export type DestinationId = 'kl' | 'genting' | 'langkawi';

export type ActiveTab = 'itinerary' | 'stays' | 'budget' | 'notes';

export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';

export type PricingBasis = 'per_pax' | 'per_group' | 'free';

export interface MapPinCoord {
  x: number;
  y: number;
  lat: number;
  lng: number;
}

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
  source?: 'google_places' | 'unsplash' | 'wikimedia' | 'curated';
  attributionName?: string;
  attributionUrl?: string;
}

export interface ScheduleSlot {
  id: string;
  timeOfDay: TimeOfDay;
  suggestedTime: string;
  title: string;
  placeName?: string;
  placeCategory?: string;
  transitToNext?: string;
  mapCoord?: MapPinCoord;
  description: string;
  coupleTip?: string;
  isImprovised?: boolean;
  gallery?: GalleryImage[];
}

export interface ExperienceOption {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  rating?: number;
  reviewCount?: string;
  bookedCount?: string;
  priceInr: number;
  pricingBasis: PricingBasis;
  decisionGroup?: 'day3_park' | 'day5_genting' | 'day7_skycab' | 'day8_nature';
  isRecommended?: boolean;
  notes?: string;
  gallery?: GalleryImage[];
}

export interface ItineraryDay {
  dayNumber: number;
  dateLabel: string;
  weekday: string;
  destination: DestinationId;
  destinationLabel: string;
  routeBadge?: string;
  title: string;
  summary: string;
  climateNote: string;
  paceNote: string;
  heroImage: string;
  heroAlt: string;
  gallery?: GalleryImage[];
  mapCenter: MapPinCoord;
  slots: ScheduleSlot[];
  experienceIds: string[];
  decisionGroup?: 'day3_park' | 'day5_genting' | 'day7_skycab' | 'day8_nature';
  decisionPrompt?: string;
}

export interface StayOption {
  id: string;
  destination: DestinationId;
  nights: number;
  dateRange: string;
  name: string;
  area: string;
  starRating: string;
  guestScore: string;
  scoreLabel: string;
  reviewsLabel: string;
  highlight: string;
  priceTotalInr: number;
  coupleNote: string;
  isUserProvided: boolean;
  image?: string;
  gallery?: GalleryImage[];
}

export interface TransitItem {
  id: string;
  leg: string;
  title: string;
  details: string;
  duration: string;
  priceInr: number;
  pricingBasis: PricingBasis;
  rating?: number;
  reviews?: string;
  toggleable?: boolean;
  gallery?: GalleryImage[];
}

export interface CustomActivity {
  id: string;
  dayNumber: number;
  timeOfDay: TimeOfDay;
  title: string;
  note: string;
  costCoupleInr: number;
}

export interface ChecklistItem {
  id: string;
  category: 'Bookings & Entry' | 'Three-Climate Packing' | 'Couple Essentials';
  label: string;
  detail: string;
  checked: boolean;
}

export interface TravelTip {
  id: string;
  title: string;
  body: string;
  appliesTo: string;
  source: 'Original Plan' | 'AlshuKL Improvised';
}

export interface TripState {
  selectedDay: number;
  selectedStays: Record<DestinationId, string>;
  decisions: {
    day3_park: string;
    day5_genting: string;
    day7_skycab: string;
    day8_nature: string;
  };
  includePetronas: boolean;
  includeLgkTransfer: boolean;
  flightPerPaxInr: number;
  dailyFoodAndGrabCoupleInr: number;
  completedSlotIds: string[];
  customActivities: CustomActivity[];
  checklist: ChecklistItem[];
  coupleNotes: string;
}

export interface BudgetLineItem {
  id: string;
  category: 'Flights' | 'Stays' | 'Experiences' | 'Transfers' | 'Dining & Local' | 'Custom Stops';
  label: string;
  detail: string;
  coupleTotalInr: number;
  perPersonInr: number;
}

export interface BudgetSummary {
  items: BudgetLineItem[];
  flightsCoupleInr: number;
  staysCoupleInr: number;
  experiencesCoupleInr: number;
  transfersCoupleInr: number;
  foodAndLocalCoupleInr: number;
  customCoupleInr: number;
  grandTotalCoupleInr: number;
  grandTotalPerPersonInr: number;
  grandTotalCoupleMyr: number;
}
