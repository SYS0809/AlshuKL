import { ArrowLeftRight } from 'lucide-react';
import { useState } from 'react';
import type { BudgetSummary, TripState } from '../types/trip';
import {
  HOME_CURRENCY_OPTIONS,
  convertBetweenMyrAndHome,
  formatBudgetAmount,
  formatCurrencyValue,
  getHomeCurrencyOption,
  type HomeCurrencyCode,
} from '../utils/budget';

interface BudgetViewProps {
  state: TripState;
  budget: BudgetSummary;
  onUpdateDailyBuffer: (amountInr: number) => void;
  onResetDefaults: () => void;
}

const QUICK_AMOUNTS = [20, 50, 100, 500];

export function BudgetView({
  state,
  budget,
  onUpdateDailyBuffer,
  onResetDefaults,
}: BudgetViewProps) {
  const [viewMode, setViewMode] = useState<'couple' | 'per_person'>('couple');
  const [homeCurrency, setHomeCurrency] = useState<HomeCurrencyCode>('INR');
  const [displayCurrency, setDisplayCurrency] = useState<'home' | 'MYR'>('home');
  const [converterDirection, setConverterDirection] = useState<
    'myr_to_home' | 'home_to_myr'
  >('myr_to_home');
  const [converterInput, setConverterInput] = useState<string>('100');

  const activeCurrency: 'MYR' | HomeCurrencyCode =
    displayCurrency === 'MYR' ? 'MYR' : homeCurrency;
  const secondaryCurrency: 'MYR' | HomeCurrencyCode =
    displayCurrency === 'MYR' ? homeCurrency : 'MYR';

  const homeOption = getHomeCurrencyOption(homeCurrency);

  const displayedTotalInr =
    viewMode === 'couple'
      ? budget.grandTotalCoupleInr
      : budget.grandTotalPerPersonInr;

  const parsedAmount = Number(converterInput);
  const convertedResult = convertBetweenMyrAndHome(
    Number.isFinite(parsedAmount) ? parsedAmount : 0,
    converterDirection,
    homeCurrency
  );
  const converterFromCurrency: 'MYR' | HomeCurrencyCode =
    converterDirection === 'myr_to_home' ? 'MYR' : homeCurrency;
  const converterToCurrency: 'MYR' | HomeCurrencyCode =
    converterDirection === 'myr_to_home' ? homeCurrency : 'MYR';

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

          <div
            role="group"
            aria-label="Primary display currency"
            className="grid grid-cols-2 sm:flex items-center gap-0.5 p-1 bg-black/[0.045] rounded-xl w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={() => setDisplayCurrency('home')}
              aria-pressed={displayCurrency === 'home'}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                displayCurrency === 'home'
                  ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[#6A6A6A] hover:text-[#181818]'
              }`}
            >
              {homeCurrency}
            </button>
            <button
              type="button"
              onClick={() => setDisplayCurrency('MYR')}
              aria-pressed={displayCurrency === 'MYR'}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                displayCurrency === 'MYR'
                  ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                  : 'text-[#6A6A6A] hover:text-[#181818]'
              }`}
            >
              MYR
            </button>
          </div>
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
              {formatBudgetAmount(displayedTotalInr, activeCurrency)}
            </p>
            <p className="mt-1 text-sm text-[#FF385C] font-semibold tabular-nums">
              Approx. {formatBudgetAmount(displayedTotalInr, secondaryCurrency)}{' '}
              <span className="font-normal text-[#6A6A6A]">
                at 1 MYR = {formatCurrencyValue(homeOption.perMyr, homeCurrency, homeOption.perMyr >= 10 ? 2 : 2)}
              </span>
            </p>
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
                {formatBudgetAmount(state.dailyFoodAndGrabCoupleInr, activeCurrency)} / day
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
              <span>{formatBudgetAmount(2000, activeCurrency)}</span>
              <span>{formatBudgetAmount(4500, activeCurrency)}</span>
              <span>{formatBudgetAmount(10000, activeCurrency)}</span>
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
                  title={`${seg.label}: ${formatBudgetAmount(seg.amount, activeCurrency)} (${Math.round(pct)}%)`}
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
                    {formatBudgetAmount(value, activeCurrency)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick MYR ↔ Home Currency Conversion Widget */}
      <div
        aria-label="Currency conversion widget"
        className="bg-white border border-black/[0.08] rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/[0.07]">
          <div>
            <h3 className="text-sm font-semibold text-[#181818]">
              Currency Converter
            </h3>
            <p className="text-xs text-[#6A6A6A] mt-0.5">
              Fixed reference rate: 1 MYR ={' '}
              {formatCurrencyValue(homeOption.perMyr, homeCurrency, 2)} ({homeOption.label})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="home-currency-select" className="text-xs font-medium text-[#6A6A6A]">
              Home Currency
            </label>
            <select
              id="home-currency-select"
              value={homeCurrency}
              onChange={(e) => setHomeCurrency(e.target.value as HomeCurrencyCode)}
              className="px-3 py-1.5 text-xs font-semibold text-[#181818] bg-[#F7F7F7] border border-black/[0.1] rounded-lg focus-visible:outline-2 focus-visible:outline-[#FF385C] cursor-pointer"
            >
              {HOME_CURRENCY_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.code} ({opt.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-3 sm:gap-4">
          <div>
            <label
              htmlFor="currency-amount-input"
              className="block text-xs font-semibold text-[#484848] mb-1.5"
            >
              Amount ({converterFromCurrency})
            </label>
            <input
              id="currency-amount-input"
              type="number"
              min={0}
              step="any"
              value={converterInput}
              onChange={(e) => setConverterInput(e.target.value)}
              placeholder="Enter amount"
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#181818] tabular-nums bg-white border border-black/[0.14] rounded-xl focus-visible:outline-2 focus-visible:outline-[#FF385C]"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setConverterDirection((prev) =>
                prev === 'myr_to_home' ? 'home_to_myr' : 'myr_to_home'
              )
            }
            aria-label="Swap conversion direction"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-[#181818] bg-[#F7F7F7] hover:bg-[#EFEFEF] border border-black/[0.1] rounded-xl min-h-[42px] cursor-pointer transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>Swap</span>
          </button>

          <div>
            <p className="text-xs font-semibold text-[#484848] mb-1.5">
              Converted ({converterToCurrency})
            </p>
            <div
              data-testid="currency-converted-output"
              className="w-full px-3.5 py-2.5 text-sm font-bold text-[#FF385C] tabular-nums bg-[#FAFAFA] border border-black/[0.08] rounded-xl min-h-[42px] flex items-center"
            >
              {formatCurrencyValue(
                convertedResult,
                converterToCurrency,
                converterToCurrency === 'INR' ? 0 : 2
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#6A6A6A]">Quick fill:</span>
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setConverterInput(String(amt))}
              className="px-2.5 py-1 text-xs font-semibold text-[#222222] bg-[#F7F7F7] hover:bg-[#EBEBEB] border border-black/[0.07] rounded-lg tabular-nums cursor-pointer transition-colors"
            >
              {converterFromCurrency === 'MYR'
                ? `RM ${amt}`
                : formatCurrencyValue(amt, homeCurrency, 0)}
            </button>
          ))}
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
                  {viewMode === 'couple'
                    ? `Couple (${activeCurrency})`
                    : `Per Pax (${activeCurrency})`}
                </th>
                <th className="py-3 px-4 sm:px-6 text-right hidden sm:table-cell">
                  Approx. {secondaryCurrency}
                </th>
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
                      {formatBudgetAmount(inrVal, activeCurrency)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right text-xs text-[#6A6A6A] tabular-nums whitespace-nowrap hidden sm:table-cell">
                      {formatBudgetAmount(inrVal, secondaryCurrency)}
                    </td>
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
                  {formatBudgetAmount(displayedTotalInr, activeCurrency)}
                </td>
                <td className="py-4 px-4 sm:px-6 text-right text-xs font-semibold text-[#181818] tabular-nums whitespace-nowrap hidden sm:table-cell">
                  {formatBudgetAmount(displayedTotalInr, secondaryCurrency)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
