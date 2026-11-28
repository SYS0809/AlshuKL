import { ArrowRight, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { DESTINATION_CHAPTERS, IMAGES, ITINERARY_DAYS, STAYS } from '../data/tripData';
import type { DestinationId, TripState } from '../types/trip';
import { formatINR } from '../utils/budget';
import { ResilientImage } from './ResilientImage';

interface ExploreChaptersStripProps {
  selectedStays: TripState['selectedStays'];
  onOpenTrips: (destination?: DestinationId | 'all') => void;
}

const CHAPTER_CARD_META: Record<
  DestinationId,
  { image: string; alt: string; daysRange: string; stopsCount: number }
> = {
  kl: {
    image: IMAGES.klHero,
    alt: 'PETRONAS Twin Towers and KLCC Park skyline at dusk',
    daysRange: 'Days 1–3 · Dec 12–15',
    stopsCount: ITINERARY_DAYS.filter((d) => d.destination === 'kl').reduce(
      (sum, d) => sum + d.slots.length,
      0
    ),
  },
  genting: {
    image: IMAGES.gentingClouds,
    alt: 'Awana SkyWay gondola ascending over misty Genting Highlands rainforest',
    daysRange: 'Days 4–5 · Dec 15–17',
    stopsCount: ITINERARY_DAYS.filter((d) => d.destination === 'genting').reduce(
      (sum, d) => sum + d.slots.length,
      0
    ),
  },
  langkawi: {
    image: IMAGES.pantaiSunset,
    alt: 'Golden sunset walk along Pantai Tengah beach in Langkawi',
    daysRange: 'Days 6–9 · Dec 17–20',
    stopsCount: ITINERARY_DAYS.filter((d) => d.destination === 'langkawi').reduce(
      (sum, d) => sum + d.slots.length,
      0
    ),
  },
};

export function MobileAirbnbSearchTrigger({
  onOpenTrips,
}: {
  onOpenTrips: () => void;
}) {
  return (
    <div className="md:hidden px-4 pt-3 pb-1 bg-white">
      <button
        type="button"
        onClick={onOpenTrips}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-[#DDDDDD] rounded-full shadow-[0_3px_12px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)] transition-shadow min-h-[54px] text-left cursor-pointer active:scale-[0.99]"
      >
        <span className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-full bg-[#FF385C] text-white flex items-center justify-center shrink-0">
            <Search className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-[#222222] truncate">
              Explore Malaysia Trip
            </span>
            <span className="block text-[11px] text-[#717171] truncate">
              KL · Genting · Langkawi · Dec 12–20 · 2 guests
            </span>
          </span>
        </span>
        <span className="w-8 h-8 rounded-full border border-[#EBEBEB] flex items-center justify-center text-[#222222] shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}

export function ExploreChaptersStrip({
  selectedStays,
  onOpenTrips,
}: ExploreChaptersStripProps) {
  return (
    <section
      aria-label="Explore trip chapters"
      className="md:hidden max-w-7xl mx-auto px-4 py-6 space-y-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#222222] tracking-tight">
            Jump Into Your Trips
          </h2>
          <p className="text-xs text-[#717171] mt-0.5">
            Tap any Malaysia chapter to open its day-by-day route and Google Map.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenTrips('all')}
          className="text-xs font-semibold text-[#FF385C] whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center gap-1 cursor-pointer"
        >
          <span>All 9 Days</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4">
        {DESTINATION_CHAPTERS.map((chapter) => {
          const meta = CHAPTER_CARD_META[chapter.id];
          const activeStay = STAYS.find((s) => s.id === selectedStays[chapter.id]);
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onOpenTrips(chapter.id)}
              className="w-full text-left bg-white border border-[#EBEBEB] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.04)] active:scale-[0.99] transition-transform cursor-pointer block"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <ResilientImage
                  src={meta.image}
                  alt={meta.alt}
                  fallbackTitle={chapter.label}
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                />
                <div className="absolute bottom-0 inset-x-0 p-4 text-white flex items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-[11px] text-white/90">
                      {meta.daysRange} · {chapter.nights} Nights
                    </p>
                    <h3 className="text-lg font-semibold leading-snug">
                      {chapter.label}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-[#222222] text-xs font-semibold shrink-0">
                    <span>Open Trip</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF385C]" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[#717171] truncate">
                    {chapter.climate} · {meta.stopsCount} mapped stops
                  </p>
                  {activeStay && (
                    <p className="mt-0.5 text-xs font-medium text-[#222222] truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#FF385C] shrink-0" aria-hidden="true" />
                      <span className="truncate">{activeStay.name}</span>
                    </p>
                  )}
                </div>
                {activeStay && (
                  <span className="font-mono text-xs font-semibold text-[#222222] tabular-nums whitespace-nowrap shrink-0">
                    {formatINR(activeStay.priceTotalInr)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
