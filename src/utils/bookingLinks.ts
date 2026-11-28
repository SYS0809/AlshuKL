import type {
  DestinationId,
  ExperienceOption,
  ItineraryDay,
  ScheduleSlot,
  StayOption,
  TransitItem,
} from '../types/trip';

const CHECK_IN_BY_DEST: Record<DestinationId, { checkIn: string; checkOut: string; city: string }> = {
  kl: { checkIn: '2026-12-12', checkOut: '2026-12-15', city: 'Kuala Lumpur, Malaysia' },
  genting: { checkIn: '2026-12-15', checkOut: '2026-12-17', city: 'Genting Highlands, Malaysia' },
  langkawi: { checkIn: '2026-12-17', checkOut: '2026-12-20', city: 'Langkawi, Malaysia' },
};

export const STAY_COORDS: Record<string, { lat: number; lng: number }> = {
  'kl-sleeping-lion': { lat: 3.1449, lng: 101.7097 },
  'kl-royce-residence': { lat: 3.1597, lng: 101.7165 },
  'genting-geo38': { lat: 3.3941, lng: 101.7697 },
  'genting-skyworlds-hotel': { lat: 3.4227, lng: 101.7945 },
  'langkawi-villa-molek': { lat: 6.2768, lng: 99.7302 },
  'langkawi-aloft': { lat: 6.2725, lng: 99.7347 },
};

export function buildGoogleMapsPlaceUrl(
  placeName: string,
  destinationLabel?: string,
  coord?: { lat: number; lng: number }
): string {
  const cleanName = placeName.trim();
  const isGenericFlight =
    cleanName.includes('→') ||
    cleanName.toLowerCase().includes('new delhi') ||
    cleanName.includes('/');

  if (coord && isGenericFlight) {
    return `https://www.google.com/maps/search/?api=1&query=${coord.lat},${coord.lng}`;
  }

  const query = destinationLabel
    ? `${cleanName}, ${destinationLabel}, Malaysia`
    : `${cleanName}, Malaysia`;

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildGoogleMapsSlotUrl(
  slot: ScheduleSlot,
  destinationLabel: string
): string {
  const name = slot.placeName ?? slot.title;
  return buildGoogleMapsPlaceUrl(name, destinationLabel, slot.mapCoord);
}

export function buildGoogleMapsDirectionsUrl(day: ItineraryDay): string {
  const coords = day.slots
    .filter((s) => s.mapCoord && !(day.dayNumber === 9 && s.id === 'd9-evening'))
    .map((s) => {
      const label = s.placeName && !s.placeName.includes('→') && !s.placeName.includes('/')
        ? `${s.placeName}, ${day.destinationLabel}, Malaysia`
        : `${s.mapCoord!.lat},${s.mapCoord!.lng}`;
      return label;
    });

  if (coords.length === 0) {
    return buildGoogleMapsPlaceUrl(day.destinationLabel, undefined, day.mapCenter);
  }
  if (coords.length === 1) {
    return buildGoogleMapsPlaceUrl(coords[0]);
  }

  const origin = encodeURIComponent(coords[0]);
  const destination = encodeURIComponent(coords[coords.length - 1]);
  const waypoints =
    coords.length > 2
      ? `&waypoints=${encodeURIComponent(coords.slice(1, -1).join('|'))}`
      : '';

  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints}`;
}

export function buildGoogleMapsStayUrl(stay: StayOption): string {
  const meta = CHECK_IN_BY_DEST[stay.destination];
  const coord = STAY_COORDS[stay.id];
  return buildGoogleMapsPlaceUrl(stay.name, meta.city.replace(', Malaysia', ''), coord);
}

export function buildAgodaStayUrl(stay: StayOption): string {
  const meta = CHECK_IN_BY_DEST[stay.destination];
  const searchQuery = `${stay.name} ${meta.city}`;
  const params = new URLSearchParams({
    textToSearch: searchQuery,
    checkIn: meta.checkIn,
    checkOut: meta.checkOut,
    rooms: '1',
    adults: '2',
    children: '0',
    currency: 'INR',
  });
  return `https://www.agoda.com/search?${params.toString()}`;
}

export function buildMakeMyTripFlightUrl(
  route: 'intl' | 'domestic' | 'all' = 'intl'
): string {
  if (route === 'domestic') {
    return 'https://www.makemytrip.com/flight/search?itinerary=KUL-LGK-17/12/2026&tripType=O&paxType=A-2_C-0_I-0&intl=false&cabinClass=E';
  }
  if (route === 'intl') {
    return 'https://www.makemytrip.com/flight/search?itinerary=DEL-KUL-12/12/2026_LGK-DEL-20/12/2026&tripType=M&paxType=A-2_C-0_I-0&intl=true&cabinClass=E';
  }
  return 'https://www.makemytrip.com/flights/';
}

export function buildKlookActivityUrl(
  queryName: string,
  destinationContext = 'Malaysia'
): string {
  const clean = queryName
    .replace(/^COMBO:\s*/i, '')
    .replace(/\s*\(All 6 Zones\)/i, '')
    .trim();
  const params = new URLSearchParams({
    query: `${clean} ${destinationContext}`.trim(),
  });
  return `https://www.klook.com/en-IN/search/result/?${params.toString()}`;
}

export function buildKlookExperienceUrl(exp: ExperienceOption): string {
  return buildKlookActivityUrl(exp.name, 'Malaysia');
}

export function buildKlookTransitUrl(item: TransitItem): string {
  if (item.id === 'transit-lgk-airport') {
    return buildKlookActivityUrl('Langkawi Airport Private Transfer', 'Langkawi');
  }
  return buildKlookActivityUrl('Kuala Lumpur to Genting Highlands Transfer', 'Malaysia');
}

export function isFlightSlot(slot: ScheduleSlot): boolean {
  return (
    slot.placeCategory === 'International Flight' ||
    slot.placeCategory === 'Domestic Flight' ||
    slot.placeCategory === 'Return Flight' ||
    slot.id === 'd9-evening'
  );
}

export function isAirportOrCarTransferSlot(slot: ScheduleSlot): boolean {
  return (
    slot.placeCategory === 'Airport Transfer' ||
    slot.placeCategory === 'Mountain Transit'
  );
}

export function isStayCheckInSlot(slot: ScheduleSlot): boolean {
  return (
    slot.id === 'd1-evening' ||
    slot.id === 'd6-afternoon'
  );
}
