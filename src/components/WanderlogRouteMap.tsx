import { useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  BedDouble,
  Compass,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
} from 'lucide-react';
import { DESTINATION_CHAPTERS, STAYS } from '../data/tripData';
import { useDayRoutePath } from '../hooks/useDayRoutePath';
import { useMapsApiKey } from '../hooks/useMapsApiKey';
import type { DestinationId, ItineraryDay, ScheduleSlot } from '../types/trip';
import {
  STAY_COORDS,
  buildAgodaStayUrl,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsPlaceUrl,
  buildGoogleMapsSlotUrl,
  buildGoogleMapsStayUrl,
} from '../utils/bookingLinks';
import { formatINR } from '../utils/budget';
import { ResilientImage } from './ResilientImage';

export type MapZoomMode = 'all' | DestinationId;

interface WanderlogRouteMapProps {
  activeDay: ItineraryDay;
  hoveredSlotId: string | null;
  selectedStays: Record<DestinationId, string>;
  destinationFilter: DestinationId | 'all';
  onSelectDay: (dayNumber: number) => void;
  onJumpToDayList?: (dayNumber: number) => void;
  onFocusSlot?: (slotId: string) => void;
  onNavigateStays?: () => void;
}

const REGION_MARKERS: {
  id: DestinationId;
  title: string;
  subtitle: string;
  firstDay: number;
  position: { lat: number; lng: number };
}[] = [
  {
    id: 'langkawi',
    title: 'Langkawi',
    subtitle: 'Days 6–9',
    firstDay: 6,
    position: { lat: 6.3297, lng: 99.7287 },
  },
  {
    id: 'genting',
    title: 'Genting Highlands',
    subtitle: 'Days 4–5',
    firstDay: 4,
    position: { lat: 3.4234, lng: 101.7931 },
  },
  {
    id: 'kl',
    title: 'Kuala Lumpur',
    subtitle: 'Days 1–3',
    firstDay: 1,
    position: { lat: 3.1579, lng: 101.7116 },
  },
];

const CHAPTER_LABELS: Record<MapZoomMode, string> = {
  all: 'Peninsular Malaysia & Langkawi',
  kl: 'Kuala Lumpur & Klang Valley',
  genting: 'Genting Highlands Ridge',
  langkawi: 'Langkawi Archipelago',
};

type LatLngCoord = { lat: number; lng: number };

const MALAYSIA_TRUNK_ROUTE: LatLngCoord[] = [
  { lat: 3.1579, lng: 101.7116 }, // KL
  { lat: 3.4234, lng: 101.7931 }, // Genting
  { lat: 6.3297, lng: 99.7287 }, // Langkawi
];

function RoutePolyline({
  path,
  strokeColor,
  strokeWeight = 4,
  dashed = false,
}: {
  path: LatLngCoord[];
  strokeColor: string;
  strokeWeight?: number;
  dashed?: boolean;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  useEffect(() => {
    if (!map || !mapsLib || path.length < 2) return;

    if (dashed) {
      const dashedLine = new mapsLib.Polyline({
        path,
        geodesic: true,
        strokeColor,
        strokeOpacity: 0,
        strokeWeight,
        icons: [
          {
            icon: {
              path: 'M 0,-1 0,1',
              strokeOpacity: 0.9,
              strokeColor,
              scale: 3,
            },
            offset: '0',
            repeat: '14px',
          },
        ],
      });

      dashedLine.setMap(map);
      return () => {
        dashedLine.setMap(null);
      };
    }

    const haloLine = new mapsLib.Polyline({
      path,
      geodesic: false,
      strokeColor: '#FFFFFF',
      strokeOpacity: 0.92,
      strokeWeight: strokeWeight + 3.5,
      zIndex: 1,
      clickable: false,
    });

    const routeLine = new mapsLib.Polyline({
      path,
      geodesic: false,
      strokeColor,
      strokeOpacity: 0.95,
      strokeWeight,
      zIndex: 2,
      clickable: false,
      icons:
        path.length > 3
          ? [
              {
                icon: {
                  path: 'M 0,-1.8 1.5,1.4 0,0.65 -1.5,1.4 Z',
                  strokeColor: '#FFFFFF',
                  strokeWeight: 1,
                  fillColor: '#FFFFFF',
                  fillOpacity: 0.95,
                  scale: 2.3,
                },
                offset: '55px',
                repeat: '115px',
              },
            ]
          : undefined,
    });

    haloLine.setMap(map);
    routeLine.setMap(map);
    return () => {
      routeLine.setMap(null);
      haloLine.setMap(null);
    };
  }, [map, mapsLib, path, strokeColor, strokeWeight, dashed]);

  return null;
}

function MapCameraController({
  zoomMode,
  activeDay,
  stayCoord,
}: {
  zoomMode: MapZoomMode;
  activeDay: ItineraryDay;
  stayCoord?: { lat: number; lng: number };
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  useEffect(() => {
    if (!map || !coreLib) return;

    const applyCamera = () => {
      const div = map.getDiv();
      if (!div || div.offsetWidth === 0 || div.offsetHeight === 0) return;

      const bounds = new coreLib.LatLngBounds();
      let count = 0;

      if (zoomMode === 'all') {
        REGION_MARKERS.forEach((m) => {
          bounds.extend(m.position);
          count++;
        });
        if (count > 0) {
          map.fitBounds(bounds, { top: 48, right: 44, bottom: 44, left: 44 });
        }
        return;
      }

      if (zoomMode === activeDay.destination) {
        activeDay.slots.forEach((slot) => {
          if (!slot.mapCoord) return;
          // Keep Day 9 Langkawi view centered on Langkawi rather than stretching south to KLIA
          if (activeDay.dayNumber === 9 && slot.id === 'd9-evening') return;
          bounds.extend({ lat: slot.mapCoord.lat, lng: slot.mapCoord.lng });
          count++;
        });
        if (stayCoord) {
          bounds.extend(stayCoord);
          count++;
        }
      } else {
        const region = REGION_MARKERS.find((r) => r.id === zoomMode);
        if (region) {
          map.panTo(region.position);
          map.setZoom(zoomMode === 'langkawi' ? 11 : zoomMode === 'genting' ? 13 : 12);
          return;
        }
      }

      if (count === 1) {
        map.panTo(bounds.getCenter());
        map.setZoom(13);
      } else if (count > 1) {
        map.fitBounds(bounds, { top: 64, right: 48, bottom: 48, left: 48 });
      }
    };

    applyCamera();

    const mapDiv = map.getDiv();
    if (!mapDiv || typeof ResizeObserver === 'undefined') return;

    let wasHidden = mapDiv.offsetWidth === 0 || mapDiv.offsetHeight === 0;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && wasHidden) {
          wasHidden = false;
          coreLib.event.trigger(map, 'resize');
          requestAnimationFrame(() => applyCamera());
        } else if (width === 0 || height === 0) {
          wasHidden = true;
        }
      }
    });

    observer.observe(mapDiv);
    return () => observer.disconnect();
  }, [map, coreLib, zoomMode, activeDay, stayCoord]);

  return null;
}

interface SelectedInfoState {
  id: string;
  title: string;
  subtitle: string;
  position: { lat: number; lng: number };
  mapsUrl: string;
  slotId?: string;
  agodaUrl?: string;
  stayPrice?: number;
}

function InteractiveGoogleMapCanvas({
  zoomMode,
  mapTypeId,
  activeDay,
  hoveredSlotId,
  activeStay,
  stayCoord,
  onSelectDay,
  onSelectZoom,
  onFocusSlot,
}: {
  zoomMode: MapZoomMode;
  mapTypeId: 'roadmap' | 'hybrid';
  activeDay: ItineraryDay;
  hoveredSlotId: string | null;
  activeStay?: (typeof STAYS)[number];
  stayCoord?: { lat: number; lng: number };
  onSelectDay: (dayNumber: number) => void;
  onSelectZoom: (mode: MapZoomMode) => void;
  onFocusSlot?: (slotId: string) => void;
}) {
  const loadingStatus = useApiLoadingStatus();
  const [selectedInfo, setSelectedInfo] = useState<SelectedInfoState | null>(null);
  const quotaNotifiedRef = useRef(false);

  useEffect(() => {
    if (
      (loadingStatus === APILoadingStatus.AUTH_FAILURE ||
        loadingStatus === APILoadingStatus.FAILED) &&
      !quotaNotifiedRef.current
    ) {
      quotaNotifiedRef.current = true;
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [loadingStatus]);

  useEffect(() => {
    setSelectedInfo(null);
  }, [activeDay.dayNumber, zoomMode]);

  const dayStopCoords = useMemo(() => {
    return activeDay.slots
      .filter(
        (s): s is ScheduleSlot & { mapCoord: NonNullable<ScheduleSlot['mapCoord']> } =>
          Boolean(s.mapCoord) && !(activeDay.dayNumber === 9 && s.id === 'd9-evening')
      )
      .map((s) => ({ lat: s.mapCoord.lat, lng: s.mapCoord.lng }));
  }, [activeDay]);

  const dayPolylinePath = useDayRoutePath(dayStopCoords);

  if (
    loadingStatus === APILoadingStatus.AUTH_FAILURE ||
    loadingStatus === APILoadingStatus.FAILED
  ) {
    return (
      <FallbackStopDirectory
        activeDay={activeDay}
        activeStay={activeStay}
        reason="Interactive map tiles could not load right now — use the direct Google Maps links below."
      />
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={{ lat: 4.5, lng: 100.8 }}
      defaultZoom={6}
      mapTypeId={mapTypeId}
      gestureHandling="greedy"
      streetViewControl={false}
      mapTypeControl={false}
      fullscreenControl={true}
      zoomControl={true}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
      style={{ width: '100%', height: '100%' }}
    >
      <MapCameraController
        zoomMode={zoomMode}
        activeDay={activeDay}
        stayCoord={stayCoord}
      />

      {zoomMode === 'all' && (
        <RoutePolyline
          path={MALAYSIA_TRUNK_ROUTE}
          strokeColor="#FF385C"
          strokeWeight={3}
          dashed={true}
        />
      )}

      {zoomMode !== 'all' && dayPolylinePath.length > 1 && (
        <RoutePolyline
          path={dayPolylinePath}
          strokeColor="#FF385C"
          strokeWeight={4}
        />
      )}

      {zoomMode === 'all'
        ? REGION_MARKERS.map((marker) => {
            const isActive = activeDay.destination === marker.id;
            return (
              <AdvancedMarker
                key={marker.id}
                position={marker.position}
                zIndex={isActive ? 100 : 10}
                onClick={() => {
                  onSelectDay(marker.firstDay);
                  onSelectZoom(marker.id);
                }}
              >
                <div
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-md border transition-transform whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#FF385C] text-white border-white scale-105'
                      : 'bg-white text-[#222222] border-[#DDDDDD] hover:scale-105'
                  }`}
                >
                  <span>{marker.title}</span>
                  <span
                    className={`ml-1.5 font-mono text-[10px] ${
                      isActive ? 'text-white/90' : 'text-[#717171]'
                    }`}
                  >
                    {marker.subtitle}
                  </span>
                </div>
              </AdvancedMarker>
            );
          })
        : (
          <>
            {activeStay && stayCoord && (
              <AdvancedMarker
                position={stayCoord}
                zIndex={50}
                title={activeStay.name}
                onClick={() =>
                  setSelectedInfo({
                    id: activeStay.id,
                    title: activeStay.name,
                    subtitle: `${activeStay.area} · ${activeStay.dateRange}`,
                    position: stayCoord,
                    mapsUrl: buildGoogleMapsStayUrl(activeStay),
                    agodaUrl: buildAgodaStayUrl(activeStay),
                    stayPrice: activeStay.priceTotalInr,
                  })
                }
              >
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#222222] text-white text-[11px] font-semibold shadow-md border-2 border-white whitespace-nowrap cursor-pointer hover:scale-105 transition-transform">
                  <BedDouble className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="max-w-[130px] truncate">{activeStay.name}</span>
                </div>
              </AdvancedMarker>
            )}

            {activeDay.slots.map((slot, index) => {
              if (!slot.mapCoord) return null;
              if (activeDay.dayNumber === 9 && slot.id === 'd9-evening') return null;
              const isHovered = hoveredSlotId === slot.id;
              return (
                <AdvancedMarker
                  key={slot.id}
                  position={{ lat: slot.mapCoord.lat, lng: slot.mapCoord.lng }}
                  zIndex={isHovered ? 999 : 200 + index}
                  title={slot.placeName ?? slot.title}
                  onClick={() => {
                    onFocusSlot?.(slot.id);
                    setSelectedInfo({
                      id: slot.id,
                      title: slot.placeName ?? slot.title,
                      subtitle: `${slot.timeOfDay} · ${slot.suggestedTime}`,
                      position: { lat: slot.mapCoord!.lat, lng: slot.mapCoord!.lng },
                      mapsUrl: buildGoogleMapsSlotUrl(slot, activeDay.destinationLabel),
                      slotId: slot.id,
                    });
                  }}
                >
                  <div
                    className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full text-[11px] font-semibold shadow-md border-2 transition-transform whitespace-nowrap cursor-pointer ${
                      isHovered
                        ? 'bg-[#222222] text-white border-white scale-110'
                        : 'bg-[#FF385C] text-white border-white hover:scale-105'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white text-[#222222] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <span className="max-w-[135px] truncate">
                      {slot.placeName ?? slot.title}
                    </span>
                  </div>
                </AdvancedMarker>
              );
            })}
          </>
        )}

      {selectedInfo && (
        <InfoWindow
          position={selectedInfo.position}
          onCloseClick={() => setSelectedInfo(null)}
          maxWidth={250}
        >
          <div className="p-1 text-[#222222] font-sans">
            <p className="text-[11px] font-mono text-[#717171]">
              {selectedInfo.subtitle}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#222222] leading-snug">
              {selectedInfo.title}
            </p>
            {selectedInfo.stayPrice !== undefined && (
              <p className="mt-1 font-mono text-xs font-semibold text-[#FF385C]">
                {formatINR(selectedInfo.stayPrice)} total stay
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <a
                href={selectedInfo.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#222222] text-white text-[11px] font-semibold hover:bg-black no-underline"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              {selectedInfo.agodaUrl && (
                <a
                  href={selectedInfo.agodaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FF385C] text-white text-[11px] font-semibold hover:bg-[#E31C5F] no-underline"
                >
                  <span>Agoda</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

function FallbackStopDirectory({
  activeDay,
  activeStay,
  reason,
}: {
  activeDay: ItineraryDay;
  activeStay?: (typeof STAYS)[number];
  reason: string;
}) {
  return (
    <div className="w-full h-full p-4 sm:p-5 bg-[#F7F7F7] flex flex-col justify-between overflow-y-auto">
      <div>
        <p className="text-xs font-medium text-[#717171]">{reason}</p>
        <h4 className="mt-2 text-sm font-semibold text-[#222222]">
          Day {activeDay.dayNumber} Google Maps Locations
        </h4>
        <ul className="mt-3 space-y-2">
          {activeDay.slots.map((slot, idx) => (
            <li key={slot.id}>
              <a
                href={buildGoogleMapsSlotUrl(slot, activeDay.destinationLabel)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-[#EBEBEB] hover:border-[#222222] transition-colors min-h-[44px]"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#FF385C] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-[#222222] truncate">
                    {slot.placeName ?? slot.title}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF385C] whitespace-nowrap shrink-0">
                  <span>Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
          {activeStay && (
            <li>
              <a
                href={buildGoogleMapsStayUrl(activeStay)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-[#EBEBEB] hover:border-[#222222] transition-colors min-h-[44px]"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#222222] text-white flex items-center justify-center shrink-0">
                    <BedDouble className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-[#222222] truncate">
                    {activeStay.name}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#222222] whitespace-nowrap shrink-0">
                  <span>Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            </li>
          )}
        </ul>
      </div>

      <a
        href={buildGoogleMapsDirectionsUrl(activeDay)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF385C] hover:bg-[#E31C5F] text-white text-xs sm:text-sm font-semibold min-h-[44px]"
      >
        <MapPin className="w-4 h-4" aria-hidden="true" />
        <span>Open Day {activeDay.dayNumber} Route in Google Maps</span>
        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export function WanderlogRouteMap({
  activeDay,
  hoveredSlotId,
  selectedStays,
  destinationFilter,
  onSelectDay,
  onJumpToDayList,
  onFocusSlot,
  onNavigateStays,
}: WanderlogRouteMapProps) {
  const { apiKey, status: keyStatus } = useMapsApiKey();
  const [zoomMode, setZoomMode] = useState<MapZoomMode>(activeDay.destination);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');

  useEffect(() => {
    if (destinationFilter !== 'all') {
      setZoomMode(destinationFilter);
    } else {
      setZoomMode(activeDay.destination);
    }
  }, [destinationFilter, activeDay.destination]);

  const activeChapter = DESTINATION_CHAPTERS.find(
    (c) => c.id === activeDay.destination
  );
  const activeStay = STAYS.find(
    (s) => s.id === selectedStays[activeDay.destination]
  );
  const stayCoord = activeStay ? STAY_COORDS[activeStay.id] : undefined;
  const dayDirectionsUrl = buildGoogleMapsDirectionsUrl(activeDay);

  return (
    <div
      data-testid="wanderlog-route-map"
      className="bg-white border border-black/[0.08] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] flex flex-col lg:h-[calc(100vh-6rem)]"
    >
      {/* Map Header Controls */}
      <div className="px-3.5 sm:px-4 py-2.5 border-b border-black/[0.06] bg-white space-y-2">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <Compass className="w-4 h-4 text-[#FF385C] shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-[-0.01em] text-[#181818] truncate">
              {CHAPTER_LABELS[zoomMode]}
            </span>
          </div>

          <a
            href={dayDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF0F3] hover:bg-[#FFE3E9] active:scale-[0.97] text-[#FF385C] text-[11px] font-semibold transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 min-h-[30px]"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Zoom Google Map to trip chapter"
            className="flex items-center gap-0.5 p-0.5 bg-black/[0.045] rounded-lg min-w-0"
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
                  className={`px-2 sm:px-2.5 py-1 text-[11px] font-semibold rounded-md transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 min-h-[30px] cursor-pointer ${
                    active
                      ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-[#6A6A6A] hover:text-[#181818]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setMapTypeId((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))
            }
            aria-label={`Switch to ${mapTypeId === 'roadmap' ? 'satellite' : 'map'} view`}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-black/[0.12] bg-white hover:bg-black/[0.03] active:scale-[0.97] text-[#181818] transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 min-h-[32px] cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#6A6A6A]" aria-hidden="true" />
            <span>{mapTypeId === 'roadmap' ? 'Satellite' : 'Map'}</span>
          </button>
        </div>
      </div>

      {/* Real Interactive Google Map Viewport */}
      <div className="relative w-full h-[380px] sm:h-[440px] lg:h-auto lg:flex-1 lg:min-h-0 bg-[#E5EEF3] overflow-hidden">
        {keyStatus === 'loading' ? (
          <div className="w-full h-full flex items-center justify-center bg-[#FAFAFA] text-xs font-medium text-[#6A6A6A]">
            Loading Google Map...
          </div>
        ) : keyStatus === 'ready' && apiKey ? (
          <APIProvider
            apiKey={apiKey}
            libraries={['marker']}
            language="en"
            region="MY"
          >
            <InteractiveGoogleMapCanvas
              zoomMode={zoomMode}
              mapTypeId={mapTypeId}
              activeDay={activeDay}
              hoveredSlotId={hoveredSlotId}
              activeStay={activeStay}
              stayCoord={stayCoord}
              onSelectDay={onSelectDay}
              onSelectZoom={setZoomMode}
              onFocusSlot={onFocusSlot}
            />
          </APIProvider>
        ) : (
          <FallbackStopDirectory
            activeDay={activeDay}
            activeStay={activeStay}
            reason="Interactive map unavailable — open stops directly in Google Maps below."
          />
        )}
      </div>

      {/* Active Day & Stay Bottom Preview Bar */}
      <div className="p-3.5 bg-white border-t border-black/[0.06]">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 ring-1 ring-inset ring-black/[0.08]">
            <ResilientImage
              src={activeDay.heroImage}
              alt={activeDay.heroAlt}
              fallbackTitle={activeDay.destinationLabel}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#6A6A6A] tabular-nums">
              <span className="font-semibold text-[#FF385C] whitespace-nowrap shrink-0">
                Day {activeDay.dayNumber} · {activeDay.dateLabel}
              </span>
              <span className="truncate">{activeChapter?.climate}</span>
            </div>

            <p className="mt-0.5 text-sm font-semibold tracking-[-0.015em] text-[#181818] truncate">
              {activeDay.title}
            </p>

            {activeStay && (
              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#6A6A6A]">
                <a
                  href={buildGoogleMapsStayUrl(activeStay)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate font-medium text-[#181818] hover:text-[#FF385C] underline underline-offset-2 decoration-black/20 inline-flex items-center gap-1"
                >
                  <span className="truncate">{activeStay.name}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href={buildAgodaStayUrl(activeStay)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#FF385C] hover:text-[#E31C5F] tabular-nums whitespace-nowrap shrink-0"
                >
                  Agoda · {formatINR(activeStay.priceTotalInr)}
                </a>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onJumpToDayList && (
              <button
                type="button"
                onClick={() => onJumpToDayList(activeDay.dayNumber)}
                className="lg:hidden px-3 py-2 rounded-xl bg-[#181818] active:scale-[0.97] text-white text-xs font-semibold min-h-[42px] whitespace-nowrap cursor-pointer"
              >
                Stops
              </button>
            )}
            {onNavigateStays && (
              <button
                type="button"
                onClick={onNavigateStays}
                aria-label="Inspect stays for this chapter"
                className="p-2.5 rounded-xl border border-black/[0.12] hover:border-black/30 text-[#181818] bg-[#FAFAFA] hover:bg-white active:scale-95 transition-[border-color,background-color,transform] duration-150 shrink-0 min-h-[42px] min-w-[42px] flex items-center justify-center cursor-pointer"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function buildMapsChapterCenterLabel(dest: DestinationId): string {
  return buildGoogleMapsPlaceUrl(CHAPTER_LABELS[dest]);
}
