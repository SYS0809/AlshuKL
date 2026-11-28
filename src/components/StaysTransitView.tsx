import { useMemo, useState } from 'react';
import {
  BedDouble,
  CalendarDays,
  Check,
  Compass,
  ExternalLink,
  MapPin,
  Plane,
  Sparkles,
  Star,
  Ticket,
} from 'lucide-react';
import { EXPERIENCES, ITINERARY_DAYS, STAYS, TRANSIT_ITEMS } from '../data/tripData';
import {
  getExperienceGallery,
  getStayGallery,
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
  note: string;
}[] = [
  {
    id: 'kl',
    heading: '01. Kuala Lumpur Stays',
    dates: 'Dec 12 – 15 · 3 Nights',
    note: 'Compare your shortlisted Bukit Bintang value stay and KLCC view suite.',
  },
  {
    id: 'genting',
    heading: '02. Genting Highlands Stays',
    dates: 'Dec 15 – 17 · 2 Nights',
    note: 'AlshuKL mid-range picks to complete your highland chapter—value valley suite or summit walk-to-rides hotel.',
  },
  {
    id: 'langkawi',
    heading: '03. Langkawi Beach Stays',
    dates: 'Dec 17 – 20 · 3 Nights',
    note: 'Quiet couple-friendly Pantai Tengah properties steps from sunset dining.',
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

  const experienceList = useMemo(() => Object.values(EXPERIENCES), []);

  const experienceMetaMap = useMemo(() => {
    const map: Record<
      string,
      { dayNumber: number; destinationLabel: string; weekday: string; dateLabel: string }
    > = {};
    for (const day of ITINERARY_DAYS) {
      for (const expId of day.experienceIds) {
        if (!map[expId]) {
          map[expId] = {
            dayNumber: day.dayNumber,
            destinationLabel: day.destinationLabel,
            weekday: day.weekday,
            dateLabel: day.dateLabel,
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
      label: 'All Highlights',
      count: STAYS.length + experienceList.length + TRANSIT_ITEMS.length,
      icon: Compass,
    },
    {
      id: 'stays',
      label: 'Stays & Resorts',
      count: STAYS.length,
      icon: BedDouble,
    },
    {
      id: 'experiences',
      label: 'Activities & Tours',
      count: experienceList.length,
      icon: Sparkles,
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
      aria-label="Explore Malaysia stays, activities, flights, and transit"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10 sm:space-y-12"
    >
      {/* Airbnb Explore Header & Category Filter Strip */}
      <div className="space-y-5 pb-6 border-b border-[#EBEBEB]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#FF385C]">
              Explore Malaysia · 8 Nights Dec 12–20, 2026
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#222222] tracking-tight">
              Stays, Activities &amp; Island Transit
            </h2>
            <p className="mt-1.5 text-sm text-[#717171] max-w-2xl">
              Swipe 5 photos on every stay, attraction, and transfer—then book live rates
              on Agoda, Klook, MakeMyTrip, or jump straight into that day in Trips.
            </p>
          </div>

          <div className="md:text-right shrink-0">
            <p className="text-xs text-[#717171]">Selected 8-Night Stay Total</p>
            <p
              data-testid="stays-total-inr"
              className="font-mono text-2xl font-semibold text-[#222222] tabular-nums"
            >
              {formatINR(totalSelectedStays)}
            </p>
            <p className="text-xs text-[#717171]">
              Baseline starts from Rs. 40,675 with taxes
            </p>
          </div>
        </div>

        {/* Airbnb Horizontal Category Switcher */}
        <div
          role="tablist"
          aria-label="Explore category filter"
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0"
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
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C] ${
                  active
                    ? 'bg-[#222222] text-white border-[#222222]'
                    : 'bg-white text-[#222222] border-[#DDDDDD] hover:border-[#222222]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#FF385C]' : 'text-[#717171]'
                  }`}
                  aria-hidden="true"
                />
                <span>{opt.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-white/75' : 'text-[#717171]'
                  }`}
                >
                  ({opt.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Airbnb-Style Hotel Listing Grid per Chapter */}
      {showStays && (
        <div className="space-y-10">
          {STAY_LEGS.map((leg) => {
            const options = STAYS.filter((s) => s.destination === leg.id);
            const chapterDay =
              leg.id === 'kl' ? 1 : leg.id === 'genting' ? 4 : 6;

            return (
              <div key={leg.id}>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                  <h3 className="text-lg font-semibold text-[#222222]">
                    {leg.heading}
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#717171] tabular-nums">
                      {leg.dates}
                    </span>
                    {onOpenTripDay && (
                      <button
                        type="button"
                        onClick={() => onOpenTripDay(chapterDay)}
                        className="text-xs font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2 cursor-pointer"
                      >
                        Open Day {chapterDay} in Trips
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#717171] mb-5">{leg.note}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  {options.map((stay) => {
                    const isSelected = state.selectedStays[leg.id] === stay.id;
                    const mapsUrl = buildGoogleMapsStayUrl(stay);
                    const agodaUrl = buildAgodaStayUrl(stay);

                    return (
                      <div
                        key={stay.id}
                        className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] ${
                          isSelected
                            ? 'border-[#222222] ring-1 ring-[#222222]/15'
                            : 'border-[#EBEBEB]'
                        }`}
                      >
                        <div>
                          <div className="border-b border-[#EBEBEB]">
                            <PhotoCarousel
                              images={getStayGallery(stay)}
                              title={stay.name}
                              heightClass="h-52 sm:h-56"
                              roundedClass="rounded-none"
                            />
                          </div>

                          <div className="p-4 sm:p-6">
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
                              <a
                                href={agodaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-[#FF385C] hover:underline underline-offset-2 transition-colors"
                              >
                                {stay.name}
                              </a>
                            </h4>

                            <div className="mt-1.5 flex flex-wrap items-center gap-3">
                              <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#008489] hover:text-[#222222] hover:underline underline-offset-2 min-h-[32px]"
                              >
                                <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                                <span>View on Google Maps</span>
                                <ExternalLink className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
                              </a>
                            </div>

                            <p className="mt-2 text-sm font-medium text-[#484848]">
                              {stay.highlight}
                            </p>

                            <p className="mt-2 text-xs sm:text-sm text-[#717171] leading-relaxed">
                              {stay.coupleNote}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-4 border-t border-[#EBEBEB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-lg sm:text-xl font-semibold text-[#222222] tabular-nums underline underline-offset-4 decoration-[#DDDDDD]">
                              {formatINR(stay.priceTotalInr)}
                            </p>
                            <p className="mt-1 text-xs text-[#717171]">
                              {stay.nights} nights with taxes{' '}
                              {stay.isUserProvided ? '· Shortlisted' : '· AlshuKL Pick'}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 sm:shrink-0">
                            <a
                              href={agodaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors whitespace-nowrap min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                            >
                              <span>Book on Agoda</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            </a>

                            <button
                              type="button"
                              onClick={() => onSelectStay(leg.id, stay.id)}
                              aria-pressed={isSelected}
                              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                                isSelected
                                  ? 'bg-[#222222] text-white'
                                  : 'bg-[#FF385C] hover:bg-[#E31C5F] text-white'
                              }`}
                            >
                              {isSelected && <Check className="w-4 h-4" aria-hidden="true" />}
                              <span>{isSelected ? 'Selected' : 'Select Stay'}</span>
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

      {/* Airbnb Explore Activities & Experiences Grid */}
      {showExperiences && (
        <div
          className={showStays ? 'pt-8 border-t border-[#EBEBEB]' : ''}
          aria-label="Explore experiences and tours"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#222222]">
                Experiences &amp; Attractions to Explore
              </h3>
              <p className="mt-1 text-sm text-[#717171]">
                Every signature stop—from PETRONAS Twin Towers to Langkawi SkyCab &amp; mangrove kayaking—with 5-photo galleries and live booking links.
              </p>
            </div>
            <span className="font-mono text-xs text-[#717171] tabular-nums shrink-0">
              {experienceList.length} curated experiences
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {experienceList.map((exp) => {
              const meta = experienceMetaMap[exp.id] ?? {
                dayNumber: 2,
                destinationLabel: 'Kuala Lumpur',
                weekday: 'Sun',
                dateLabel: 'Dec 13',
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
                  className="bg-white rounded-2xl border border-[#EBEBEB] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)]"
                >
                  <div>
                    <div className="border-b border-[#EBEBEB]">
                      <PhotoCarousel
                        images={getExperienceGallery(exp)}
                        title={exp.name}
                        heightClass="h-48 sm:h-52"
                        roundedClass="rounded-none"
                        compact
                      />
                    </div>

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
                              {exp.pricingBasis === 'per_group'
                                ? '/ couple'
                                : '/ pax'}
                            </span>
                          </p>
                          <p className="text-[11px] font-mono text-[#717171] tabular-nums">
                            Couple total: {formatINR(coupleCost)}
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
                        <span>Book Klook</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[44px]"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                        <span>Maps Pin</span>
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
        <div className={showStays || showExperiences ? 'pt-8 border-t border-[#EBEBEB]' : ''}>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#222222]">
            Flights &amp; Pre-Arranged Transit
          </h3>
          <p className="mt-1 text-sm text-[#717171]">
            Adjust your per-person airfare if you lock in a different fare, book flights on
            MakeMyTrip, or reserve private transfers on Klook.
          </p>

          <div className="mt-6 divide-y divide-[#EBEBEB] bg-white border border-[#EBEBEB] rounded-2xl overflow-hidden">
            {TRANSIT_ITEMS.map((item) => {
              const isFlight = item.id === 'flight-main';
              const isLgkTransfer = item.id === 'transit-lgk-airport';
              const transitMapsUrl = isFlight
                ? buildGoogleMapsPlaceUrl('Kuala Lumpur International Airport', 'Sepang')
                : isLgkTransfer
                ? buildGoogleMapsPlaceUrl('Langkawi International Airport', 'Langkawi')
                : buildGoogleMapsPlaceUrl('Awana SkyWay', 'Genting Highlands');

              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="flex flex-col sm:flex-row gap-4 flex-1 min-w-0">
                    <div className="sm:w-52 shrink-0">
                      <PhotoCarousel
                        images={getTransitGallery(item)}
                        title={item.title}
                        heightClass="h-40 sm:h-36"
                        roundedClass="rounded-xl"
                        compact
                      />
                    </div>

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
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#008489] hover:bg-[#006D72] rounded-lg transition-colors min-h-[44px]"
                            >
                              <Plane className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>DEL ↔ KUL on MakeMyTrip</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                            <a
                              href={buildMakeMyTripFlightUrl('domestic')}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[44px]"
                            >
                              <Plane className="w-3.5 h-3.5 text-[#008489] shrink-0" aria-hidden="true" />
                              <span>KUL → LGK on MakeMyTrip</span>
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                          </>
                        ) : (
                          <a
                            href={buildKlookTransitUrl(item)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[44px]"
                          >
                            <Ticket className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                            <span>Book on Klook</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        )}

                        <a
                          href={transitMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] rounded-lg transition-colors min-h-[44px]"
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
                          <p className="text-xs text-[#717171]">Per private vehicle</p>
                        </div>
                        <button
                          type="button"
                          onClick={onToggleLgkTransfer}
                          aria-pressed={state.includeLgkTransfer}
                          className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                            state.includeLgkTransfer
                              ? 'bg-[#222222] text-white'
                              : 'bg-[#FF385C] hover:bg-[#E31C5F] text-white'
                          }`}
                        >
                          {state.includeLgkTransfer ? 'Included' : 'Add Transfer'}
                        </button>
                      </div>
                    )}

                    {!isFlight && !isLgkTransfer && (
                      <div className="sm:text-right">
                        <p className="font-mono text-sm font-semibold text-[#222222]">
                          Covered in Local Buffer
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
