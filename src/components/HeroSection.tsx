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
    <section id="top" className="border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8 sm:pb-10">
        {/* Balanced 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs sm:text-sm font-medium text-emerald-800 tracking-wide mb-3">
                Dec 12 – 20, 2026 <span aria-hidden="true">·</span> Couple’s Balanced Escape{' '}
                <span aria-hidden="true">·</span> Mid-Range
              </p>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[2.9rem] font-semibold tracking-tight text-slate-950 leading-[1.12] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                Kuala Lumpur, Genting Highlands &amp; Langkawi
              </h1>

              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                Eight nights across three distinct Malaysian climates—from PETRONAS skyline views
                and vibrant Bukit Bintang evenings to misty 18°C mountain cable cars, theme park
                thrills, and quiet Andaman sunsets along Pantai Tengah.
              </p>

              <p className="mt-4 text-xs sm:text-sm text-slate-500">
                Cable car &amp; views <span aria-hidden="true">·</span> Theme parks &amp; rides{' '}
                <span aria-hidden="true">·</span> Nature &amp; beaches{' '}
                <span aria-hidden="true">·</span> Top attractions
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreItinerary}
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <span>Explore 9-Day Plan</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('budget')}
                className="px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-950 border border-slate-300 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                Review Live Budget
              </button>
            </div>
          </div>

          {/* Right Column: Full-bleed matching-height editorial photography */}
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden min-h-[260px] sm:min-h-[340px] lg:min-h-0 border border-slate-200/80">
            <ResilientImage
              src={IMAGES.klHero}
              alt="PETRONAS Twin Towers glowing over KLCC Park pond at twilight in Kuala Lumpur"
              fallbackTitle="Kuala Lumpur Skyline"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
            />
            <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs font-mono text-slate-200/90 tracking-wide">
                  NEW DELHI (DEL) → KUL → GENTING → LGK
                </p>
                <p className="font-display text-lg sm:text-xl font-medium mt-0.5">
                  Skyline, Cloud Forest &amp; Andaman Coast
                </p>
              </div>
              <span className="hidden sm:inline font-mono text-xs text-slate-200 tabular-nums shrink-0">
                7 Full Days · 8 Nights
              </span>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Trip Snapshot Strip below the Hero Split */}
        <div
          data-testid="trip-snapshot-strip"
          className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Trip Span</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold text-slate-950 tabular-nums">
              8 Nights / 9 Days
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Dec 12 – 20, 2026 · 7 full days
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Stays &amp; Flights Base</p>
            <p className="mt-1 font-mono text-lg sm:text-xl font-semibold text-slate-950 tabular-nums">
              {formatINR(budget.staysCoupleInr)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              8N stay · Flights {formatINR(Math.round(budget.flightsCoupleInr / 2))}/pax
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Live Couple Estimate (2 Pax)</p>
            <p
              data-testid="hero-live-total"
              className="mt-1 font-mono text-lg sm:text-xl font-semibold text-emerald-800 tabular-nums"
            >
              {formatINR(budget.grandTotalCoupleInr)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {formatINR(budget.grandTotalPerPersonInr)} per person · all-in
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Couple Readiness</p>
            <p
              data-testid="hero-readiness"
              className="mt-1 font-mono text-lg sm:text-xl font-semibold text-slate-950 tabular-nums"
            >
              {readiness.checkedCount} / {readiness.totalChecklist} Ready
            </p>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {readiness.percentReady}% checklist complete
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
