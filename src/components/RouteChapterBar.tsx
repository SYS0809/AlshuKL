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
      className="bg-[#F7F7F7] border-b border-[#EBEBEB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
          {/* Custom inline SVG Malaysia Journey Route Schematic */}
          <div className="flex items-center justify-center sm:justify-start">
            <svg
              viewBox="0 0 380 48"
              className="w-full max-w-[380px] h-11 sm:h-12"
              role="img"
              aria-label="Malaysia route from Kuala Lumpur to Genting Highlands to Langkawi"
            >
              <line
                x1="28"
                y1="20"
                x2="188"
                y2="20"
                stroke="#B0B0B0"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <line
                x1="192"
                y1="20"
                x2="348"
                y2="20"
                stroke="#B0B0B0"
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
                    ? '#FF385C'
                    : '#DDDDDD'
                }
              />
              <text
                x="28"
                y="41"
                textAnchor="middle"
                fontSize="10"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fill="#222222"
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
                fill="#717171"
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
                    ? '#FF385C'
                    : '#DDDDDD'
                }
              />
              <text
                x="190"
                y="41"
                textAnchor="middle"
                fontSize="10"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fill="#222222"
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
                fill="#717171"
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
                    ? '#FF385C'
                    : '#DDDDDD'
                }
              />
              <text
                x="348"
                y="41"
                textAnchor="middle"
                fontSize="10"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fill="#222222"
              >
                Langkawi (3N)
              </text>
            </svg>
          </div>

          {/* Segmented Chapter Filter Buttons */}
          <div
            role="group"
            aria-label="Filter itinerary by destination"
            className="grid grid-cols-4 sm:flex items-center gap-1 p-1 bg-[#EBEBEB] rounded-xl w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={() => onFilterChange('all')}
              className={`px-2 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                activeDestinationFilter === 'all'
                  ? 'bg-white text-[#222222] shadow-xs'
                  : 'text-[#717171] hover:text-[#222222]'
              }`}
            >
              <span className="sm:hidden">All 9D</span>
              <span className="hidden sm:inline">All 9 Days</span>
            </button>
            {DESTINATION_CHAPTERS.map((chapter) => {
              const isSelected = activeDestinationFilter === chapter.id;
              const mobileShort =
                chapter.id === 'kl'
                  ? 'KL'
                  : chapter.id === 'genting'
                  ? 'Genting'
                  : 'Langkawi';
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onFilterChange(chapter.id)}
                  className={`px-2 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                    isSelected
                      ? 'bg-white text-[#222222] shadow-xs'
                      : 'text-[#717171] hover:text-[#222222]'
                  }`}
                >
                  <span className="sm:hidden">{mobileShort}</span>
                  <span className="hidden sm:inline">{chapter.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
