import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type { MalaysiaWeatherState } from '../hooks/useMalaysiaWeather';
import type { ChecklistItem, DestinationId } from '../types/trip';
import {
  DECEMBER_CLIMATE_PROFILES,
  formatTemp,
  formatTempRange,
  type TempUnit,
} from '../utils/weather';

interface WeatherPackingSummaryProps {
  weather: MalaysiaWeatherState;
  checklist: ChecklistItem[];
  onAddChecklistItem: (
    category: ChecklistItem['category'],
    label: string,
    detail: string
  ) => void;
}

const DEST_ORDER: DestinationId[] = ['kl', 'genting', 'langkawi'];

export function WeatherPackingSummary({
  weather,
  checklist,
  onAddChecklistItem,
}: WeatherPackingSummaryProps) {
  const [unit, setUnit] = useState<TempUnit>('C');
  const [expandedDest, setExpandedDest] = useState<DestinationId | null>(null);
  const [showPacking, setShowPacking] = useState(false);

  const existingLabels = new Set(
    checklist.map((item) => item.label.trim().toLowerCase())
  );

  const formattedUpdated = weather.fetchedAt
    ? new Date(weather.fetchedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <section
      aria-label="December weather and packing summary"
      data-testid="weather-packing-summary"
      className="bg-[#FAFAFA] border-b border-black/[0.07]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/[0.07]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h2 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-[#181818]">
                December Climate
              </h2>
              <span className="text-xs text-[#6A6A6A] tabular-nums">
                {weather.status === 'live' && formattedUpdated
                  ? `Live · Updated ${formattedUpdated}`
                  : weather.status === 'loading'
                  ? 'Updating conditions...'
                  : 'Seasonal December guide'}
              </span>
            </div>
            {weather.status === 'fallback' && weather.errorMessage && (
              <p className="mt-1 text-xs text-[#6A6A6A]">{weather.errorMessage}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPacking((v) => !v)}
              aria-expanded={showPacking}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                showPacking
                  ? 'bg-[#181818] text-white border-[#181818]'
                  : 'bg-white text-[#181818] border-black/[0.12] hover:border-black/30'
              }`}
            >
              <span>Packing List</span>
              {showPacking ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <div
              role="group"
              aria-label="Temperature unit"
              className="flex items-center p-0.5 bg-black/[0.05] rounded-lg"
            >
              <button
                type="button"
                onClick={() => setUnit('C')}
                aria-pressed={unit === 'C'}
                className={`px-2.5 py-1 text-xs font-semibold tabular-nums rounded-md transition-[background-color,color,box-shadow] duration-150 min-h-[32px] cursor-pointer ${
                  unit === 'C'
                    ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-[#6A6A6A] hover:text-[#181818]'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => setUnit('F')}
                aria-pressed={unit === 'F'}
                className={`px-2.5 py-1 text-xs font-semibold tabular-nums rounded-md transition-[background-color,color,box-shadow] duration-150 min-h-[32px] cursor-pointer ${
                  unit === 'F'
                    ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-[#6A6A6A] hover:text-[#181818]'
                }`}
              >
                °F
              </button>
            </div>

            <button
              type="button"
              onClick={weather.refresh}
              disabled={weather.status === 'loading'}
              aria-label="Refresh live weather"
              className="inline-flex items-center justify-center w-9 h-9 text-[#181818] bg-white border border-black/[0.12] hover:border-black/30 active:scale-95 rounded-lg transition-[border-color,transform] duration-150 disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C]"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  weather.status === 'loading' ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Hairline 3-Column Editorial Climate Strip (No Heavy Nested Boxes) */}
        <div className="pt-4 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-black/[0.07]">
          {DEST_ORDER.map((destId, idx) => {
            const profile = DECEMBER_CLIMATE_PROFILES[destId];
            const live = weather.data[destId];
            const isExpanded = expandedDest === destId;

            return (
              <div
                key={destId}
                data-testid={`weather-card-${destId}`}
                className={`py-3.5 lg:py-0 ${
                  idx === 0
                    ? 'pt-0 lg:pr-6'
                    : idx === 1
                    ? 'lg:px-6'
                    : 'pb-0 lg:pl-6'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold text-[#FF385C] tabular-nums whitespace-nowrap">
                      {profile.stayWindow}
                    </p>
                    <h3 className="mt-0.5 text-[15px] font-semibold tracking-[-0.015em] text-[#181818]">
                      {profile.name}
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      data-testid={`dec-range-${destId}`}
                      className="text-base font-bold tracking-[-0.02em] text-[#181818] tabular-nums whitespace-nowrap"
                    >
                      {formatTempRange(profile.decLowC, profile.decHighC, unit)}
                    </p>
                    {weather.status === 'loading' ? (
                      <div className="mt-1 h-3 w-14 ml-auto bg-black/[0.08] rounded animate-pulse" />
                    ) : live && live.currentTempC !== null ? (
                      <p
                        data-testid={`live-temp-${destId}`}
                        className="text-[11px] font-medium text-[#FF385C] tabular-nums whitespace-nowrap"
                      >
                        Now {formatTemp(live.currentTempC, unit)}
                      </p>
                    ) : (
                      <p className="text-[11px] text-[#6A6A6A] tabular-nums whitespace-nowrap">
                        {profile.decRainDays}
                      </p>
                    )}
                  </div>
                </div>

                <p className="mt-1.5 text-xs text-[#555555] leading-relaxed">
                  {profile.decSummary}
                </p>

                {live && live.dailyOutlook.length > 0 && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedDest(isExpanded ? null : destId)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#181818] hover:text-[#FF385C] transition-colors py-0.5 cursor-pointer"
                    >
                      <span>
                        {isExpanded ? 'Hide 5-day forecast' : '5-day forecast'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>

                    {isExpanded && (
                      <ul className="mt-2 divide-y divide-black/[0.06] border-t border-black/[0.06] text-xs">
                        {live.dailyOutlook.map((day) => (
                          <li
                            key={day.dateLabel}
                            className="py-1.5 flex items-center justify-between gap-2 tabular-nums"
                          >
                            <span className="text-[#6A6A6A] shrink-0">
                              {day.dateLabel}
                            </span>
                            <span className="text-[#484848] truncate">
                              {day.conditionText}
                            </span>
                            <span className="font-semibold text-[#181818] shrink-0">
                              {formatTemp(day.lowC, unit)} / {formatTemp(day.highC, unit)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {showPacking && (
                  <div className="mt-3 pt-3 border-t border-black/[0.06] space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#6A6A6A]">
                      Pack: {profile.packingHeadline}
                    </p>
                    {profile.packingItems.map((gear) => {
                      const alreadyAdded = existingLabels.has(
                        gear.label.trim().toLowerCase()
                      );
                      return (
                        <button
                          key={gear.label}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() =>
                            onAddChecklistItem(gear.category, gear.label, gear.detail)
                          }
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs rounded-lg border transition-[background-color,border-color,transform] duration-150 min-h-[36px] ${
                            alreadyAdded
                              ? 'bg-[#EBF7EE] border-[#008A05]/20 text-[#008A05] cursor-default'
                              : 'bg-white border-black/[0.1] hover:border-black/30 active:scale-[0.98] text-[#181818] cursor-pointer'
                          }`}
                        >
                          <span className="truncate font-medium">{gear.label}</span>
                          <span className="inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0">
                            {alreadyAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 text-[#FF385C]" aria-hidden="true" />
                                <span>Add</span>
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
