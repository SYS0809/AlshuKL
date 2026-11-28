import { ArrowDownRight } from 'lucide-react';
import { IMAGES } from '../data/tripData';
import type { ActiveTab, BudgetSummary } from '../types/trip';
import { formatINR } from '../utils/budget';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  budget: BudgetSummary;
  onExploreItinerary: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export function HeroSection({
  budget,
  onExploreItinerary,
  onNavigateTab,
}: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-[#EBEBEB] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-6 sm:pb-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-0.5">
            <div>
              <p className="text-xs sm:text-sm font-medium text-[#717171]">
                <span className="font-semibold text-[#FF385C]">Dec 12–20, 2026</span>
                <span aria-hidden="true"> · </span>
                <span>8 Nights</span>
                <span aria-hidden="true"> · </span>
                <span>New Delhi → KL → Genting → Langkawi</span>
              </p>

              <h1
                className="mt-2 font-display text-[1.75rem] sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#222222] leading-[1.12] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                Kuala Lumpur, Genting Highlands &amp; Langkawi
              </h1>

              <p className="mt-3 text-sm sm:text-base text-[#717171] leading-relaxed max-w-lg">
                3 nights in Kuala Lumpur, 2 nights in Genting Highlands, and 3 nights on Pantai
                Tengah for two—balanced across skyline views, mountain rides, and beach time.
              </p>
            </div>

            <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onExploreItinerary}
                className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C]"
              >
                <span>View Itinerary</span>
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('stays')}
                className="inline-flex items-center justify-center px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#222222] bg-white hover:bg-[#F7F7F7] border border-[#DDDDDD] hover:border-[#222222] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#222222]"
              >
                Explore Stays
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-12 gap-2 sm:gap-2.5 h-44 sm:h-auto sm:min-h-[280px]">
            <div className="col-span-8 relative rounded-2xl overflow-hidden">
              <ResilientImage
                src={IMAGES.klHero}
                alt="PETRONAS Twin Towers over KLCC Park pond at dusk"
                fallbackTitle="Kuala Lumpur"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="col-span-4 grid grid-rows-2 gap-2 sm:gap-2.5">
              <div className="relative rounded-2xl overflow-hidden">
                <ResilientImage
                  src={IMAGES.gentingClouds}
                  alt="Awana SkyWay gondola over misty Genting Highlands"
                  fallbackTitle="Genting Highlands"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="relative rounded-2xl overflow-hidden">
                <ResilientImage
                  src={IMAGES.pantaiSunset}
                  alt="Sunset shoreline at Pantai Tengah in Langkawi"
                  fallbackTitle="Langkawi"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Clean 3-Column Factual Cost Strip (No Redundant Dates or Arbitrary Scores) */}
        <div
          data-testid="trip-snapshot-strip"
          className="mt-6 pt-5 border-t border-[#EBEBEB] grid grid-cols-3 gap-3 sm:gap-8"
        >
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-[#717171] truncate">Stays (8N)</p>
            <p className="mt-0.5 font-mono text-sm sm:text-xl font-semibold text-[#222222] tabular-nums whitespace-nowrap">
              {formatINR(budget.staysCoupleInr)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-[#717171] truncate">Flights (2 Pax)</p>
            <p className="mt-0.5 font-mono text-sm sm:text-xl font-semibold text-[#222222] tabular-nums whitespace-nowrap">
              {formatINR(budget.flightsCoupleInr)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs text-[#717171] truncate">Estimated Total</p>
            <button
              type="button"
              onClick={() => onNavigateTab('budget')}
              data-testid="hero-live-total"
              className="mt-0.5 font-mono text-sm sm:text-xl font-semibold text-[#FF385C] hover:underline underline-offset-4 tabular-nums whitespace-nowrap text-left cursor-pointer"
            >
              {formatINR(budget.grandTotalCoupleInr)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
