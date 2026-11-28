import { Check } from 'lucide-react';
import { STAYS, TRANSIT_ITEMS } from '../data/tripData';
import type { DestinationId, TripState } from '../types/trip';
import { formatINR } from '../utils/budget';
import { ResilientImage } from './ResilientImage';

interface StaysTransitViewProps {
  state: TripState;
  onSelectStay: (destination: DestinationId, stayId: string) => void;
  onUpdateFlightPrice: (pricePerPax: number) => void;
  onToggleLgkTransfer: () => void;
}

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
}: StaysTransitViewProps) {
  const totalSelectedStays = (['kl', 'genting', 'langkawi'] as const).reduce(
    (sum, dest) => {
      const stay = STAYS.find((s) => s.id === state.selectedStays[dest]);
      return sum + (stay?.priceTotalInr ?? 0);
    },
    0
  );

  return (
    <section
      aria-label="Stays, flights, and ground transit"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12"
    >
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-emerald-800">
            8 Nights Accommodation &amp; Transfers
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-950 tracking-tight">
            Stays, Flights &amp; Island Transit
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Select your preferred hotel for each chapter below. Every switch immediately
            recalculates your live couple budget across all 8 nights.
          </p>
        </div>

        <div className="md:text-right shrink-0">
          <p className="text-xs text-slate-500">Selected 8-Night Stay Total</p>
          <p
            data-testid="stays-total-inr"
            className="font-mono text-2xl font-semibold text-slate-950 tabular-nums"
          >
            {formatINR(totalSelectedStays)}
          </p>
          <p className="text-xs text-slate-500">
            Baseline starts from Rs. 40,675 with taxes
          </p>
        </div>
      </div>

      {/* Stay Legs */}
      <div className="space-y-10">
        {STAY_LEGS.map((leg) => {
          const options = STAYS.filter((s) => s.destination === leg.id);
          return (
            <div key={leg.id}>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-4">
                <h3 className="text-base sm:text-lg font-semibold text-slate-950">
                  {leg.heading}
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {leg.dates}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mb-5">{leg.note}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {options.map((stay) => {
                  const isSelected = state.selectedStays[leg.id] === stay.id;
                  return (
                    <div
                      key={stay.id}
                      className={`bg-white rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                        isSelected
                          ? 'border-emerald-700 ring-1 ring-emerald-700/20'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        {stay.image && (
                          <div className="h-44 w-full overflow-hidden border-b border-slate-100">
                            <ResilientImage
                              src={stay.image}
                              alt={`${stay.name} in ${stay.area}`}
                              fallbackTitle={stay.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="p-5 sm:p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <span>
                              {stay.starRating} <span aria-hidden="true">·</span>{' '}
                              {stay.area}
                            </span>
                            <span className="font-mono font-medium text-emerald-800 tabular-nums">
                              {stay.guestScore}/10 {stay.scoreLabel} · {stay.reviewsLabel}
                            </span>
                          </div>

                          <h4 className="mt-2 font-display text-lg sm:text-xl font-semibold text-slate-950 leading-snug">
                            {stay.name}
                          </h4>

                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {stay.highlight}
                          </p>

                          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {stay.coupleNote}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-mono text-lg sm:text-xl font-semibold text-slate-950 tabular-nums">
                            {formatINR(stay.priceTotalInr)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {stay.nights} nights with taxes{' '}
                            {stay.isUserProvided ? '· Shortlisted' : '· AlshuKL Pick'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectStay(leg.id, stay.id)}
                          aria-pressed={isSelected}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                            isSelected
                              ? 'bg-emerald-800 text-white'
                              : 'bg-white text-slate-800 border border-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4" aria-hidden="true" />}
                          <span>{isSelected ? 'Selected Stay' : 'Select Stay'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Flights & Ground Transit Section */}
      <div className="pt-8 border-t border-slate-200">
        <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-950">
          Flights &amp; Pre-Arranged Transit
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Adjust your per-person airfare if you lock in a different fare, and toggle your
          private Langkawi airport pickup.
        </p>

        <div className="mt-6 divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {TRANSIT_ITEMS.map((item) => {
            const isFlight = item.id === 'flight-main';
            const isLgkTransfer = item.id === 'transit-lgk-airport';

            return (
              <div
                key={item.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="max-w-2xl">
                  <p className="font-mono text-xs text-emerald-800 font-medium">
                    {item.leg} <span aria-hidden="true">·</span> {item.duration}
                    {item.rating ? ` · ${item.rating.toFixed(1)} (${item.reviews})` : ''}
                  </p>
                  <h4 className="mt-1 text-base font-semibold text-slate-950">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">{item.details}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  {isFlight && (
                    <div className="flex items-center gap-3">
                      <div>
                        <label
                          htmlFor="flight-pax-input"
                          className="block text-xs text-slate-500 mb-1"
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
                          className="w-36 px-3 py-2 font-mono text-sm tabular-nums bg-slate-50 border border-slate-300 rounded-md text-slate-950 focus-visible:outline-2 focus-visible:outline-emerald-700"
                        />
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">2 Pax Total</p>
                        <p className="font-mono text-base font-semibold text-slate-950 tabular-nums">
                          {formatINR(state.flightPerPaxInr * 2)}
                        </p>
                      </div>
                    </div>
                  )}

                  {isLgkTransfer && (
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-mono text-base font-semibold text-slate-950 tabular-nums">
                          {formatINR(item.priceInr)}
                        </p>
                        <p className="text-xs text-slate-500">Per private vehicle</p>
                      </div>
                      <button
                        type="button"
                        onClick={onToggleLgkTransfer}
                        aria-pressed={state.includeLgkTransfer}
                        className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                          state.includeLgkTransfer
                            ? 'bg-emerald-800 text-white'
                            : 'bg-white text-slate-700 border border-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {state.includeLgkTransfer ? 'Included' : 'Add Transfer'}
                      </button>
                    </div>
                  )}

                  {!isFlight && !isLgkTransfer && (
                    <div className="text-right">
                      <p className="font-mono text-sm font-medium text-slate-700">
                        Covered in Local Buffer
                      </p>
                      <p className="text-xs text-slate-500">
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
    </section>
  );
}
