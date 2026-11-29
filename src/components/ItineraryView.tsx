import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  BedDouble,
  Car,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  List,
  Map as MapIcon,
  MapPin,
  Plane,
  Plus,
  Star,
  Ticket,
  Trash2,
} from 'lucide-react';
import {
  DESTINATION_CHAPTERS,
  EXPERIENCES,
  ITINERARY_DAYS,
  STAYS,
} from '../data/tripData';
import { getSlotPhotoSpec } from '../data/galleries';
import type {
  CustomActivity,
  DestinationId,
  TimeOfDay,
  TripState,
} from '../types/trip';
import {
  buildAgodaStayUrl,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsPlaceUrl,
  buildGoogleMapsSlotUrl,
  buildKlookActivityUrl,
  buildKlookExperienceUrl,
  buildMakeMyTripFlightUrl,
  isAirportOrCarTransferSlot,
  isFlightSlot,
  isStayCheckInSlot,
} from '../utils/bookingLinks';
import { formatINR, getExperienceCoupleCost } from '../utils/budget';
import { ActivityCarousel } from './ActivityCarousel';
import { WanderlogRouteMap } from './WanderlogRouteMap';

interface ItineraryViewProps {
  state: TripState;
  destinationFilter: DestinationId | 'all';
  onFilterChange: (dest: DestinationId | 'all') => void;
  onSelectDay: (dayNumber: number) => void;
  onToggleSlotComplete: (slotId: string) => void;
  onSelectDecision: (
    group: 'day3_park' | 'day5_genting' | 'day7_skycab' | 'day8_nature',
    optionId: string
  ) => void;
  onTogglePetronas: () => void;
  onAddCustomActivity: (activity: Omit<CustomActivity, 'id'>) => void;
  onRemoveCustomActivity: (id: string) => void;
  onNavigateStays: () => void;
}

const TIME_OPTIONS: TimeOfDay[] = ['Morning', 'Afternoon', 'Evening'];

export function ItineraryView({
  state,
  destinationFilter,
  onFilterChange,
  onSelectDay,
  onToggleSlotComplete,
  onSelectDecision,
  onTogglePetronas,
  onAddCustomActivity,
  onRemoveCustomActivity,
  onNavigateStays,
}: ItineraryViewProps) {
  const [collapsedDays, setCollapsedDays] = useState<number[]>([]);
  const [addingForDay, setAddingForDay] = useState<number | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customTime, setCustomTime] = useState<TimeOfDay>('Evening');
  const [customNote, setCustomNote] = useState('');
  const [customCost, setCustomCost] = useState('');
  const [formError, setFormError] = useState('');
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'list' | 'map'>('list');
  const [workspaceInView, setWorkspaceInView] = useState(false);
  const workspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = workspaceRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setWorkspaceInView(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const filteredDays =
    destinationFilter === 'all'
      ? ITINERARY_DAYS
      : ITINERARY_DAYS.filter((d) => d.destination === destinationFilter);

  const activeDay =
    filteredDays.find((d) => d.dayNumber === state.selectedDay) ?? filteredDays[0];

  const allExpanded = collapsedDays.length === 0;

  function toggleDayCollapse(dayNumber: number) {
    setCollapsedDays((prev) =>
      prev.includes(dayNumber)
        ? prev.filter((d) => d !== dayNumber)
        : [...prev, dayNumber]
    );
  }

  function handleJumpToDayList(dayNumber: number) {
    onSelectDay(dayNumber);
    setCollapsedDays((prev) => prev.filter((d) => d !== dayNumber));
    setMobilePane('list');
    setTimeout(() => {
      const el = document.getElementById(`itinerary-day-${dayNumber}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  }

  function handleFocusSlot(slotId: string) {
    setHoveredSlotId(slotId);
    const el = document.getElementById(`slot-card-${slotId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function handleOpenAddForm(dayNumber: number) {
    setAddingForDay((prev) => (prev === dayNumber ? null : dayNumber));
    setCustomTitle('');
    setCustomNote('');
    setCustomCost('');
    setFormError('');
  }

  function handleSubmitCustom(e: FormEvent, dayNumber: number) {
    e.preventDefault();
    const trimmed = customTitle.trim();
    if (!trimmed) {
      setFormError('Enter a place or activity name.');
      return;
    }
    const parsedCost = customCost.trim() === '' ? 0 : Number(customCost);
    if (Number.isNaN(parsedCost) || parsedCost < 0) {
      setFormError('Cost must be 0 or a positive number.');
      return;
    }

    onAddCustomActivity({
      dayNumber,
      timeOfDay: customTime,
      title: trimmed,
      note: customNote.trim(),
      costCoupleInr: Math.round(parsedCost),
    });

    setCustomTitle('');
    setCustomNote('');
    setCustomCost('');
    setFormError('');
    setAddingForDay(null);
  }

  function handleToggleMobilePane(nextPane?: 'list' | 'map') {
    setMobilePane((prev) => {
      const target = nextPane ?? (prev === 'list' ? 'map' : 'list');
      if (target === 'map') {
        requestAnimationFrame(() => {
          workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return target;
    });
  }

  return (
    <section
      ref={workspaceRef}
      id="itinerary-workspace"
      aria-label="Itinerary planner and route map"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 scroll-mt-16"
    >
      {/* Unified Itinerary Header, Chapter Filter & Mobile List/Map Switch */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#181818] tracking-[-0.025em]">
              Itinerary
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Destination Filter */}
            <div
              role="group"
              aria-label="Filter itinerary by destination"
              className="grid grid-cols-4 sm:flex items-center gap-0.5 p-1 bg-black/[0.045] rounded-xl w-full sm:w-auto"
            >
              <button
                type="button"
                onClick={() => onFilterChange('all')}
                className={`px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                  destinationFilter === 'all'
                    ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-[#6A6A6A] hover:text-[#181818]'
                }`}
              >
                All (9D)
              </button>
              {DESTINATION_CHAPTERS.map((chapter) => {
                const isSelected = destinationFilter === chapter.id;
                const shortName =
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
                    className={`px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-[background-color,color,box-shadow] duration-150 whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#181818] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                        : 'text-[#6A6A6A] hover:text-[#181818]'
                    }`}
                  >
                    {shortName}
                  </button>
                );
              })}
            </div>

            {/* Mobile List vs Map Switch */}
            <div
              role="group"
              aria-label="Mobile view switch"
              className="grid grid-cols-2 lg:hidden items-center gap-0.5 p-1 bg-black/[0.045] rounded-xl flex-1 sm:flex-initial"
            >
              <button
                type="button"
                onClick={() => handleToggleMobilePane('list')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg min-h-[38px] transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                  mobilePane === 'list'
                    ? 'bg-[#181818] text-white shadow-xs'
                    : 'text-[#6A6A6A]'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleMobilePane('map')}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg min-h-[38px] transition-[background-color,color,box-shadow] duration-150 cursor-pointer ${
                  mobilePane === 'map'
                    ? 'bg-[#181818] text-white shadow-xs'
                    : 'text-[#6A6A6A]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Map</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setCollapsedDays(
                  allExpanded ? filteredDays.map((d) => d.dayNumber) : []
                )
              }
              className={`px-3.5 py-2 text-xs font-semibold text-[#181818] bg-white hover:bg-black/[0.03] border border-black/[0.12] hover:border-black/25 active:scale-[0.97] rounded-xl transition-[background-color,border-color,transform] duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                mobilePane === 'map' ? 'hidden lg:inline-flex items-center' : 'inline-flex items-center'
              }`}
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
        </div>

        {/* Clean Day Jump Tabs (Hairline Bordered Tabs, Zero Pill Clutter) */}
        <div
          aria-label="Jump to itinerary day"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-[#EBEBEB]"
        >
          {filteredDays.map((day) => {
            const isSelected = day.dayNumber === activeDay.dayNumber;
            const completedCount = day.slots.filter((s) =>
              state.completedSlotIds.includes(s.id)
            ).length;
            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => {
                  if (mobilePane === 'map') {
                    onSelectDay(day.dayNumber);
                  } else {
                    handleJumpToDayList(day.dayNumber);
                  }
                }}
                aria-current={isSelected ? 'true' : undefined}
                className={`relative inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                  isSelected
                    ? 'text-[#222222]'
                    : 'text-[#717171] hover:text-[#222222]'
                }`}
              >
                <span className="font-mono tabular-nums">Day {day.dayNumber}</span>
                <span className="font-normal text-[#717171]">{day.dateLabel}</span>
                {completedCount === day.slots.length && (
                  <Check className="w-3.5 h-3.5 text-[#008A05]" aria-hidden="true" />
                )}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-[2px] bg-[#222222]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Wanderlog Split-Screen Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Chronological Itinerary Column */}
        <div
          className={`lg:col-span-7 space-y-6 ${
            mobilePane === 'map' ? 'hidden lg:block' : 'block'
          }`}
        >
          {filteredDays.map((day) => {
            const isActiveDay = day.dayNumber === activeDay.dayNumber;
            const isCollapsed = collapsedDays.includes(day.dayNumber);
            const completedCount = day.slots.filter((s) =>
              state.completedSlotIds.includes(s.id)
            ).length;
            const dayCustomActivities = state.customActivities.filter(
              (a) => a.dayNumber === day.dayNumber
            );
            // Keep ONLY actionable ticket/choice cards (eliminates free duplicate cards already listed as stops above)
            const actionableExperiences = day.experienceIds
              .map((id) => EXPERIENCES[id])
              .filter(
                (exp): exp is NonNullable<typeof exp> =>
                  Boolean(exp) &&
                  (exp.id === 'petronas' ||
                    Boolean(day.decisionGroup && exp.decisionGroup === day.decisionGroup))
              );

            const chapterStay = STAYS.find(
              (s) => s.id === state.selectedStays[day.destination]
            );
            const dayDirectionsUrl = buildGoogleMapsDirectionsUrl(day);

            return (
              <article
                key={day.dayNumber}
                id={`itinerary-day-${day.dayNumber}`}
                data-testid={`day-card-${day.dayNumber}`}
                onClick={() => {
                  if (!isActiveDay) onSelectDay(day.dayNumber);
                }}
                className={`scroll-mt-20 bg-white rounded-2xl border overflow-hidden transition-[border-color,box-shadow] duration-200 ${
                  isActiveDay
                    ? 'border-black/[0.18] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_20px_rgba(0,0,0,0.04)]'
                    : 'border-black/[0.08] hover:border-black/[0.14]'
                }`}
              >
                {/* Day Header */}
                <div className="px-4 sm:px-6 py-4 flex items-start justify-between gap-3 border-b border-black/[0.06]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDay(day.dayNumber);
                      toggleDayCollapse(day.dayNumber);
                    }}
                    aria-expanded={!isCollapsed}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#FF385C] rounded-md min-h-[44px]"
                  >
                    <span className="mt-0.5 w-7 h-7 rounded-full bg-black/[0.04] flex items-center justify-center shrink-0 text-[#181818] group-hover:bg-black/[0.08] transition-colors duration-150">
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#6A6A6A] tabular-nums">
                        <span
                          className={`font-semibold ${
                            isActiveDay ? 'text-[#FF385C]' : 'text-[#181818]'
                          }`}
                        >
                          Day {day.dayNumber} · {day.weekday}, {day.dateLabel}
                        </span>
                        <span aria-hidden="true" className="text-black/25">·</span>
                        <span>{day.destinationLabel}</span>
                      </div>

                      <h3 className="mt-1 text-base sm:text-[17px] font-semibold text-[#181818] tracking-[-0.02em] leading-snug">
                        {day.title}
                      </h3>

                      {day.routeBadge && (
                        <p className="mt-0.5 text-xs text-[#6A6A6A] tabular-nums">
                          {day.routeBadge}
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="flex flex-col items-end gap-1 shrink-0 pt-0.5">
                    <span className="text-xs font-medium text-[#6A6A6A] tabular-nums whitespace-nowrap">
                      {completedCount}/{day.slots.length} done
                    </span>
                    <a
                      href={dayDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2 whitespace-nowrap py-0.5"
                    >
                      <span>Route</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Expanded Day Body */}
                {!isCollapsed && (
                  <div className="p-4 sm:p-6 space-y-6">
                    {/* Concise Day Meta & Stay Link (No Duplicate Day Carousel) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EBEBEB] text-xs text-[#717171]">
                      <span>{day.climateNote}</span>
                      {chapterStay && day.dayNumber < 9 && (
                        <a
                          href={buildAgodaStayUrl(chapterStay)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#222222] hover:text-[#FF385C] underline underline-offset-2"
                        >
                          <BedDouble className="w-3.5 h-3.5 text-[#FF385C]" aria-hidden="true" />
                          <span>{chapterStay.name} · Agoda</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {/* Chronological Stops (Flat, Whitespace-Separated — Zero Card-in-Card Nesting) */}
                    <div className="space-y-0">
                      {day.slots.map((slot, slotIdx) => {
                        const isDone = state.completedSlotIds.includes(slot.id);
                        const isHovered = hoveredSlotId === slot.id;
                        const hasNext =
                          slotIdx < day.slots.length - 1 ||
                          dayCustomActivities.length > 0;
                        const mapsUrl = buildGoogleMapsSlotUrl(
                          slot,
                          day.destinationLabel
                        );
                        const showFlightLink = isFlightSlot(slot);
                        const showStayLink = isStayCheckInSlot(slot) && Boolean(chapterStay);
                        const showKlookActivityLink =
                          !showFlightLink &&
                          !showStayLink &&
                          (isAirportOrCarTransferSlot(slot) ||
                            day.dayNumber === 2 ||
                            day.dayNumber === 3 ||
                            day.dayNumber === 4 ||
                            day.dayNumber === 5 ||
                            day.dayNumber === 7 ||
                            day.dayNumber === 8);

                        return (
                          <div
                            key={slot.id}
                            id={`slot-card-${slot.id}`}
                            onMouseEnter={() => {
                              setHoveredSlotId(slot.id);
                              if (!isActiveDay) onSelectDay(day.dayNumber);
                            }}
                            onMouseLeave={() => setHoveredSlotId(null)}
                            className="relative flex gap-3 sm:gap-4"
                          >
                            {/* Left Numbered Pin + Hairline Connector */}
                            <div className="flex flex-col items-center shrink-0 pt-0.5">
                              <span
                                className={`w-6 h-6 rounded-full text-[11px] font-semibold tabular-nums flex items-center justify-center transition-colors duration-150 ${
                                  isDone
                                    ? 'bg-[#008A05] text-white'
                                    : isHovered
                                    ? 'bg-[#FF385C] text-white'
                                    : 'bg-[#181818] text-white'
                                }`}
                              >
                                {isDone ? (
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  slotIdx + 1
                                )}
                              </span>
                              {hasNext && (
                                <span
                                  aria-hidden="true"
                                  className="w-px flex-1 bg-black/[0.08] my-2"
                                />
                              )}
                            </div>

                            {/* Flat Stop Content */}
                            <div className={`flex-1 min-w-0 ${hasNext ? 'pb-6' : 'pb-1'}`}>
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <p className="text-xs font-medium text-[#6A6A6A] tabular-nums">
                                    {slot.timeOfDay} · {slot.suggestedTime}
                                    {slot.placeCategory
                                      ? ` · ${slot.placeCategory}`
                                      : ''}
                                  </p>
                                  <h4
                                    className={`mt-1 text-sm sm:text-[15.5px] font-semibold tracking-[-0.015em] leading-snug ${
                                      isDone
                                        ? 'line-through text-[#6A6A6A]'
                                        : 'text-[#181818]'
                                    }`}
                                  >
                                    {slot.title}
                                  </h4>
                                </div>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleSlotComplete(slot.id);
                                  }}
                                  aria-pressed={isDone}
                                  aria-label={`Mark "${slot.title}" as ${
                                    isDone ? 'planned' : 'done'
                                  }`}
                                  className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.95] whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                                    isDone
                                      ? 'bg-[#EBF7EE] border-[#008A05]/25 text-[#008A05]'
                                      : 'bg-white border-black/[0.12] text-[#181818] hover:border-black/30 hover:bg-black/[0.02]'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{isDone ? 'Done' : 'Done?'}</span>
                                </button>
                              </div>

                              {/* Dynamic Embla Location Photo Carousel */}
                              {(() => {
                                const photoSpec = getSlotPhotoSpec(
                                  slot,
                                  day.destination
                                );
                                if (!photoSpec) return null;
                                return (
                                  <div className="mt-3">
                                    <ActivityCarousel
                                      spec={photoSpec}
                                      title={slot.placeName ?? slot.title}
                                      heightClass="h-44 sm:h-52"
                                      roundedClass="rounded-xl"
                                      compact
                                      maxPhotos={4}
                                    />
                                  </div>
                                );
                              })()}

                              <p className="mt-3 text-sm text-[#484848] leading-relaxed">
                                {slot.description}
                              </p>

                              {slot.coupleTip && (
                                <p className="mt-2 text-xs text-[#717171] leading-relaxed">
                                  <span className="font-semibold text-[#222222]">Tip: </span>
                                  {slot.coupleTip}
                                </p>
                              )}

                              {/* Single Deduplicated Action Link Row */}
                              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                                <a
                                  href={mapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 font-semibold text-[#222222] hover:text-[#FF385C] underline underline-offset-2 py-1"
                                >
                                  <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" aria-hidden="true" />
                                  <span>{slot.placeName ?? 'Google Maps'}</span>
                                  <ExternalLink className="w-3 h-3 text-[#717171] shrink-0" aria-hidden="true" />
                                </a>

                                {showFlightLink && (
                                  <a
                                    href={buildMakeMyTripFlightUrl(
                                      day.dayNumber === 6 ? 'domestic' : 'intl'
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2 py-1"
                                  >
                                    <Plane className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>MakeMyTrip</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  </a>
                                )}

                                {showStayLink && chapterStay && (
                                  <a
                                    href={buildAgodaStayUrl(chapterStay)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2 py-1"
                                  >
                                    <BedDouble className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>Agoda</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  </a>
                                )}

                                {showKlookActivityLink && (
                                  <a
                                    href={buildKlookActivityUrl(
                                      slot.placeName ?? slot.title,
                                      day.destinationLabel
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2 py-1"
                                  >
                                    <Ticket className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>Klook</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  </a>
                                )}
                              </div>

                              {/* Inter-stop Transit Connector */}
                              {slot.transitToNext && (
                                <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-mono text-[#717171]">
                                  <Car className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  <span>{slot.transitToNext}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Custom Added Stops */}
                      {dayCustomActivities.map((act, idx) => (
                        <div
                          key={act.id}
                          className="relative flex gap-3 sm:gap-4"
                        >
                          <div className="flex flex-col items-center shrink-0 pt-0.5">
                            <span className="w-7 h-7 rounded-full text-xs font-mono font-bold bg-[#FF385C] text-white flex items-center justify-center">
                              {day.slots.length + idx + 1}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 pb-4 pt-3 border-t border-[#EBEBEB] flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-mono text-[#FF385C] font-semibold">
                                {act.timeOfDay} · Custom Stop
                              </p>
                              <h4 className="mt-0.5 text-sm sm:text-base font-semibold text-[#222222]">
                                {act.title}
                              </h4>
                              <div className="mt-2.5">
                                <ActivityCarousel
                                  spec={{
                                    contextId: `slot:custom-${act.id}`,
                                    query: `${act.title} ${day.destinationLabel} Malaysia`,
                                    lat: day.mapCenter.lat,
                                    lng: day.mapCenter.lng,
                                    fallbackImages: [],
                                  }}
                                  title={act.title}
                                  heightClass="h-40 sm:h-44"
                                  roundedClass="rounded-xl"
                                  compact
                                  maxPhotos={4}
                                />
                              </div>
                              {act.note && (
                                <p className="mt-1.5 text-xs sm:text-sm text-[#484848]">
                                  {act.note}
                                </p>
                              )}
                              <p className="mt-1 font-mono text-xs text-[#717171] tabular-nums">
                                {act.costCoupleInr > 0
                                  ? `${formatINR(act.costCoupleInr)} for 2`
                                  : 'No added cost'}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
                                <a
                                  href={buildGoogleMapsPlaceUrl(
                                    act.title,
                                    day.destinationLabel
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 font-semibold text-[#222222] hover:text-[#FF385C] underline underline-offset-2"
                                >
                                  <MapPin className="w-3 h-3 text-[#FF385C]" aria-hidden="true" />
                                  <span>Google Maps</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                                <a
                                  href={buildKlookActivityUrl(
                                    act.title,
                                    day.destinationLabel
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2"
                                >
                                  <Ticket className="w-3 h-3" aria-hidden="true" />
                                  <span>Klook</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveCustomActivity(act.id);
                              }}
                              aria-label={`Remove "${act.title}"`}
                              className="p-2 text-[#717171] hover:text-[#C13515] rounded-lg hover:bg-[#FFF0F3] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Inline Add Place Control */}
                    <div className="pt-2">
                      {addingForDay === day.dayNumber ? (
                        <form
                          onSubmit={(e) => handleSubmitCustom(e, day.dayNumber)}
                          noValidate
                          onClick={(e) => e.stopPropagation()}
                          className="p-4 bg-[#F7F7F7] rounded-xl"
                        >
                          <h4 className="text-sm font-semibold text-[#222222]">
                            Add a stop to Day {day.dayNumber}
                          </h4>

                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-6">
                              <label
                                htmlFor={`custom-stop-title-${day.dayNumber}`}
                                className="block text-xs font-medium text-[#222222] mb-1"
                              >
                                Place or Activity
                              </label>
                              <input
                                id={`custom-stop-title-${day.dayNumber}`}
                                type="text"
                                value={customTitle}
                                onChange={(e) => {
                                  setCustomTitle(e.target.value);
                                  if (formError) setFormError('');
                                }}
                                placeholder="e.g. Vertigo Rooftop Bar"
                                className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-[#DDDDDD] rounded-lg text-[#222222] placeholder:text-[#717171]/70 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                              />
                            </div>

                            <div className="sm:col-span-3">
                              <label
                                htmlFor={`custom-stop-time-${day.dayNumber}`}
                                className="block text-xs font-medium text-[#222222] mb-1"
                              >
                                Time
                              </label>
                              <select
                                id={`custom-stop-time-${day.dayNumber}`}
                                value={customTime}
                                onChange={(e) =>
                                  setCustomTime(e.target.value as TimeOfDay)
                                }
                                className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-[#DDDDDD] rounded-lg text-[#222222] min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                              >
                                {TIME_OPTIONS.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="sm:col-span-3">
                              <label
                                htmlFor={`custom-stop-cost-${day.dayNumber}`}
                                className="block text-xs font-medium text-[#222222] mb-1"
                              >
                                Cost for 2 (Rs.)
                              </label>
                              <input
                                id={`custom-stop-cost-${day.dayNumber}`}
                                type="number"
                                inputMode="numeric"
                                min={0}
                                step={100}
                                value={customCost}
                                onChange={(e) => setCustomCost(e.target.value)}
                                placeholder="0"
                                className="w-full px-3 py-2 text-base sm:text-sm font-mono tabular-nums bg-white border border-[#DDDDDD] rounded-lg text-[#222222] placeholder:text-[#717171]/70 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                              />
                            </div>

                            <div className="sm:col-span-12">
                              <label
                                htmlFor={`custom-stop-note-${day.dayNumber}`}
                                className="block text-xs font-medium text-[#222222] mb-1"
                              >
                                Note (optional)
                              </label>
                              <input
                                id={`custom-stop-note-${day.dayNumber}`}
                                type="text"
                                value={customNote}
                                onChange={(e) => setCustomNote(e.target.value)}
                                placeholder="e.g. Reserve outdoor table ahead"
                                className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-[#DDDDDD] rounded-lg text-[#222222] placeholder:text-[#717171]/70 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                              />
                            </div>
                          </div>

                          {formError && (
                            <p
                              role="alert"
                              className="mt-2 text-xs font-medium text-[#C13515]"
                            >
                              {formError}
                            </p>
                          )}

                          <div className="mt-3.5 flex items-center gap-2.5">
                            <button
                              type="submit"
                              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors min-h-[44px] cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAddingForDay(null);
                                setFormError('');
                              }}
                              className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#717171] hover:text-[#222222] min-h-[44px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDay(day.dayNumber);
                            handleOpenAddForm(day.dayNumber);
                          }}
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#717171] hover:text-[#222222] bg-[#F7F7F7] hover:bg-[#EBEBEB]/60 rounded-xl transition-colors min-h-[44px] cursor-pointer"
                        >
                          <Plus className="w-4 h-4 text-[#FF385C]" aria-hidden="true" />
                          <span>Add stop to Day {day.dayNumber}</span>
                        </button>
                      )}
                    </div>

                    {/* Actionable Tickets & Day Choices Only (No Duplicate Free-Entry Cards) */}
                    {actionableExperiences.length > 0 && (
                      <div className="pt-5 border-t border-[#EBEBEB]">
                        <div className="mb-3">
                          <h4 className="text-sm font-semibold text-[#222222]">
                            {day.decisionGroup ? 'Choose Ticket Option' : 'Ticket Option'}
                          </h4>
                          {day.decisionPrompt && (
                            <p className="mt-0.5 text-xs text-[#717171]">
                              {day.decisionPrompt}
                            </p>
                          )}
                        </div>

                        <div
                          className={`grid grid-cols-1 ${
                            actionableExperiences.length > 1 ? 'sm:grid-cols-2' : ''
                          } gap-4`}
                        >
                          {actionableExperiences.map((exp) => {
                            const isDecisionOption = Boolean(
                              day.decisionGroup &&
                                exp.decisionGroup === day.decisionGroup
                            );
                            const isSelectedDecision =
                              isDecisionOption &&
                              day.decisionGroup &&
                              state.decisions[day.decisionGroup] === exp.id;
                            const isPetronas = exp.id === 'petronas';
                            const isIncluded = isDecisionOption
                              ? isSelectedDecision
                              : isPetronas
                              ? state.includePetronas
                              : true;

                            const coupleCost = getExperienceCoupleCost(exp);
                            const klookUrl = buildKlookExperienceUrl(exp);
                            const placeMapsUrl = buildGoogleMapsPlaceUrl(
                              exp.name.replace(/^COMBO:\s*/i, ''),
                              day.destinationLabel
                            );

                            return (
                              <div
                                key={exp.id}
                                className={`rounded-xl border overflow-hidden transition-colors flex flex-col justify-between ${
                                  isSelectedDecision ||
                                  (isPetronas && state.includePetronas)
                                    ? 'bg-[#FFF8F9] border-[#FF385C]'
                                    : 'bg-white border-[#EBEBEB]'
                                }`}
                              >
                                <div className="p-4">
                                  <div className="flex items-center justify-between gap-2 text-xs text-[#717171]">
                                    <span>{exp.category}</span>
                                    {exp.rating && (
                                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#222222] font-semibold">
                                        <Star
                                          className="w-3 h-3 fill-[#222222] text-[#222222]"
                                          aria-hidden="true"
                                        />
                                        {exp.rating.toFixed(1)} ({exp.reviewCount})
                                      </span>
                                    )}
                                  </div>

                                  <h5 className="mt-1 text-sm font-semibold text-[#222222] leading-snug">
                                    {exp.name}
                                  </h5>

                                  <p className="mt-1 text-xs text-[#717171] leading-relaxed">
                                    {exp.subtitle}
                                  </p>

                                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
                                    <a
                                      href={klookUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 font-semibold text-[#FF385C] hover:text-[#E31C5F] underline underline-offset-2 py-1"
                                    >
                                      <span>Book on Klook</span>
                                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                    </a>
                                    <a
                                      href={placeMapsUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 font-semibold text-[#222222] hover:text-[#FF385C] underline underline-offset-2 py-1"
                                    >
                                      <span>Google Maps</span>
                                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                    </a>
                                  </div>
                                </div>

                                <div className="px-4 pb-4 pt-3 border-t border-[#EBEBEB] flex items-end justify-between gap-2">
                                  <div>
                                    <p className="font-mono text-sm font-semibold text-[#222222] tabular-nums whitespace-nowrap">
                                      {formatINR(exp.priceInr)}
                                      <span className="text-[11px] font-normal text-[#717171] ml-1">
                                        {exp.pricingBasis === 'per_group'
                                          ? '/ 2 pax'
                                          : '/ pax'}
                                      </span>
                                    </p>
                                    <p className="text-[11px] text-[#717171] font-mono tabular-nums whitespace-nowrap">
                                      2 pax: {formatINR(coupleCost)}
                                    </p>
                                  </div>

                                  {isDecisionOption && day.decisionGroup && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onSelectDecision(
                                          day.decisionGroup!,
                                          exp.id
                                        );
                                      }}
                                      aria-pressed={Boolean(isSelectedDecision)}
                                      className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                                        isSelectedDecision
                                          ? 'bg-[#FF385C] text-white'
                                          : 'bg-white text-[#222222] border border-[#222222] hover:bg-[#F7F7F7]'
                                      }`}
                                    >
                                      {isSelectedDecision ? 'Selected' : 'Select'}
                                    </button>
                                  )}

                                  {isPetronas && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onTogglePetronas();
                                      }}
                                      aria-pressed={state.includePetronas}
                                      className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                                        isIncluded
                                          ? 'bg-[#FF385C] text-white'
                                          : 'bg-white text-[#222222] border border-[#222222] hover:bg-[#F7F7F7]'
                                      }`}
                                    >
                                      {isIncluded ? 'In Budget' : 'Include'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Right Sticky Google Map Column */}
        <aside
          aria-label="Interactive Google Map"
          className={`lg:col-span-5 lg:sticky lg:top-20 ${
            mobilePane === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <WanderlogRouteMap
            activeDay={activeDay}
            hoveredSlotId={hoveredSlotId}
            selectedStays={state.selectedStays}
            destinationFilter={destinationFilter}
            onSelectDay={onSelectDay}
            onJumpToDayList={handleJumpToDayList}
            onFocusSlot={handleFocusSlot}
            onNavigateStays={onNavigateStays}
          />
        </aside>
      </div>

      {/* Floating Mobile Map Button */}
      {workspaceInView && mobilePane === 'list' && (
        <button
          type="button"
          onClick={() => handleToggleMobilePane('map')}
          aria-label="Open Google Map"
          className="lg:hidden fixed bottom-[70px] right-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#222222] text-white text-xs font-semibold shadow-lg border border-white/15 min-h-[44px] cursor-pointer active:scale-[0.98] transition-transform"
        >
          <MapIcon className="w-4 h-4 text-[#FF385C]" aria-hidden="true" />
          <span>Map</span>
        </button>
      )}
    </section>
  );
}
