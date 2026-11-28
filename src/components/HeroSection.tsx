import { ArrowDownRight } from 'lucide-react';
import { IMAGES } from '../data/tripData';
import type { ActiveTab, BudgetSummary } from '../types/trip';
import { formatINR } from '../utils/budget';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  budget: BudgetSummary;
  readiness: {
    checkedCount: number;
    totalChecklist: number;
    percentReady: number;
  };
  onExploreItinerary: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export function HeroSection({
  budget,
  readiness,
  onExploreItinerary,
  onNavigateTab,
}: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-[#EBEBEB] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-10 pb-5 sm:pb-9">
        {/* Balanced 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-0.5 sm:py-1">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#FF385C] tracking-tight mb-2">
                Dec 12 – 20, 2026 <span aria-hidden="true">·</span> Couple’s Balanced Escape{' '}
                <span aria-hidden="true">·</span> Mid-Range
              </p>

              <h1
                className="font-display text-[1.7rem] sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-[#222222] leading-[1.12] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                Kuala Lumpur, Genting Highlands &amp; Langkawi
              </h1>

              <p className="mt-2.5 sm:mt-3.5 text-sm sm:text-base text-[#717171] leading-relaxed max-w-xl">
                Eight nights across three distinct Malaysian climates—from PETRONAS skyline views
                and vibrant Bukit Bintang evenings to misty 18°C mountain cable cars, theme park
                thrills, and quiet Andaman sunsets along Pantai Tengah.
              </p>

              <p className="mt-2.5 sm:mt-3.5 text-xs sm:text-sm text-[#484848]">
                Cable car &amp; views <span aria-hidden="true">·</span> Theme parks &amp; rides{' '}
                <span aria-hidden="true">·</span> Nature &amp; beaches{' '}
                <span aria-hidden="true">·</span> Top attractions
              </p>
            </div>

            <div className="mt-4 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onExploreItinerary}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C]"
              >
                <span>9-Day Trip Plan</span>
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('stays')}
                className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#222222] bg-white hover:bg-[#F7F7F7] border border-[#222222] rounded-xl sm:rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222222]"
              >
                Explore Stays &amp; Tours
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('budget')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#717171] hover:text-[#222222] hover:bg-[#F7F7F7] border border-[#DDDDDD] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222222]"
              >
                Live Budget
              </button>
            </div>
          </div>

          {/* Right Column: Clean Airbnb-style multi-destination photo frame */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-2 sm:gap-2.5 h-44 sm:h-auto sm:min-h-[320px]">
            <div className="col-span-8 relative rounded-2xl overflow-hidden border border-[#EBEBEB]">
              <ResilientImage
                src={IMAGES.klHero}
                alt="PETRONAS Twin Towers glowing over KLCC Park pond at twilight in Kuala Lumpur"
                fallbackTitle="Kuala Lumpur Skyline"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-3 sm:p-5 text-white">
                <p className="text-[10px] sm:text-[11px] font-mono text-white/90 tracking-wide truncate">
                  NEW DELHI (DEL) → KUL → GENTING → LGK
                </p>
                <p className="font-sans text-sm sm:text-lg font-semibold mt-0.5 leading-snug">
                  Skyline, Cloud Forest &amp; Andaman Coast
                </p>
              </div>
            </div>

            <div className="col-span-4 grid grid-rows-2 gap-2 sm:gap-2.5">
              <div className="relative rounded-2xl overflow-hidden border border-[#EBEBEB]">
                <ResilientImage
                  src={IMAGES.gentingClouds}
                  alt="Awana SkyWay gondola gliding above misty Genting Highlands"
                  fallbackTitle="Genting Highlands"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-[#EBEBEB]">
                <ResilientImage
                  src={IMAGES.pantaiSunset}
                  alt="Pantai Tengah golden sunset beach in Langkawi"
                  fallbackTitle="Langkawi Coast"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Trip Snapshot Strip below the Hero Split */}
        <div
          data-testid="trip-snapshot-strip"
          className="mt-5 sm:mt-7 pt-4 sm:pt-6 border-t border-[#EBEBEB] grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8"
        >
          <div>
            <p className="text-xs font-medium text-[#717171]">Trip Span</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#222222] tabular-nums">
              8 Nights / 9 Days
            </p>
            <p className="mt-0.5 text-xs text-[#717171]">
              Dec 12 – 20, 2026 · 7 full days
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#717171]">Stays &amp; Flights Base</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#222222] tabular-nums">
              {formatINR(budget.staysCoupleInr)}
            </p>
            <p className="mt-0.5 text-xs text-[#717171] tabular-nums">
              8N stay · Flights {formatINR(Math.round(budget.flightsCoupleInr / 2))}/pax
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#717171]">Live Couple Estimate (2 Pax)</p>
            <p
              data-testid="hero-live-total"
              className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#FF385C] tabular-nums"
            >
              {formatINR(budget.grandTotalCoupleInr)}
            </p>
            <p className="mt-0.5 text-xs text-[#717171] tabular-nums">
              {formatINR(budget.grandTotalPerPersonInr)} per person · all-in
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#717171]">Couple Readiness</p>
            <p
              data-testid="hero-readiness"
              className="mt-1 font-mono text-lg sm:text-xl font-semibold text-[#222222] tabular-nums"
            >
              {readiness.checkedCount} / {readiness.totalChecklist} Ready
            </p>
            <p className="mt-0.5 text-xs text-[#717171] tabular-nums">
              {readiness.percentReady}% checklist complete
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
