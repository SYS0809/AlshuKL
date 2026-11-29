import { useMemo, useState } from 'react';
import {
  BedDouble,
  CalendarDays,
  Check,
  Compass,
  ExternalLink,
  MapPin,
  Plane,
  Star,
  Ticket,
} from 'lucide-react';
import { EXPERIENCES, ITINERARY_DAYS, STAYS, TRANSIT_ITEMS } from '../data/tripData';
import {
  getExperiencePhotoSpec,
  getStayPhotoSpec,
  getTransitGallery,
} from '../data/galleries';
import type { DestinationId, TripState } from '../types/trip';
import {
  buildAgodaStayUrl,
  buildGoogleMapsPlaceUrl,
  buildGoogleMapsStayUrl,
  buildKlookExperienceUrl,
  buildKlookTransitUrl,
  buildMakeMyTripFlightUrl,
} from '../utils/bookingLinks';
import { formatINR, getExperienceCoupleCost } from '../utils/budget';
import { ActivityCarousel } from './ActivityCarousel';
import { PhotoCarousel } from './PhotoCarousel';

interface StaysTransitViewProps {
  state: TripState;
  onSelectStay: (destination: DestinationId, stayId: string) => void;
  onUpdateFlightPrice: (pricePerPax: number) => void;
  onToggleLgkTransfer: () => void;
  onOpenTripDay?: (dayNumber: number) => void;
}

type ExploreFilter = 'all' | 'stays' | 'experiences' | 'transit';

const STAY_LEGS: {
  id: DestinationId;
  heading: string;
  dates: string;
  dayNumber: number;
}[] = [
  {
    id: 'kl',
    heading: 'Kuala Lumpur',
    dates: 'Dec 12–15 · 3 Nights',
    dayNumber: 1,
  },
  {
    id: 'genting',
    heading: 'Genting Highlands',
    dates: 'Dec 15–17 · 2 Nights',
    dayNumber: 4,
  },
  {
    id: 'langkawi',
    heading: 'Langkawi',
    dates: 'Dec 17–20 · 3 Nights',
    dayNumber: 6,
  },
];

export function StaysTransitView({
  state,
  onSelectStay,
  onUpdateFlightPrice,
  onToggleLgkTransfer,
  onOpenTripDay,
}: StaysTransitViewProps) {
  const [exploreFilter, setExploreFilter] = useState<ExploreFilter>('all');

  const totalSelectedStays = (['kl', 'genting', 'langkawi'] as const).reduce(
    (sum, dest) => {
      const stay = STAYS.find((s) => s.id === state.selectedStays[dest]);
      return sum + (stay?.priceTotalInr ?? 0);
    },
    0
  );

  // Exclude synthetic combo and sub-venue duplicates so every Explore activity has its own unique place & photos
  const experienceList = useMemo(
    () =>
      Object.values(EXPERIENCES).filter(
        (exp) =>
          exp.id !== 'genting_both' &&
          exp.id !== 'skyavenue' &&
          exp.id !== 'oriental_village'
      ),
    []
  );

  const experienceMetaMap = useMemo(() => {
    const map: Record<string, { dayNumber: number; destinationLabel: string }> = {};
    for (const day of ITINERARY_DAYS) {
      for (const expId of day.experienceIds) {
        if (!map[expId]) {
          map[expId] = {
            dayNumber: day.dayNumber,
            destinationLabel: day.destinationLabel,
          };
        }
      }
    }
    return map;
  }, []);

  const filterOptions: {
    id: ExploreFilter;
    label: string;
    count: number;
    icon: typeof Compass;
  }[] = [
    {
      id: 'all',
      label: 'All',
      count: STAYS.length + experienceList.length + TRANSIT_ITEMS.length,
      icon: Compass,
    },
    {
      id: 'stays',
      label: 'Stays',
      count: STAYS.length,
      icon: BedDouble,
    },
    {
      id: 'experiences',
      label: 'Activities',
      count: experienceList.length,
      icon: Ticket,
    },
    {
      id: 'transit',
      label: 'Flights & Transit',
      count: TRANSIT_ITEMS.length,
      icon: Plane,
    },
  ];

  const showStays = exploreFilter === 'all' || exploreFilter === 'stays';
  const showExperiences =
    exploreFilter === 'all' || exploreFilter === 'experiences';
  const showTransit = exploreFilter === 'all' || exploreFilter === 'transit';

  return (
    <section
      aria-label="Explore stays, activities, flights, and transit"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10"
    >
      {/* Header & Airbnb-Style Underline Category Tabs */}
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-[28px] font-bold text-[#181818] tracking-[-0.028em]">
              Explore Stays &amp; Activities
            </h2>
            <p className="mt-1 text-sm text-[#6A6A6A]">
              Compare hotels, activities, flights, and transfers with direct Agoda, Klook, and MakeMyTrip links.
            </p>
          </div>

          <div className="md:text-right shrink-0">
            <p className="text-xs font-medium text-[#6A6A6A]">Selected 8-Night Stays</p>
            <p
              data-testid="stays-total-inr"
              className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#181818] tabular-nums"
            >
              {formatINR(totalSelectedStays)}
            </p>
          </div>
        </div>

        {/* Clean Airbnb-Style Horizontal Underline Tab Bar (Zero Pill Clutter) */}
        <div
          role="tablist"
          aria-label="Explore category filter"
          className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-[#EBEBEB] -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {filterOptions.map((opt) => {
            const Icon = opt.icon;
            const active = exploreFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setExploreFilter(opt.id)}
                className={`relative inline-flex items-center gap-2 py-3 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                  active
                    ? 'text-[#222222]'
                    : 'text-[#717171] hover:text-[#222222]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#FF385C]' : 'text-[#717171]'
                  }`}
                  aria-hidden="true"
                />
                <span>{opt.label}</span>
                <span className="font-mono text-xs text-[#717171] tabular-nums">
                  {opt.count}
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#222222]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stays Section */}
      {showStays && (
        <div className="space-y-10">
          {STAY_LEGS.map((leg) => {
            const options = STAYS.filter((s) => s.destination === leg.id);

            return (
              <div key={leg.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3 className="text-lg font-semibold text-[#222222]">
                      {leg.heading}
                    </h3>
                    <span className="font-mono text-xs text-[#717171] tabular-nums">
                      {leg.dates}
                    </span>
                  </div>
                  {onOpenTripDay && (
                    <button
                      type="button"
                      onClick={() => onOpenTripDay(leg.dayNumber)}
                      className="text-xs font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2 cursor-pointer"
                    >
                      View Day {leg.dayNumber}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {options.map((stay) => {
                    const isSelected = state.selectedStays[leg.id] === stay.id;
                    const mapsUrl = buildGoogleMapsStayUrl(stay);
                    const agodaUrl = buildAgodaStayUrl(stay);

                    return (
                      <div
                        key={stay.id}
                        className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between transition-[box-shadow,border-color] duration-200 hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] ${
                          isSelected
                            ? 'border-[#181818] shadow-[0_2px_8px_rgba(0,0,0,0.06)]'
                            : 'border-black/[0.08]'
                        }`}
                      >
                        <div>
                          <ActivityCarousel
                            spec={getStayPhotoSpec(stay)}
                            title={stay.name}
                            heightClass="h-52 sm:h-56"
                            roundedClass="rounded-none"
                            maxPhotos={4}
                          />

                          <div className="p-4 sm:p-5">
                            <div className="flex items-center justify-between gap-2 text-xs text-[#717171]">
                              <span className="truncate">
                                {stay.area} <span aria-hidden="true">·</span> {stay.starRating}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#222222] tabular-nums shrink-0">
                                <Star
                                  className="w-3.5 h-3.5 fill-[#222222] text-[#222222]"
                                  aria-hidden="true"
                                />
                                {stay.guestScore} ({stay.reviewsLabel})
                              </span>
                            </div>

                            <h4 className="mt-1.5 text-lg font-semibold text-[#222222] leading-snug">
                              {stay.name}
                            </h4>

                            <p className="mt-1.5 text-sm text-[#484848] leading-relaxed">
                              {stay.coupleNote}
                            </p>

                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#222222] hover:text-[#FF385C] underline underline-offset-2 py-1"
                            >
                              <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                              <span>Google Maps</span>
                              <ExternalLink className="w-3 h-3 text-[#717171] shrink-0" aria-hidden="true" />
                            </a>
                          </div>
                        </div>

                        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-4 border-t border-[#EBEBEB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-lg font-semibold text-[#222222] tabular-nums">
                              {formatINR(stay.priceTotalInr)}
                            </p>
                            <p className="text-xs text-[#717171]">
                              {stay.nights} nights incl. taxes
                              {stay.isUserProvided ? ' · Shortlisted' : ' · Suggested'}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 sm:shrink-0">
                            <a
                              href={agodaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
                            >
                              <span>Agoda</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              onClick={() => onSelectStay(leg.id, stay.id)}
                              aria-pressed={isSelected}
                              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer ${
                                isSelected
                                  ? 'bg-[#222222] text-white'
                                  : 'bg-[#FF385C] hover:bg-[#E31C5F] text-white'
                              }`}
                            >
                              {isSelected && <Check className="w-4 h-4" aria-hidden="true" />}
                              <span>{isSelected ? 'Selected' : 'Select'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Activities & Attractions Grid */}
      {showExperiences && (
        <div
          className={showStays ? 'pt-8 border-t border-black/[0.07]' : ''}
          aria-label="Activities and attractions"
        >
          <div className="flex items-baseline justify-between gap-2 mb-5">
            <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#181818]">
              Activities &amp; Attractions
            </h3>
            <span className="text-xs font-medium text-[#6A6A6A] tabular-nums">
              {experienceList.length} places
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {experienceList.map((exp) => {
              const meta = experienceMetaMap[exp.id] ?? {
                dayNumber: 2,
                destinationLabel: 'Kuala Lumpur',
              };
              const coupleCost = getExperienceCoupleCost(exp);
              const klookUrl = buildKlookExperienceUrl(exp);
              const mapsUrl = buildGoogleMapsPlaceUrl(
                exp.name.replace(/^COMBO:\s*/i, ''),
                meta.destinationLabel
              );

              return (
                <article
                  key={exp.id}
                  className="bg-white rounded-2xl border border-black/[0.08] overflow-hidden flex flex-col justify-between transition-[box-shadow,border-color] duration-200 hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] hover:border-black/[0.14]"
                >
                  <div>
                    <ActivityCarousel
                      spec={getExperiencePhotoSpec(exp)}
                      title={exp.name}
                      heightClass="h-48"
                      roundedClass="rounded-none"
                      compact
                      maxPhotos={4}
                    />

                    <div className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#717171]">
                        <span className="truncate">
                          Day {meta.dayNumber} · {meta.destinationLabel}
                        </span>
                        {exp.rating && (
                          <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#222222] tabular-nums shrink-0">
                            <Star
                              className="w-3.5 h-3.5 fill-[#222222] text-[#222222]"
                              aria-hidden="true"
                            />
                            {exp.rating.toFixed(1)} ({exp.reviewCount})
                          </span>
                        )}
                      </div>

                      <h4 className="mt-1.5 text-base font-semibold text-[#222222] leading-snug">
                        {exp.name}
                      </h4>

                      <p className="mt-1 text-xs sm:text-sm text-[#717171] leading-relaxed">
                        {exp.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3.5 border-t border-[#EBEBEB] space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      {exp.pricingBasis === 'free' ? (
                        <p className="font-mono text-sm font-semibold text-[#222222]">
                          Free Entry
                        </p>
                      ) : (
                        <div>
                          <p className="font-mono text-base font-semibold text-[#222222] tabular-nums">
                            {formatINR(exp.priceInr)}
                            <span className="text-xs font-normal text-[#717171] ml-1">
                              {exp.pricingBasis === 'per_group' ? '/ 2 pax' : '/ pax'}
                            </span>
                          </p>
                          <p className="text-[11px] font-mono text-[#717171] tabular-nums">
                            2 pax: {formatINR(coupleCost)}
                          </p>
                        </div>
                      )}

                      {onOpenTripDay && (
                        <button
                          type="button"
                          onClick={() => onOpenTripDay(meta.dayNumber)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#222222] hover:text-[#FF385C] underline underline-offset-2 min-h-[36px] cursor-pointer"
                        >
                          <CalendarDays className="w-3.5 h-3.5 text-[#FF385C]" aria-hidden="true" />
                          <span>View Day {meta.dayNumber}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={klookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors min-h-[44px]"
                      >
                        <Ticket className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Klook</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[44px]"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                        <span>Maps</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Flights & Ground Transit Section */}
      {showTransit && (
        <div className={showStays || showExperiences ? 'pt-8 border-t border-black/[0.07]' : ''}>
          <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[#181818]">
            Flights &amp; Transit
          </h3>

          <div className="mt-5 divide-y divide-black/[0.07] bg-white border border-black/[0.08] rounded-2xl overflow-hidden">
            {TRANSIT_ITEMS.map((item) => {
              const isFlight = item.id === 'flight-main';
              const isLgkTransfer = item.id === 'transit-lgk-airport';
              const transitMapsUrl = isFlight
                ? buildGoogleMapsPlaceUrl('Kuala Lumpur International Airport', 'Sepang')
                : isLgkTransfer
                ? buildGoogleMapsPlaceUrl('Langkawi International Airport', 'Langkawi')
                : buildGoogleMapsPlaceUrl('Awana SkyWay', 'Genting Highlands');

              const transitImages = getTransitGallery(item);

              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="flex flex-col sm:flex-row gap-4 flex-1 min-w-0">
                    {transitImages.length > 0 && (
                      <div className="sm:w-52 shrink-0">
                        <PhotoCarousel
                          images={transitImages}
                          title={item.title}
                          heightClass="h-40 sm:h-36"
                          roundedClass="rounded-xl"
                          compact
                        />
                      </div>
                    )}

                    <div className="max-w-xl min-w-0">
                      <p className="font-mono text-xs text-[#FF385C] font-semibold">
                        {item.leg} <span aria-hidden="true">·</span> {item.duration}
                        {item.rating ? ` · ★ ${item.rating.toFixed(1)} (${item.reviews})` : ''}
                      </p>
                      <h4 className="mt-1 text-base font-semibold text-[#222222]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm text-[#717171]">{item.details}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2.5">
                        {isFlight ? (
                          <>
                            <a
                              href={buildMakeMyTripFlightUrl('intl')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#222222] hover:bg-black rounded-lg transition-colors min-h-[40px]"
                            >
                              <Plane className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>DEL ↔ KUL · MakeMyTrip</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                            <a
                              href={buildMakeMyTripFlightUrl('domestic')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[40px]"
                            >
                              <Plane className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                              <span>KUL → LGK · MakeMyTrip</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          </>
                        ) : (
                          <a
                            href={buildKlookTransitUrl(item)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[40px]"
                          >
                            <Ticket className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                            <span>Klook</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        )}

                        <a
                          href={transitMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[40px]"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                          <span>Google Maps</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    {isFlight && (
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                        <div>
                          <label
                            htmlFor="flight-pax-input"
                            className="block text-xs text-[#717171] mb-1"
                          >
                            Per Pax Fare (Rs.)
                          </label>
                          <input
                            id="flight-pax-input"
                            type="number"
                            min={0}
                            step={500}
                            value={state.flightPerPaxInr}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (!Number.isNaN(val) && val >= 0) {
                                onUpdateFlightPrice(Math.round(val));
                              }
                            }}
                            className="w-36 px-3 py-2 font-mono text-base sm:text-sm tabular-nums bg-[#F7F7F7] border border-[#DDDDDD] rounded-lg text-[#222222] min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                          />
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-[#717171]">2 Pax Total</p>
                          <p className="font-mono text-base font-semibold text-[#222222] tabular-nums">
                            {formatINR(state.flightPerPaxInr * 2)}
                          </p>
                        </div>
                      </div>
                    )}

                    {isLgkTransfer && (
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="sm:text-right">
                          <p className="font-mono text-base font-semibold text-[#222222] tabular-nums">
                            {formatINR(item.priceInr)}
                          </p>
                          <p className="text-xs text-[#717171]">Private car</p>
                        </div>
                        <button
                          type="button"
                          onClick={onToggleLgkTransfer}
                          aria-pressed={state.includeLgkTransfer}
                          className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer ${
                            state.includeLgkTransfer
                              ? 'bg-[#222222] text-white'
                              : 'bg-[#FF385C] hover:bg-[#E31C5F] text-white'
                          }`}
                        >
                          {state.includeLgkTransfer ? 'Included' : 'Add'}
                        </button>
                      </div>
                    )}

                    {!isFlight && !isLgkTransfer && (
                      <div className="sm:text-right">
                        <p className="font-mono text-sm font-semibold text-[#222222]">
                          In Local Buffer
                        </p>
                        <p className="text-xs text-[#717171]">
                          ~RM 120–160 Grab / RM 20 bus
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
