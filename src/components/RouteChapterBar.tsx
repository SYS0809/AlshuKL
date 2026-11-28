import { DESTINATION_CHAPTERS } from '../data/tripData';
import type { DestinationId } from '../types/trip';

interface RouteChapterBarProps {
  activeDestinationFilter: DestinationId | 'all';
  onFilterChange: (dest: DestinationId | 'all') => void;
}

export function RouteChapterBar({
  activeDestinationFilter,
  onFilterChange,
}: RouteChapterBarProps) {
  return (
    <section
      aria-label="Route chapters and destination filter"
      className="bg-[#F8F9FA] border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          {/* Custom inline SVG Malaysia Journey Route Schematic */}
          <div className="flex items-center gap-4 overflow-x-auto pb-1 lg:pb-0">
            <svg
              viewBox="0 0 380 48"
              className="w-[340px] sm:w-[380px] h-12 shrink-0"
              role="img"
              aria-label="Malaysia route from Kuala Lumpur to Genting Highlands to Langkawi"
            >
              <line
                x1="28"
                y1="20"
                x2="188"
                y2="20"
                stroke="#94A3B8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <line
                x1="192"
                y1="20"
                x2="348"
                y2="20"
                stroke="#94A3B8"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              {/* Node 1: KL */}
              <circle
                cx="28"
                cy="20"
                r="6"
                fill={
                  activeDestinationFilter === 'kl' || activeDestinationFilter === 'all'
                    ? '#047857'
                    : '#CBD5E1'
                }
              />
              <text
                x="28"
                y="41"
                textAnchor="middle"
                fontSize="10"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fill="#0F172A"
              >
                KL (3N)
              </text>
              {/* Segment 1 label */}
              <text
                x="108"
                y="13"
                textAnchor="middle"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                fill="#64748B"
              >
                1h drive
              </text>

              {/* Node 2: Genting */}
              <circle
                cx="190"
                cy="20"
                r="6"
                fill={
                  activeDestinationFilter === 'genting' || activeDestinationFilter === 'all'
                    ? '#047857'
                    : '#CBD5E1'
                }
              />
              <text
                x="190"
                y="41"
                textAnchor="middle"
                fontSize="10"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fill="#0F172A"
              >
                Genting (2N)
              </text>
              {/* Segment 2 label */}
              <text
                x="270"
                y="13"
                textAnchor="middle"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                fill="#64748B"
              >
                1h flight
              </text>

              {/* Node 3: Langkawi */}
              <circle
                cx="348"
                cy="20"
                r="6"
                fill={
                  activeDestinationFilter === 'langkawi' || activeDestinationFilter === 'all'
                    ? '#047857'
                    : '#CBD5E1'
                }
              />
              <text
                x="348"
                y="41"
                textAnchor="middle"
                fontSize="10"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fill="#0F172A"
              >
                Langkawi (3N)
              </text>
            </svg>
          </div>

          {/* Segmented Chapter Filter Buttons */}
          <div
            role="group"
            aria-label="Filter itinerary by destination"
            className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto max-w-full"
          >
            <button
              type="button"
              onClick={() => onFilterChange('all')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                activeDestinationFilter === 'all'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All 9 Days
            </button>
            {DESTINATION_CHAPTERS.map((chapter) => {
              const isSelected = activeDestinationFilter === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onFilterChange(chapter.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {chapter.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
