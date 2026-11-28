import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Plus,
  RefreshCw,
  Sun,
  Wind,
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
  compact?: boolean;
}

const DEST_ORDER: DestinationId[] = ['kl', 'genting', 'langkawi'];

export function WeatherPackingSummary({
  weather,
  checklist,
  onAddChecklistItem,
  compact = false,
}: WeatherPackingSummaryProps) {
  const [unit, setUnit] = useState<TempUnit>('C');
  const [expandedDest, setExpandedDest] = useState<DestinationId | null>(null);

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
      aria-label="Real-time weather and December packing summary"
      data-testid="weather-packing-summary"
      className={compact ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-2' : ''}
    >
      <div className="bg-white border border-[#EBEBEB] rounded-2xl p-4 sm:p-7">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#EBEBEB]">
          <div>
            <p className="text-xs font-semibold text-[#FF385C]">
              Three-Climate Weather &amp; Packing Guide
              {weather.status === 'live' && formattedUpdated
                ? ` · Live Google Weather · Updated ${formattedUpdated}`
                : weather.status === 'loading'
                ? ' · Syncing live conditions'
                : ' · Expected December Climate Benchmarks'}
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#222222] tracking-tight">
              Expected December Temperatures Across Your Route
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#717171] max-w-2xl">
              Compare live readings alongside typical mid-December highs and lows across Kuala
              Lumpur, cool 1,740 m Genting Highlands, and coastal Langkawi so you pack right
              for every leg.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Temperature unit"
              className="flex items-center gap-1 p-1 bg-[#F7F7F7] border border-[#EBEBEB] rounded-lg"
            >
              <button
                type="button"
                onClick={() => setUnit('C')}
                aria-pressed={unit === 'C'}
                className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors min-h-[36px] cursor-pointer ${
                  unit === 'C'
                    ? 'bg-white text-[#222222] shadow-xs'
                    : 'text-[#717171] hover:text-[#222222]'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => setUnit('F')}
                aria-pressed={unit === 'F'}
                className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors min-h-[36px] cursor-pointer ${
                  unit === 'F'
                    ? 'bg-white text-[#222222] shadow-xs'
                    : 'text-[#717171] hover:text-[#222222]'
                }`}
              >
                °F
              </button>
            </div>

            <button
              type="button"
              onClick={weather.refresh}
              disabled={weather.status === 'loading'}
              aria-label="Refresh live weather conditions"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#222222] hover:bg-[#F7F7F7] bg-white border border-[#DDDDDD] hover:border-[#222222] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C]"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  weather.status === 'loading' ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Non-intrusive fallback notice if live weather could not load */}
        {weather.status === 'fallback' && weather.errorMessage && (
          <p className="mt-4 text-xs text-[#484848] bg-[#F7F7F7] border border-[#EBEBEB] rounded-xl px-3.5 py-2.5">
            {weather.errorMessage}
          </p>
        )}

        {/* 3-Destination Weather & Packing Grid (Swipe-snap on mobile, 3 columns on desktop) */}
        <p className="mt-4 text-[11px] font-medium text-[#717171] lg:hidden">
          Swipe left/right for Kuala Lumpur, Genting &amp; Langkawi
        </p>
        <div className="mt-2.5 lg:mt-6 flex lg:grid lg:grid-cols-3 gap-4 lg:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-2 lg:pb-0 -mx-1 px-1 lg:mx-0 lg:px-0 no-scrollbar">
          {DEST_ORDER.map((destId) => {
            const profile = DECEMBER_CLIMATE_PROFILES[destId];
            const live = weather.data[destId];
            const isExpanded = expandedDest === destId;

            return (
              <div
                key={destId}
                data-testid={`weather-card-${destId}`}
                className="w-[84vw] max-w-[330px] sm:w-[340px] lg:w-auto lg:max-w-none shrink-0 snap-center border border-[#EBEBEB] rounded-2xl p-4 sm:p-5 flex flex-col justify-between bg-[#F7F7F7]/60"
              >
                <div>
                  {/* Quiet Metadata Header (Zero Pills) */}
                  <div className="flex items-baseline justify-between gap-2 text-xs text-[#717171]">
                    <span className="font-mono tabular-nums text-[#FF385C] font-semibold">
                      {profile.stayWindow}
                    </span>
                    <span className="truncate">{profile.elevationNote}</span>
                  </div>

                  <h3 className="mt-1.5 text-lg font-semibold text-[#222222]">
                    {profile.name}
                  </h3>

                  {/* Live Now vs Expected December Split */}
                  <div className="mt-4 grid grid-cols-2 gap-4 py-3.5 border-y border-[#EBEBEB]">
                    <div>
                      <p className="text-[11px] font-medium text-[#717171]">
                        Expected Dec 12–20
                      </p>
                      <p
                        data-testid={`dec-range-${destId}`}
                        className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-[#222222] tabular-nums whitespace-nowrap"
                      >
                        {formatTempRange(profile.decLowC, profile.decHighC, unit)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#717171]">
                        {profile.decRainDays}
                      </p>
                    </div>

                    <div className="border-l border-[#EBEBEB] pl-4">
                      <p className="text-[11px] font-medium text-[#717171]">
                        Live Right Now
                      </p>
                      {weather.status === 'loading' ? (
                        <div className="mt-1.5 space-y-1.5" aria-busy="true">
                          <div className="h-5 w-16 bg-[#EBEBEB] rounded animate-pulse" />
                          <div className="h-3 w-24 bg-[#EBEBEB]/70 rounded animate-pulse" />
                        </div>
                      ) : live && live.currentTempC !== null ? (
                        <>
                          <p
                            data-testid={`live-temp-${destId}`}
                            className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-[#FF385C] tabular-nums whitespace-nowrap"
                          >
                            {formatTemp(live.currentTempC, unit)}
                            {live.feelsLikeC !== null && (
                              <span className="text-[11px] font-normal text-[#717171] ml-1">
                                feels {formatTemp(live.feelsLikeC, unit)}
                              </span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#484848] truncate">
                            {live.conditionText ?? 'Observed now'}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="mt-0.5 font-mono text-base font-semibold text-[#484848] tabular-nums">
                            {formatTemp((profile.decLowC + profile.decHighC) / 2, unit)} avg
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#717171]">
                            Seasonal guide
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Live Environmental Details (Humidity, Rain Chance, Wind) */}
                  {live &&
                    (live.humidityPct !== null ||
                      live.rainProbPct !== null ||
                      live.windKmh !== null) && (
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#484848] font-mono tabular-nums">
                        {live.humidityPct !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Sun className="w-3.5 h-3.5 text-[#717171]" aria-hidden="true" />
                            RH {live.humidityPct}%
                          </span>
                        )}
                        {live.rainProbPct !== null && (
                          <span className="inline-flex items-center gap-1">
                            <CloudRain
                              className="w-3.5 h-3.5 text-[#717171]"
                              aria-hidden="true"
                            />
                            Rain {live.rainProbPct}%
                          </span>
                        )}
                        {live.windKmh !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Wind className="w-3.5 h-3.5 text-[#717171]" aria-hidden="true" />
                            {Math.round(live.windKmh)} km/h
                          </span>
                        )}
                      </div>
                    )}

                  {/* December Context & Packing Guidance */}
                  <p className="mt-3 text-xs sm:text-sm text-[#484848] leading-relaxed">
                    {profile.decSummary}
                  </p>

                  {/* Optional Expandable 5-Day Live Forecast Outlook */}
                  {live && live.dailyOutlook.length > 0 && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDest(isExpanded ? null : destId)
                        }
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#222222] underline underline-offset-4 hover:text-[#FF385C] py-1 cursor-pointer"
                      >
                        <span>
                          {isExpanded ? 'Hide 5-day forecast' : 'View 5-day live forecast'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>

                      {isExpanded && (
                        <ul className="mt-2 divide-y divide-[#EBEBEB] border-t border-b border-[#EBEBEB] text-xs">
                          {live.dailyOutlook.map((day) => (
                            <li
                              key={day.dateLabel}
                              className="py-1.5 flex items-center justify-between gap-2"
                            >
                              <span className="font-mono text-[#717171] tabular-nums shrink-0">
                                {day.dateLabel}
                              </span>
                              <span className="text-[#484848] truncate">
                                {day.conditionText}
                              </span>
                              <span className="font-mono text-[#222222] tabular-nums shrink-0">
                                {formatTemp(day.lowC, unit)} / {formatTemp(day.highC, unit)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                {/* Actionable Packing Gear Quick-Add */}
                <div className="mt-4 pt-3.5 border-t border-[#EBEBEB]">
                  <p className="text-xs font-semibold text-[#222222] mb-2">
                    Pack for {profile.name}: {profile.packingHeadline}
                  </p>
                  <div className="space-y-1.5">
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
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs rounded-lg border transition-colors min-h-[44px] ${
                            alreadyAdded
                              ? 'bg-[#EBF7EE] border-[#008A05]/25 text-[#008A05] cursor-default'
                              : 'bg-white border-[#DDDDDD] hover:border-[#222222] text-[#222222] cursor-pointer'
                          }`}
                        >
                          <span className="truncate">{gear.label}</span>
                          <span className="inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0">
                            {alreadyAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>In List</span>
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
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
