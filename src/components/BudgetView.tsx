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
      colorClass: 'bg-[#181818]',
    },
    {
      label: 'Stays (8N)',
      amount: budget.staysCoupleInr,
      colorClass: 'bg-[#FF385C]',
    },
    {
      label: 'Experiences & Transfers',
      amount:
        budget.experiencesCoupleInr +
        budget.transfersCoupleInr +
        budget.customCoupleInr,
      colorClass: 'bg-[#00A699]',
    },
    {
      label: 'Dining & Local Grab',
      amount: budget.foodAndLocalCoupleInr,
      colorClass: 'bg-[#A3A3A3]',
    },
  ];

  const safeGrand = Math.max(1, budget.grandTotalCoupleInr);

  return (
    <section
      aria-label="Live trip budget ledger"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8"
    >
      {/* Top Controls & Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-black/[0.07]">
        <div>
          <h2 className="text-2xl sm:text-[28px] font-bold text-[#181818] tracking-[-0.028em]">
            Trip Budget
          </h2>
          <p className="mt-1 text-sm text-[#6A6A6A]">
            Updates live as you change stays, flights, parks, or custom stops.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div
            role="group"
            aria-label="Budget display mode"
            className="grid grid-cols-2 sm:flex items-center gap-0.5 p-1 bg-black/[0.045] rounded-xl w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={() => setViewMode('couple')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                viewMode === 'couple'
                  ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[#6A6A6A] hover:text-[#181818]'
              }`}
            >
              Couple Total
            </button>
            <button
              type="button"
              onClick={() => setViewMode('per_person')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                viewMode === 'per_person'
                  ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[#6A6A6A] hover:text-[#181818]'
              }`}
            >
              Per Person
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMyr((v) => !v)}
            aria-pressed={showMyr}
            className="w-full sm:w-auto px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#181818] hover:bg-black/[0.03] bg-white border border-black/[0.12] hover:border-black/25 active:scale-[0.97] rounded-xl transition-[background-color,border-color,transform] duration-150 whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer"
          >
            {showMyr ? 'Hide MYR Ref' : 'Show MYR Ref'}
          </button>
        </div>
      </div>

      {/* Headline Total + Proportional Spend Bar */}
      <div className="bg-white border border-black/[0.08] rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-[#6A6A6A]">
              {viewMode === 'couple'
                ? 'Estimated All-In Total · 2 Travelers · 8 Nights'
                : 'Estimated All-In Share · 1 Traveler · 8 Nights'}
            </p>
            <p
              data-testid="budget-grand-total"
              className="mt-1 text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#181818] tabular-nums"
            >
              {formatINR(displayedTotal)}
            </p>
            {showMyr && (
              <p className="mt-1 text-sm text-[#FF385C] font-semibold tabular-nums">
                Approx. {formatMYR(displayedTotal)}{' '}
                <span className="font-normal text-[#6A6A6A]">
                  at 1 MYR ≈ Rs. 19.50
                </span>
              </p>
            )}
          </div>

          {/* Refined Daily Food & Local Transport Slider */}
          <div className="w-full md:w-80 pt-4 md:pt-0 border-t md:border-t-0 border-black/[0.07]">
            <div className="flex items-center justify-between text-xs mb-2">
              <label
                htmlFor="daily-buffer-slider"
                className="font-semibold text-[#181818]"
              >
                Daily Dining &amp; Grab (Couple)
              </label>
              <span className="font-semibold text-[#181818] tabular-nums">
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
              className="range-crisp w-full h-9 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-medium text-[#6A6A6A] tabular-nums">
              <span>Rs. 2,000</span>
              <span>Rs. 4,500</span>
              <span>Rs. 10,000</span>
            </div>
          </div>
        </div>

        {/* Proportional Horizontal Spend Bar */}
        <div className="mt-6">
          <div
            aria-label="Proportional budget allocation"
            className="h-2.5 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/[0.05]"
          >
            {segments.map((seg) => {
              const pct = (seg.amount / safeGrand) * 100;
              if (pct <= 0) return null;
              return (
                <div
                  key={seg.label}
                  style={{ width: `${pct}%` }}
                  className={`${seg.colorClass} h-full first:rounded-l-full last:rounded-r-full transition-all duration-300`}
                  title={`${seg.label}: ${formatINR(seg.amount)} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {segments.map((seg) => {
              const value =
                viewMode === 'couple' ? seg.amount : Math.round(seg.amount / 2);
              const pct = Math.round((seg.amount / safeGrand) * 100);
              return (
                <div key={seg.label}>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#6A6A6A]">
                    <span
                      aria-hidden="true"
                      className={`w-2 h-2 rounded-full shrink-0 ${seg.colorClass}`}
                    />
                    <span className="truncate">{seg.label}</span>
                    <span className="tabular-nums text-[#181818]/60">{pct}%</span>
                  </p>
                  <p className="mt-0.5 text-sm sm:text-base font-semibold tracking-[-0.015em] text-[#181818] tabular-nums">
                    {formatINR(value)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Itemized Tabular Financial Ledger */}
      <div className="bg-white border border-black/[0.08] rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-black/[0.07] flex items-center justify-between gap-4">
          <h3 className="text-sm font-semibold text-[#181818]">
            Itemized Trip Ledger
          </h3>
          <button
            type="button"
            onClick={onResetDefaults}
            className="text-xs font-semibold text-[#6A6A6A] hover:text-[#181818] underline underline-offset-4 cursor-pointer min-h-[38px] px-2 transition-colors"
          >
            Reset to Baseline Plan
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-black/[0.07] bg-[#FAFAFA] text-xs font-semibold text-[#6A6A6A]">
                <th className="py-3 px-3.5 sm:px-6">Category</th>
                <th className="py-3 px-3 sm:px-4">Item</th>
                <th className="py-3 px-4 hidden md:table-cell">Calculation</th>
                <th className="py-3 px-3.5 sm:px-6 text-right">
                  {viewMode === 'couple' ? 'Couple (INR)' : 'Per Pax (INR)'}
                </th>
                {showMyr && (
                  <th className="py-3 px-4 sm:px-6 text-right hidden sm:table-cell">
                    Approx. MYR
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] text-sm">
              {budget.items.map((row) => {
                const inrVal =
                  viewMode === 'couple' ? row.coupleTotalInr : row.perPersonInr;
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-black/[0.015] transition-colors"
                  >
                    <td className="py-3.5 px-3.5 sm:px-6 text-xs font-medium text-[#6A6A6A] whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-3.5 px-3 sm:px-4 font-semibold text-[#181818]">
                      <div>{row.label}</div>
                      <div className="text-xs font-normal text-[#6A6A6A] md:hidden mt-0.5">
                        {row.detail}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#6A6A6A] hidden md:table-cell">
                      {row.detail}
                    </td>
                    <td className="py-3.5 px-3.5 sm:px-6 text-right font-semibold text-[#181818] tabular-nums whitespace-nowrap">
                      {formatINR(inrVal)}
                    </td>
                    {showMyr && (
                      <td className="py-3.5 px-4 sm:px-6 text-right text-xs text-[#6A6A6A] tabular-nums whitespace-nowrap hidden sm:table-cell">
                        {formatMYR(inrVal)}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-black/[0.1] bg-[#FAFAFA]">
                <td
                  colSpan={2}
                  className="py-4 px-3.5 sm:px-6 text-sm font-semibold text-[#181818]"
                >
                  Total Estimated Trip Cost
                </td>
                <td className="py-4 px-4 text-xs text-[#6A6A6A] hidden md:table-cell">
                  {viewMode === 'couple'
                    ? 'Includes flights, 8N stays, selected tickets, LGK transfer & dining'
                    : 'Half share of total estimated couple cost'}
                </td>
                <td className="py-4 px-3.5 sm:px-6 text-right text-base font-bold text-[#FF385C] tabular-nums whitespace-nowrap">
                  {formatINR(displayedTotal)}
                </td>
                {showMyr && (
                  <td className="py-4 px-4 sm:px-6 text-right text-xs font-semibold text-[#181818] tabular-nums whitespace-nowrap hidden sm:table-cell">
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
