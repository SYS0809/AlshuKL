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
      className={compact ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-2' : ''}
    >
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              Three-Climate Weather &amp; Packing Guide
              {weather.status === 'live' && formattedUpdated
                ? ` · Live Google Weather · Updated ${formattedUpdated}`
                : weather.status === 'loading'
                ? ' · Syncing live conditions'
                : ' · Expected December Climate Benchmarks'}
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-slate-950 tracking-tight">
              Expected December Temperatures Across Your Route
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-2xl">
              Compare live readings alongside typical mid-December highs and lows across Kuala
              Lumpur, cool 1,740 m Genting Highlands, and coastal Langkawi so you pack right
              for every leg.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Temperature unit"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setUnit('C')}
                aria-pressed={unit === 'C'}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors min-h-[36px] cursor-pointer ${
                  unit === 'C'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => setUnit('F')}
                aria-pressed={unit === 'F'}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors min-h-[36px] cursor-pointer ${
                  unit === 'F'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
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
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-950 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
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
          <p className="mt-4 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
            {weather.errorMessage}
          </p>
        )}

        {/* 3-Destination Weather & Packing Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {DEST_ORDER.map((destId) => {
            const profile = DECEMBER_CLIMATE_PROFILES[destId];
            const live = weather.data[destId];
            const isExpanded = expandedDest === destId;

            return (
              <div
                key={destId}
                data-testid={`weather-card-${destId}`}
                className="border border-slate-200 rounded-xl p-5 flex flex-col justify-between bg-[#F8F9FA]/50"
              >
                <div>
                  {/* Quiet Metadata Header (Zero Pills) */}
                  <div className="flex items-baseline justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums text-emerald-800 font-medium">
                      {profile.stayWindow}
                    </span>
                    <span className="truncate">{profile.elevationNote}</span>
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-950">
                    {profile.name}
                  </h3>

                  {/* Live Now vs Expected December Split */}
                  <div className="mt-4 grid grid-cols-2 gap-4 py-3.5 border-y border-slate-200/80">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">
                        Expected Dec 12–20
                      </p>
                      <p
                        data-testid={`dec-range-${destId}`}
                        className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-slate-950 tabular-nums whitespace-nowrap"
                      >
                        {formatTempRange(profile.decLowC, profile.decHighC, unit)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {profile.decRainDays}
                      </p>
                    </div>

                    <div className="border-l border-slate-200/80 pl-4">
                      <p className="text-[11px] font-medium text-slate-500">
                        Live Right Now
                      </p>
                      {weather.status === 'loading' ? (
                        <div className="mt-1.5 space-y-1.5" aria-busy="true">
                          <div className="h-5 w-16 bg-slate-200 rounded animate-pulse" />
                          <div className="h-3 w-24 bg-slate-200/70 rounded animate-pulse" />
                        </div>
                      ) : live && live.currentTempC !== null ? (
                        <>
                          <p
                            data-testid={`live-temp-${destId}`}
                            className="mt-0.5 font-mono text-base sm:text-lg font-semibold text-emerald-800 tabular-nums whitespace-nowrap"
                          >
                            {formatTemp(live.currentTempC, unit)}
                            {live.feelsLikeC !== null && (
                              <span className="text-[11px] font-normal text-slate-500 ml-1">
                                feels {formatTemp(live.feelsLikeC, unit)}
                              </span>
                            )}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-600 truncate">
                            {live.conditionText ?? 'Observed now'}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="mt-0.5 font-mono text-base font-semibold text-slate-700 tabular-nums">
                            {formatTemp((profile.decLowC + profile.decHighC) / 2, unit)} avg
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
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
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-mono tabular-nums">
                        {live.humidityPct !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Sun className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            RH {live.humidityPct}%
                          </span>
                        )}
                        {live.rainProbPct !== null && (
                          <span className="inline-flex items-center gap-1">
                            <CloudRain
                              className="w-3.5 h-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                            Rain {live.rainProbPct}%
                          </span>
                        )}
                        {live.windKmh !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Wind className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                            {Math.round(live.windKmh)} km/h
                          </span>
                        )}
                      </div>
                    )}

                  {/* December Context & Packing Guidance */}
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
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
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-950 py-1 cursor-pointer"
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
                        <ul className="mt-2 divide-y divide-slate-200/70 border-t border-b border-slate-200/70 text-xs">
                          {live.dailyOutlook.map((day) => (
                            <li
                              key={day.dateLabel}
                              className="py-1.5 flex items-center justify-between gap-2"
                            >
                              <span className="font-mono text-slate-600 tabular-nums shrink-0">
                                {day.dateLabel}
                              </span>
                              <span className="text-slate-600 truncate">
                                {day.conditionText}
                              </span>
                              <span className="font-mono text-slate-900 tabular-nums shrink-0">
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
                <div className="mt-4 pt-3.5 border-t border-slate-200/80">
                  <p className="text-xs font-semibold text-slate-900 mb-2">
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
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs rounded-md border transition-colors min-h-[38px] ${
                            alreadyAdded
                              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800 cursor-default'
                              : 'bg-white border-slate-200 hover:border-emerald-700 text-slate-700 hover:text-slate-950 cursor-pointer'
                          }`}
                        >
                          <span className="truncate">{gear.label}</span>
                          <span className="inline-flex items-center gap-1 font-medium whitespace-nowrap shrink-0">
                            {alreadyAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>In List</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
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
