import { useState } from 'react';
import type { BudgetSummary, TripState } from '../types/trip';
import { formatINR, formatMYR } from '../utils/budget';

interface BudgetViewProps {
  state: TripState;
  budget: BudgetSummary;
  onUpdateDailyBuffer: (amountInr: number) => void;
  onResetDefaults: () => void;
}

export function BudgetView({
  state,
  budget,
  onUpdateDailyBuffer,
  onResetDefaults,
}: BudgetViewProps) {
  const [viewMode, setViewMode] = useState<'couple' | 'per_person'>('couple');
  const [showMyr, setShowMyr] = useState(true);

  const displayedTotal =
    viewMode === 'couple'
      ? budget.grandTotalCoupleInr
      : budget.grandTotalPerPersonInr;

  const segments = [
    {
      label: 'Flights',
      amount: budget.flightsCoupleInr,
      colorClass: 'bg-slate-900',
    },
    {
      label: 'Stays (8N)',
      amount: budget.staysCoupleInr,
      colorClass: 'bg-emerald-700',
    },
    {
      label: 'Experiences & Transfers',
      amount: budget.experiencesCoupleInr + budget.transfersCoupleInr + budget.customCoupleInr,
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Dining & Local Grab',
      amount: budget.foodAndLocalCoupleInr,
      colorClass: 'bg-slate-400',
    },
  ];

  const safeGrand = Math.max(1, budget.grandTotalCoupleInr);

  return (
    <section
      aria-label="Live trip budget ledger"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8"
    >
      {/* Top Controls & Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-emerald-800">
            Mid-Range Couple Budget Ledger
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
            Live Trip Cost Breakdown
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Updates automatically as you switch theme parks, cable-car tours, hotel upgrades,
            or custom couple stops.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Couple vs Per Person Selector */}
          <div
            role="group"
            aria-label="Budget display mode"
            className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setViewMode('couple')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                viewMode === 'couple'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Couple Total (2 Pax)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('per_person')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                viewMode === 'per_person'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Per Person (1 Pax)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMyr((v) => !v)}
            aria-pressed={showMyr}
            className="px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-950 bg-white border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
          >
            {showMyr ? 'Hide MYR Ref' : 'Show MYR Ref'}
          </button>
        </div>
      </div>

      {/* Headline Total + Proportional Spend Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {viewMode === 'couple'
                ? 'Estimated All-In Total (2 Travelers · 8 Nights)'
                : 'Estimated All-In Share (1 Traveler · 8 Nights)'}
            </p>
            <p
              data-testid="budget-grand-total"
              className="mt-1 font-mono text-3xl sm:text-4xl font-semibold text-slate-950 tabular-nums"
            >
              {formatINR(displayedTotal)}
            </p>
            {showMyr && (
              <p className="mt-1 font-mono text-sm text-emerald-800 tabular-nums">
                Approx. {formatMYR(displayedTotal)} at 1 MYR ≈ Rs. 19.50
              </p>
            )}
          </div>

          {/* Customizable Daily Food & Local Transport Slider */}
          <div className="w-full md:w-80 pt-4 md:pt-0 border-t md:border-t-0 border-slate-200">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label
                htmlFor="daily-buffer-slider"
                className="font-medium text-slate-700"
              >
                Daily Dining &amp; Grab (Couple)
              </label>
              <span className="font-mono font-semibold text-slate-950 tabular-nums">
                {formatINR(state.dailyFoodAndGrabCoupleInr)} / day
              </span>
            </div>
            <input
              id="daily-buffer-slider"
              type="range"
              min={2000}
              max={10000}
              step={500}
              value={state.dailyFoodAndGrabCoupleInr}
              onChange={(e) => onUpdateDailyBuffer(Number(e.target.value))}
              className="w-full accent-emerald-800 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500 tabular-nums mt-1">
              <span>Rs. 2,000 (Light)</span>
              <span>Rs. 4,500 (Mid)</span>
              <span>Rs. 10,000 (Splurge)</span>
            </div>
          </div>
        </div>

        {/* Proportional Horizontal Spend Bar */}
        <div className="mt-6">
          <div
            aria-label="Proportional budget allocation"
            className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100"
          >
            {segments.map((seg) => {
              const pct = (seg.amount / safeGrand) * 100;
              if (pct <= 0) return null;
              return (
                <div
                  key={seg.label}
                  style={{ width: `${pct}%` }}
                  className={`${seg.colorClass} h-full transition-all duration-200`}
                  title={`${seg.label}: ${formatINR(seg.amount)} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {segments.map((seg) => {
              const value = viewMode === 'couple' ? seg.amount : Math.round(seg.amount / 2);
              const pct = Math.round((seg.amount / safeGrand) * 100);
              return (
                <div key={seg.label}>
                  <p className="text-xs text-slate-500">
                    {seg.label} <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums">{pct}%</span>
                  </p>
                  <p className="mt-0.5 font-mono text-sm sm:text-base font-semibold text-slate-950 tabular-nums">
                    {formatINR(value)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Itemized Tabular Financial Ledger */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold text-slate-950">
            Itemized Trip Ledger
          </h3>
          <button
            type="button"
            onClick={onResetDefaults}
            className="text-xs font-medium text-slate-600 hover:text-slate-950 underline underline-offset-4 cursor-pointer min-h-[36px] px-2"
          >
            Reset to Baseline Plan
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5 sm:px-6">Category</th>
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4 hidden md:table-cell">Calculation</th>
                <th className="py-3 px-5 sm:px-6 text-right">
                  {viewMode === 'couple' ? 'Couple (INR)' : 'Per Pax (INR)'}
                </th>
                {showMyr && (
                  <th className="py-3 px-5 sm:px-6 text-right hidden sm:table-cell">
                    Approx. MYR
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-sm">
              {budget.items.map((row) => {
                const inrVal =
                  viewMode === 'couple' ? row.coupleTotalInr : row.perPersonInr;
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-3.5 px-5 sm:px-6 text-xs font-medium text-slate-500 whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-950">
                      <div>{row.label}</div>
                      <div className="text-xs font-normal text-slate-500 md:hidden mt-0.5">
                        {row.detail}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 hidden md:table-cell">
                      {row.detail}
                    </td>
                    <td className="py-3.5 px-5 sm:px-6 text-right font-mono font-medium text-slate-950 tabular-nums whitespace-nowrap">
                      {formatINR(inrVal)}
                    </td>
                    {showMyr && (
                      <td className="py-3.5 px-5 sm:px-6 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap hidden sm:table-cell">
                        {formatMYR(inrVal)}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50/80">
                <td
                  colSpan={2}
                  className="py-4 px-5 sm:px-6 text-sm font-semibold text-slate-950"
                >
                  Total Estimated Trip Cost
                </td>
                <td className="py-4 px-4 text-xs text-slate-500 hidden md:table-cell">
                  {viewMode === 'couple'
                    ? 'Includes flights, 8N stays, selected tickets, LGK transfer & dining'
                    : 'Half share of total estimated couple cost'}
                </td>
                <td className="py-4 px-5 sm:px-6 text-right font-mono text-base font-semibold text-emerald-800 tabular-nums whitespace-nowrap">
                  {formatINR(displayedTotal)}
                </td>
                {showMyr && (
                  <td className="py-4 px-5 sm:px-6 text-right font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap hidden sm:table-cell">
                    {formatMYR(displayedTotal)}
                  </td>
                )}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
