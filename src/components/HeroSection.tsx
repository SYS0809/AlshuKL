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
    <section id="top" className="border-b border-black/[0.07] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-9 pb-6 sm:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-0.5">
            <div>
              <p className="text-xs sm:text-[13px] font-medium text-[#6A6A6A] tabular-nums">
                <span className="font-semibold text-[#FF385C]">Dec 12–20, 2026</span>
                <span aria-hidden="true" className="mx-1.5 text-black/25">·</span>
                <span>8 Nights</span>
                <span aria-hidden="true" className="mx-1.5 text-black/25">·</span>
                <span>DEL → KL → Genting → Langkawi</span>
              </p>

              <h1 className="mt-2.5 text-[1.75rem] sm:text-[2.25rem] lg:text-[2.65rem] font-bold tracking-[-0.03em] text-[#181818] leading-[1.08] max-w-xl">
                Kuala Lumpur, Genting Highlands &amp; Langkawi
              </h1>

              <p className="mt-3 text-sm sm:text-[15px] text-[#6A6A6A] leading-[1.6] max-w-lg">
                3 nights in Kuala Lumpur, 2 nights in Genting Highlands, and 3 nights on Pantai
                Tengah for two—paced across skyline views, mountain rides, and beach time.
              </p>
            </div>

            <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onExploreItinerary}
                className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] active:scale-[0.97] rounded-xl transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C]"
              >
                <span>View Itinerary</span>
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('stays')}
                className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#181818] bg-white hover:bg-black/[0.03] border border-black/[0.14] hover:border-black/30 active:scale-[0.97] rounded-xl transition-[background-color,border-color,transform] duration-150 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181818]"
              >
                Explore Stays
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-12 gap-2 sm:gap-2.5 h-44 sm:h-auto sm:min-h-[272px]">
            <div className="col-span-8 relative rounded-2xl overflow-hidden bg-[#F4F4F4] ring-1 ring-inset ring-black/[0.08] group">
              <ResilientImage
                src={IMAGES.klHero}
                alt="PETRONAS Twin Towers over KLCC Park pond at dusk"
                fallbackTitle="Kuala Lumpur"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="col-span-4 grid grid-rows-2 gap-2 sm:gap-2.5">
              <div className="relative rounded-2xl overflow-hidden bg-[#F4F4F4] ring-1 ring-inset ring-black/[0.08] group">
                <ResilientImage
                  src={IMAGES.gentingClouds}
                  alt="Awana SkyWay gondola over misty Genting Highlands"
                  fallbackTitle="Genting Highlands"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="relative rounded-2xl overflow-hidden bg-[#F4F4F4] ring-1 ring-inset ring-black/[0.08] group">
                <ResilientImage
                  src={IMAGES.pantaiSunset}
                  alt="Sunset shoreline at Pantai Tengah in Langkawi"
                  fallbackTitle="Langkawi"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Hairline 3-Column Financial Snapshot Strip */}
        <div
          data-testid="trip-snapshot-strip"
          className="mt-6 pt-5 border-t border-black/[0.07] grid grid-cols-3 divide-x divide-black/[0.07]"
        >
          <div className="min-w-0 pr-3 sm:pr-6">
            <p className="text-[11px] sm:text-xs font-medium text-[#6A6A6A] truncate">
              Stays (8N)
            </p>
            <p className="mt-0.5 text-sm sm:text-lg font-semibold tracking-[-0.02em] text-[#181818] tabular-nums whitespace-nowrap">
              {formatINR(budget.staysCoupleInr)}
            </p>
          </div>

          <div className="min-w-0 px-3 sm:px-6">
            <p className="text-[11px] sm:text-xs font-medium text-[#6A6A6A] truncate">
              Flights (2 Pax)
            </p>
            <p className="mt-0.5 text-sm sm:text-lg font-semibold tracking-[-0.02em] text-[#181818] tabular-nums whitespace-nowrap">
              {formatINR(budget.flightsCoupleInr)}
            </p>
          </div>

          <div className="min-w-0 pl-3 sm:pl-6">
            <p className="text-[11px] sm:text-xs font-medium text-[#6A6A6A] truncate">
              Estimated Total
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('budget')}
              data-testid="hero-live-total"
              className="mt-0.5 text-sm sm:text-lg font-semibold tracking-[-0.02em] text-[#FF385C] hover:underline underline-offset-4 tabular-nums whitespace-nowrap text-left cursor-pointer"
            >
              {formatINR(budget.grandTotalCoupleInr)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
