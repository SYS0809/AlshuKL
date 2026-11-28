import { useEffect, useState } from 'react';
import { BedDouble, Compass, LocateFixed, Navigation } from 'lucide-react';
import { DESTINATION_CHAPTERS, STAYS } from '../data/tripData';
import type { DestinationId, ItineraryDay } from '../types/trip';
import { formatINR } from '../utils/budget';
import { ResilientImage } from './ResilientImage';

export type MapZoomMode = 'all' | DestinationId;

interface WanderlogRouteMapProps {
  activeDay: ItineraryDay;
  hoveredSlotId: string | null;
  selectedStays: Record<DestinationId, string>;
  destinationFilter: DestinationId | 'all';
  onSelectDay: (dayNumber: number) => void;
  onFocusSlot?: (slotId: string) => void;
  onNavigateStays?: () => void;
}

interface ViewBoxConfig {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

const VIEWBOXES: Record<MapZoomMode, ViewBoxConfig> = {
  all: { x: 0, y: 0, w: 460, h: 520, label: 'Peninsular Malaysia & Langkawi' },
  kl: { x: 202, y: 342, w: 100, h: 113, label: 'Kuala Lumpur & Klang Valley' },
  genting: { x: 254, y: 312, w: 72, h: 81, label: 'Genting Highlands Ridge' },
  langkawi: { x: 68, y: 72, w: 92, h: 104, label: 'Langkawi Archipelago' },
};

const REGION_MARKERS: {
  id: DestinationId;
  title: string;
  subtitle: string;
  firstDay: number;
  x: number;
  y: number;
}[] = [
  {
    id: 'langkawi',
    title: 'Langkawi',
    subtitle: 'Days 6–9',
    firstDay: 6,
    x: 112,
    y: 114,
  },
  {
    id: 'genting',
    title: 'Genting',
    subtitle: 'Days 4–5',
    firstDay: 4,
    x: 318,
    y: 334,
  },
  {
    id: 'kl',
    title: 'Kuala Lumpur',
    subtitle: 'Days 1–3',
    firstDay: 1,
    x: 242,
    y: 412,
  },
];

const STAY_MAP_COORDS: Record<DestinationId, { x: number; y: number }> = {
  kl: { x: 266, y: 414 },
  genting: { x: 287, y: 358 },
  langkawi: { x: 120, y: 135 },
};

export function WanderlogRouteMap({
  activeDay,
  hoveredSlotId,
  selectedStays,
  destinationFilter,
  onSelectDay,
  onFocusSlot,
  onNavigateStays,
}: WanderlogRouteMapProps) {
  const [zoomMode, setZoomMode] = useState<MapZoomMode>('all');

  useEffect(() => {
    if (destinationFilter !== 'all') {
      setZoomMode(destinationFilter);
    }
  }, [destinationFilter]);

  const vb = VIEWBOXES[zoomMode];
  const activeChapter = DESTINATION_CHAPTERS.find(
    (c) => c.id === activeDay.destination
  );
  const activeStay = STAYS.find(
    (s) => s.id === selectedStays[activeDay.destination]
  );

  function toPct(x: number, y: number) {
    return {
      left: `${((x - vb.x) / vb.w) * 100}%`,
      top: `${((y - vb.y) / vb.h) * 100}%`,
    };
  }

  return (
    <div
      data-testid="wanderlog-route-map"
      className="bg-white border border-[#DDDDDD] rounded-2xl overflow-hidden shadow-sm flex flex-col lg:h-[calc(100vh-6.25rem)]"
    >
      {/* Map Header Controls */}
      <div className="px-4 py-3 border-b border-[#EBEBEB] bg-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-4 h-4 text-[#FF385C] shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#222222] truncate">
            {vb.label}
          </span>
        </div>

        <div
          role="group"
          aria-label="Zoom map to trip chapter"
          className="flex items-center gap-1 p-0.5 bg-[#F7F7F7] border border-[#EBEBEB] rounded-lg"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'kl', label: 'KL' },
              { id: 'genting', label: 'Genting' },
              { id: 'langkawi', label: 'Langkawi' },
            ] as const
          ).map((opt) => {
            const active = zoomMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setZoomMode(opt.id)}
                aria-pressed={active}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#222222] text-white'
                    : 'text-[#717171] hover:text-[#222222]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Cartographic Viewport */}
      <div className="relative flex-1 bg-[#E5EEF3] overflow-hidden flex items-center justify-center min-h-[380px] sm:min-h-[430px] lg:min-h-0">
        {/* Aspect-Locked Map Canvas + Percentage HTML Pins */}
        <div
          className="relative w-full h-full max-w-full max-h-full"
          style={{ aspectRatio: '460 / 520' }}
        >
          <svg
            viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
            className="w-full h-full block"
            role="img"
            aria-label={`Interactive Malaysia route map centered on ${vb.label}`}
          >
            <defs>
              <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#DCE8F0" />
                <stop offset="100%" stopColor="#EAF2F6" />
              </linearGradient>
              <linearGradient id="landGrad" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stopColor="#F6F3EC" />
                <stop offset="100%" stopColor="#EFECE3" />
              </linearGradient>
            </defs>

            {/* Sea Backdrop */}
            <rect x="0" y="0" width="460" height="520" fill="url(#seaGrad)" />

            {/* Subtle Latitude/Longitude Cartographic Grid */}
            <g
              stroke="#CBDCE6"
              strokeWidth={zoomMode === 'all' ? '0.5' : '0.2'}
              strokeDasharray={zoomMode === 'all' ? '3 5' : '1 2'}
              opacity="0.7"
            >
              <line x1="0" y1="120" x2="460" y2="120" />
              <line x1="0" y1="240" x2="460" y2="240" />
              <line x1="0" y1="360" x2="460" y2="360" />
              <line x1="0" y1="440" x2="460" y2="440" />
              <line x1="120" y1="0" x2="120" y2="520" />
              <line x1="250" y1="0" x2="250" y2="520" />
              <line x1="360" y1="0" x2="360" y2="520" />
            </g>

            {/* Southern Thailand Border Mass (Top North) */}
            <path
              d="M 150 0 L 290 0 L 278 72 Q 246 86 218 76 Q 190 92 162 84 L 150 0 Z"
              fill="#EAE6DC"
              stroke="#DCD7CB"
              strokeWidth={zoomMode === 'all' ? '1' : '0.35'}
            />

            {/* Peninsular Malaysia Landmass */}
            <path
              d="M 162 84
                 Q 190 92 218 76
                 Q 246 86 278 72
                 L 296 105
                 Q 328 148 346 212
                 Q 366 286 364 358
                 Q 374 420 404 472
                 Q 410 492 388 504
                 Q 358 498 326 474
                 Q 288 448 258 424
                 Q 234 405 224 374
                 Q 214 334 218 294
                 Q 206 250 186 214
                 Q 174 186 168 152
                 Q 154 118 162 84 Z"
              fill="url(#landGrad)"
              stroke="#D5CFC2"
              strokeWidth={zoomMode === 'all' ? '1.2' : '0.4'}
            />

            {/* Sumatra Coast Hint (Bottom West) */}
            <path
              d="M 0 315 Q 68 370 132 454 Q 168 496 206 520 L 0 520 Z"
              fill="#EAE6DC"
              stroke="#DCD7CB"
              strokeWidth={zoomMode === 'all' ? '1' : '0.35'}
            />

            {/* Penang Island */}
            <ellipse
              cx="154"
              cy="192"
              rx="7"
              ry="10"
              fill="#F6F3EC"
              stroke="#D5CFC2"
              strokeWidth={zoomMode === 'all' ? '0.9' : '0.35'}
            />

            {/* Langkawi Main Island + Surrounding Islets */}
            <path
              d="M 85 104
                 Q 98 92 122 92
                 Q 142 94 146 108
                 Q 144 126 122 131
                 Q 98 132 88 120
                 Q 80 112 85 104 Z"
              fill="#F6F3EC"
              stroke="#CFC8B8"
              strokeWidth={zoomMode === 'all' ? '1.2' : '0.35'}
            />
            <ellipse
              cx="106"
              cy="140"
              rx="8"
              ry="5"
              fill="#F6F3EC"
              stroke="#CFC8B8"
              strokeWidth={zoomMode === 'all' ? '0.9' : '0.3'}
            />
            <ellipse
              cx="132"
              cy="137"
              rx="5"
              ry="4"
              fill="#F6F3EC"
              stroke="#CFC8B8"
              strokeWidth={zoomMode === 'all' ? '0.9' : '0.3'}
            />

            {/* Titiwangsa Mountain Spine & Genting Contour */}
            <path
              d="M 244 150 Q 268 232 288 318 Q 302 356 294 388"
              fill="none"
              stroke="#DFD9CB"
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.55"
            />
            <ellipse
              cx="293"
              cy="344"
              rx="22"
              ry="17"
              fill="#E5E9DF"
              stroke="#C9D1C0"
              strokeWidth={zoomMode === 'all' ? '0.9' : '0.3'}
            />

            {/* KL Urban Basin Subtle Shading */}
            <circle
              cx="256"
              cy="396"
              r="24"
              fill="#ECEAE4"
              stroke="#DCD8CF"
              strokeWidth={zoomMode === 'all' ? '0.8' : '0.3'}
            />

            {/* Sea Labels (Overview only so zoomed views stay crisp) */}
            {zoomMode === 'all' && (
              <>
                <text
                  x="44"
                  y="70"
                  fontSize="8.5"
                  letterSpacing="1.6"
                  fontWeight="600"
                  fill="#7A9BB0"
                >
                  ANDAMAN SEA
                </text>
                <text
                  x="126"
                  y="328"
                  fontSize="8"
                  letterSpacing="1.4"
                  fontWeight="600"
                  fill="#7A9BB0"
                  transform="rotate(42 126 328)"
                >
                  STRAIT OF MALACCA
                </text>
              </>
            )}

            {/* Incoming Flight Arc: New Delhi -> KL */}
            <path
              d="M 22 252 Q 124 316 244 432"
              fill="none"
              stroke="#717171"
              strokeWidth={zoomMode === 'all' ? '1.2' : '0.35'}
              strokeDasharray={zoomMode === 'all' ? '3 3' : '1 1.5'}
              opacity="0.5"
            />
            {zoomMode === 'all' && (
              <text
                x="32"
                y="246"
                fontSize="8.5"
                fontWeight="600"
                fill="#484848"
                fontFamily="JetBrains Mono, monospace"
              >
                DEL ✈ KUL
              </text>
            )}

            {/* Route Leg 1: KL -> Genting Highlands (1h mountain drive) */}
            <path
              d="M 256 398 Q 272 368 294 342"
              fill="none"
              stroke={
                activeDay.destination === 'genting' ? '#FF385C' : '#222222'
              }
              strokeWidth={zoomMode === 'all' ? '2.2' : '0.45'}
              strokeLinecap="round"
              opacity={zoomMode === 'all' ? '1' : '0.35'}
            />

            {/* Route Leg 2: Genting / KL -> Langkawi (1h flight) */}
            <path
              d="M 294 342 Q 168 270 112 118"
              fill="none"
              stroke={
                activeDay.destination === 'langkawi' ? '#FF385C' : '#222222'
              }
              strokeWidth={zoomMode === 'all' ? '2.2' : '0.45'}
              strokeDasharray={zoomMode === 'all' ? '5 4' : '1.5 1.5'}
              strokeLinecap="round"
              opacity={zoomMode === 'all' ? '1' : '0.35'}
            />

            {/* Day-Specific Connecting Line Between Active Day Stops */}
            {activeDay.slots.length > 1 && (
              <polyline
                points={activeDay.slots
                  .filter((s) => s.mapCoord)
                  .map((s) => `${s.mapCoord!.x},${s.mapCoord!.y}`)
                  .join(' ')}
                fill="none"
                stroke="#FF385C"
                strokeWidth={zoomMode === 'all' ? '1.8' : '0.65'}
                strokeDasharray={zoomMode === 'all' ? '2 2' : '1.2 1.2'}
                opacity="0.9"
              />
            )}

            {/* Regional Reference Labels */}
            {zoomMode === 'all' && (
              <>
                <text
                  x="298"
                  y="246"
                  fontSize="9"
                  letterSpacing="1.2"
                  fontWeight="600"
                  fill="#9C9588"
                >
                  PENINSULAR MALAYSIA
                </text>
                <text
                  x="198"
                  y="236"
                  fontSize="8"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#717171"
                >
                  1h flight
                </text>
              </>
            )}

            {zoomMode === 'kl' && (
              <g fontSize="3" fill="#717171" fontWeight="600">
                <text x="242" y="366">Batu Caves</text>
                <text x="216" y="410">Sunway Lagoon</text>
              </g>
            )}

            {zoomMode === 'genting' && (
              <g fontSize="2.3" fill="#717171" fontWeight="600">
                <text x="268" y="364">Gohtong Jaya</text>
                <text x="303" y="330">Summit</text>
              </g>
            )}

            {zoomMode === 'langkawi' && (
              <g fontSize="2.7" fill="#717171" fontWeight="600">
                <text x="76" y="90">Mt. Mat Cincang</text>
                <text x="122" y="89">Kilim Geoforest</text>
              </g>
            )}
          </svg>

          {/* Interactive HTML Pins Overlay */}
          <div className="absolute inset-0 pointer-events-none">
            {zoomMode === 'all'
              ? REGION_MARKERS.map((marker) => {
                  const pos = toPct(marker.x, marker.y);
                  const isActiveRegion = activeDay.destination === marker.id;
                  return (
                    <button
                      key={marker.id}
                      type="button"
                      onClick={() => {
                        onSelectDay(marker.firstDay);
                        setZoomMode(marker.id);
                      }}
                      style={{ left: pos.left, top: pos.top }}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-xs font-semibold transition-transform duration-150 whitespace-nowrap cursor-pointer shadow-md border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C] ${
                        isActiveRegion
                          ? 'bg-[#FF385C] text-white border-[#E31C5F] scale-105 z-20'
                          : 'bg-white text-[#222222] border-[#DDDDDD] hover:border-[#222222] hover:scale-105 z-10'
                      }`}
                    >
                      <span>{marker.title}</span>
                      <span
                        className={`ml-1.5 font-mono text-[10px] ${
                          isActiveRegion ? 'text-white/90' : 'text-[#717171]'
                        }`}
                      >
                        {marker.subtitle}
                      </span>
                    </button>
                  );
                })
              : (
                <>
                  {/* Stay Hotel Pill Marker in Zoomed Chapter View */}
                  {activeStay && (
                    <button
                      type="button"
                      onClick={onNavigateStays}
                      style={toPct(
                        STAY_MAP_COORDS[activeDay.destination].x,
                        STAY_MAP_COORDS[activeDay.destination].y
                      )}
                      title={`${activeStay.name} · ${formatINR(activeStay.priceTotalInr)}`}
                      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#222222] text-white text-[11px] font-semibold shadow-md border border-white/80 hover:scale-105 transition-transform whitespace-nowrap z-10 cursor-pointer"
                    >
                      <BedDouble className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span className="max-w-[115px] truncate">{activeStay.name}</span>
                    </button>
                  )}

                  {/* Numbered Wanderlog Stop Pins for Active Day */}
                  {activeDay.slots.map((slot, index) => {
                    if (!slot.mapCoord) return null;
                    const pos = toPct(slot.mapCoord.x, slot.mapCoord.y);
                    const isHovered = hoveredSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => onFocusSlot?.(slot.id)}
                        style={{ left: pos.left, top: pos.top }}
                        aria-label={`Stop ${index + 1}: ${slot.placeName ?? slot.title}`}
                        className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full text-[11px] font-semibold shadow-md border transition-transform duration-150 whitespace-nowrap cursor-pointer ${
                          isHovered
                            ? 'bg-[#222222] text-white border-[#222222] scale-110 z-30'
                            : 'bg-[#FF385C] text-white border-white hover:scale-105 z-20'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white text-[#222222] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>
                        <span className="max-w-[125px] truncate">
                          {slot.placeName ?? slot.title}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
          </div>
        </div>

        {/* Quick Focus Current Day Floating Button */}
        <button
          type="button"
          onClick={() =>
            setZoomMode((prev) =>
              prev === activeDay.destination ? 'all' : activeDay.destination
            )
          }
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-[#222222] text-xs font-semibold border border-[#DDDDDD] shadow-sm transition-colors cursor-pointer z-20"
        >
          <LocateFixed className="w-3.5 h-3.5 text-[#FF385C]" aria-hidden="true" />
          <span>
            {zoomMode === activeDay.destination
              ? 'Full Malaysia Route'
              : `Zoom Day ${activeDay.dayNumber} Stops`}
          </span>
        </button>
      </div>

      {/* Floating Airbnb-Style Active Day & Stay Bottom Preview Card */}
      <div className="p-3.5 bg-white border-t border-[#EBEBEB]">
        <div className="flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[#EBEBEB]">
            <ResilientImage
              src={activeDay.heroImage}
              alt={activeDay.heroAlt}
              fallbackTitle={activeDay.destinationLabel}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#717171]">
              <span className="font-semibold text-[#FF385C] font-mono tabular-nums whitespace-nowrap shrink-0">
                Day {activeDay.dayNumber} · {activeDay.dateLabel}
              </span>
              <span className="truncate">{activeChapter?.climate}</span>
            </div>

            <p className="mt-0.5 text-sm font-semibold text-[#222222] truncate">
              {activeDay.title}
            </p>

            {activeStay && (
              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#717171]">
                <span className="truncate">
                  Stay: <span className="font-medium text-[#222222]">{activeStay.name}</span>
                </span>
                <span className="font-mono font-semibold text-[#222222] tabular-nums whitespace-nowrap shrink-0">
                  {formatINR(activeStay.priceTotalInr)}
                </span>
              </div>
            )}
          </div>

          {onNavigateStays && (
            <button
              type="button"
              onClick={onNavigateStays}
              aria-label="Inspect stays for this chapter"
              className="p-2.5 rounded-xl border border-[#DDDDDD] hover:border-[#222222] text-[#222222] bg-[#F7F7F7] hover:bg-white transition-colors shrink-0 cursor-pointer"
            >
              <Navigation className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
