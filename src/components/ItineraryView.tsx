import { useState, type FormEvent } from 'react';
import {
  Car,
  Check,
  ChevronDown,
  ChevronRight,
  List,
  Map as MapIcon,
  MapPin,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { EXPERIENCES, ITINERARY_DAYS } from '../data/tripData';
import type {
  CustomActivity,
  DestinationId,
  TimeOfDay,
  TripState,
} from '../types/trip';
import { formatINR, getExperienceCoupleCost } from '../utils/budget';
import { ResilientImage } from './ResilientImage';
import { WanderlogRouteMap } from './WanderlogRouteMap';

interface ItineraryViewProps {
  state: TripState;
  destinationFilter: DestinationId | 'all';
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

  function handleJumpToDay(dayNumber: number) {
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
      setFormError('Please enter a place or activity name.');
      return;
    }
    const parsedCost = customCost.trim() === '' ? 0 : Number(customCost);
    if (Number.isNaN(parsedCost) || parsedCost < 0) {
      setFormError('Estimated couple cost must be 0 or a positive number in Rs.');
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

  return (
    <section
      id="itinerary-workspace"
      aria-label="Wanderlog-style itinerary planner and route map"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 scroll-mt-20"
    >
      {/* Wanderlog Outline Jump Strip + Mobile List/Map Toggle */}
      <div className="mb-6 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#222222] tracking-[-0.02em]">
              Itinerary
            </h2>
            <p className="text-xs sm:text-sm text-[#717171]">
              {filteredDays.length} {filteredDays.length === 1 ? 'day' : 'days'} mapped · Click any day or map pin to focus stops
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Mobile List vs Map Switch */}
            <div
              role="group"
              aria-label="Mobile view switch"
              className="flex lg:hidden items-center gap-1 p-1 bg-[#F7F7F7] border border-[#EBEBEB] rounded-lg"
            >
              <button
                type="button"
                onClick={() => setMobilePane('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md min-h-[36px] cursor-pointer ${
                  mobilePane === 'list'
                    ? 'bg-[#222222] text-white'
                    : 'text-[#717171]'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Itinerary</span>
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md min-h-[36px] cursor-pointer ${
                  mobilePane === 'map'
                    ? 'bg-[#222222] text-white'
                    : 'text-[#717171]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Route Map</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setCollapsedDays(
                  allExpanded ? filteredDays.map((d) => d.dayNumber) : []
                )
              }
              className={`px-3 py-2 text-xs font-semibold text-[#222222] bg-white hover:bg-[#F7F7F7] border border-[#DDDDDD] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer ${
                mobilePane === 'map' ? 'hidden lg:inline-flex' : 'inline-flex'
              }`}
            >
              {allExpanded ? 'Collapse All Days' : 'Expand All Days'}
            </button>
          </div>
        </div>

        {/* Horizontal Day Jump Pills (Wanderlog Outline Bar) */}
        <div
          aria-label="Jump to itinerary day"
          className="flex items-center gap-2 overflow-x-auto pb-1.5"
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
                onClick={() => handleJumpToDay(day.dayNumber)}
                aria-current={isSelected ? 'true' : undefined}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C] ${
                  isSelected
                    ? 'bg-[#222222] text-white border-[#222222]'
                    : 'bg-white text-[#222222] border-[#DDDDDD] hover:border-[#222222]'
                }`}
              >
                <span className="font-mono tabular-nums">
                  Day {day.dayNumber}
                </span>
                <span
                  className={isSelected ? 'text-white/80' : 'text-[#717171]'}
                >
                  {day.dateLabel}
                </span>
                {completedCount === day.slots.length && (
                  <Check
                    className={`w-3.5 h-3.5 ${
                      isSelected ? 'text-[#4ADE80]' : 'text-[#008A05]'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Wanderlog + Airbnb Split-Screen Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Scrollable Chronological Itinerary Column */}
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
            const dayExperiences = day.experienceIds
              .map((id) => EXPERIENCES[id])
              .filter(Boolean);

            return (
              <article
                key={day.dayNumber}
                id={`itinerary-day-${day.dayNumber}`}
                data-testid={`day-card-${day.dayNumber}`}
                onClick={() => {
                  if (!isActiveDay) onSelectDay(day.dayNumber);
                }}
                className={`scroll-mt-24 bg-white rounded-2xl border transition-shadow duration-200 overflow-hidden ${
                  isActiveDay
                    ? 'border-[#222222]/30 shadow-[0_6px_18px_rgba(0,0,0,0.06)]'
                    : 'border-[#EBEBEB] hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)]'
                }`}
              >
                {/* Wanderlog Day Accordion Header */}
                <div className="px-5 sm:px-6 py-4 flex items-start justify-between gap-4 border-b border-[#EBEBEB] bg-white">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDay(day.dayNumber);
                      toggleDayCollapse(day.dayNumber);
                    }}
                    aria-expanded={!isCollapsed}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#FF385C] rounded-md"
                  >
                    <span className="mt-0.5 w-7 h-7 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] flex items-center justify-center shrink-0 text-[#222222] group-hover:border-[#222222] transition-colors">
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#717171]">
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            isActiveDay ? 'text-[#FF385C]' : 'text-[#222222]'
                          }`}
                        >
                          Day {day.dayNumber} · {day.weekday}, {day.dateLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{day.destinationLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{day.climateNote}</span>
                      </div>

                      <h3 className="mt-1 text-base sm:text-lg font-semibold text-[#222222] tracking-[-0.015em] leading-snug">
                        {day.title}
                      </h3>

                      {day.routeBadge && (
                        <p className="mt-1 text-xs font-mono text-[#FF385C] font-medium">
                          {day.routeBadge}
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0 pt-1">
                    <span className="font-mono text-xs text-[#717171] tabular-nums whitespace-nowrap">
                      {completedCount}/{day.slots.length} done
                    </span>
                  </div>
                </div>

                {/* Expanded Day Body */}
                {!isCollapsed && (
                  <div className="p-5 sm:p-6 space-y-6">
                    {/* Compact Destination Photo Strip & Overview */}
                    <div className="flex flex-col sm:flex-row gap-4 items-stretch">
                      <div className="sm:w-44 h-32 sm:h-auto rounded-xl overflow-hidden shrink-0 border border-[#EBEBEB]">
                        <ResilientImage
                          src={day.heroImage}
                          alt={day.heroAlt}
                          fallbackTitle={day.destinationLabel}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col justify-between py-0.5">
                        <p className="text-sm text-[#484848] leading-relaxed">
                          {day.summary}
                        </p>
                        <p className="mt-2 text-xs text-[#717171]">
                          {day.paceNote}
                        </p>
                      </div>
                    </div>

                    {/* Numbered Wanderlog Stop Cards */}
                    <div className="space-y-0">
                      {day.slots.map((slot, slotIdx) => {
                        const isDone = state.completedSlotIds.includes(slot.id);
                        const isHovered = hoveredSlotId === slot.id;
                        const hasNext =
                          slotIdx < day.slots.length - 1 ||
                          dayCustomActivities.length > 0;

                        return (
                          <div
                            key={slot.id}
                            id={`slot-card-${slot.id}`}
                            onMouseEnter={() => {
                              setHoveredSlotId(slot.id);
                              if (!isActiveDay) onSelectDay(day.dayNumber);
                            }}
                            onMouseLeave={() => setHoveredSlotId(null)}
                            className="relative flex gap-3.5 sm:gap-4"
                          >
                            {/* Left Numbered Pin Column + Dotted Connector */}
                            <div className="flex flex-col items-center shrink-0">
                              <span
                                className={`w-7 h-7 rounded-full text-xs font-mono font-bold flex items-center justify-center transition-colors ${
                                  isDone
                                    ? 'bg-[#008A05] text-white'
                                    : isHovered
                                    ? 'bg-[#FF385C] text-white'
                                    : 'bg-[#222222] text-white'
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
                                  className="w-px flex-1 border-l border-dashed border-[#DDDDDD] my-1.5"
                                />
                              )}
                            </div>

                            {/* Stop Card Content */}
                            <div className="flex-1 min-w-0 pb-5">
                              <div
                                className={`rounded-xl p-4 border transition-colors ${
                                  isHovered
                                    ? 'bg-[#FFF8F9]/60 border-[#FF385C]/40'
                                    : 'bg-[#F7F7F7]/65 border-[#EBEBEB] hover:bg-white hover:border-[#DDDDDD]'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="text-xs text-[#717171] font-mono tabular-nums">
                                      {slot.timeOfDay} · {slot.suggestedTime}
                                      {slot.placeCategory
                                        ? ` · ${slot.placeCategory}`
                                        : ''}
                                    </p>
                                    <h4
                                      className={`mt-1 text-sm sm:text-base font-semibold leading-snug ${
                                        isDone
                                          ? 'line-through text-[#717171]'
                                          : 'text-[#222222]'
                                      }`}
                                    >
                                      {slot.title}
                                    </h4>
                                    {slot.placeName && (
                                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#717171]">
                                        <MapPin
                                          className="w-3 h-3 text-[#FF385C] shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span>{slot.placeName}</span>
                                      </p>
                                    )}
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
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                                      isDone
                                        ? 'bg-[#EBF7EE] border-[#008A05]/30 text-[#008A05]'
                                        : 'bg-white border-[#DDDDDD] text-[#222222] hover:border-[#222222]'
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{isDone ? 'Done' : 'Mark Done'}</span>
                                  </button>
                                </div>

                                <p className="mt-2 text-xs sm:text-sm text-[#484848] leading-relaxed">
                                  {slot.description}
                                </p>

                                {slot.coupleTip && (
                                  <p className="mt-2.5 text-xs text-[#484848] bg-white px-3 py-2 rounded-lg border border-[#EBEBEB]">
                                    <span className="font-semibold text-[#FF385C]">
                                      {slot.isImprovised
                                        ? 'AlshuKL Tip: '
                                        : 'Pacing Tip: '}
                                    </span>
                                    {slot.coupleTip}
                                  </p>
                                )}
                              </div>

                              {/* Inter-stop Wanderlog Transit Time Connector */}
                              {slot.transitToNext && (
                                <div className="mt-2 ml-1 inline-flex items-center gap-1.5 text-[11px] font-mono text-[#717171]">
                                  <Car className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  <span>{slot.transitToNext}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Custom Added Couple Stops for This Day */}
                      {dayCustomActivities.map((act, idx) => (
                        <div
                          key={act.id}
                          className="relative flex gap-3.5 sm:gap-4"
                        >
                          <div className="flex flex-col items-center shrink-0">
                            <span className="w-7 h-7 rounded-full text-xs font-mono font-bold bg-[#FF385C] text-white flex items-center justify-center">
                              {day.slots.length + idx + 1}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 pb-4">
                            <div className="rounded-xl p-4 bg-[#FFF8F9] border border-[#FF385C]/30 flex items-start justify-between gap-3">
                              <div>
                                <p className="text-xs font-mono text-[#FF385C] font-semibold">
                                  {act.timeOfDay} · Custom Couple Stop
                                </p>
                                <h4 className="mt-0.5 text-sm sm:text-base font-semibold text-[#222222]">
                                  {act.title}
                                </h4>
                                {act.note && (
                                  <p className="mt-1 text-xs sm:text-sm text-[#484848]">
                                    {act.note}
                                  </p>
                                )}
                                <p className="mt-1 font-mono text-xs text-[#717171] tabular-nums">
                                  {act.costCoupleInr > 0
                                    ? `${formatINR(act.costCoupleInr)} for couple`
                                    : 'No added ticket cost'}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveCustomActivity(act.id);
                                }}
                                aria-label={`Remove custom stop "${act.title}"`}
                                className="p-2 text-[#717171] hover:text-[#C13515] rounded-lg hover:bg-white transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Inline Wanderlog "Add a place" Control */}
                    <div className="pt-1">
                      {addingForDay === day.dayNumber ? (
                        <form
                          onSubmit={(e) => handleSubmitCustom(e, day.dayNumber)}
                          noValidate
                          onClick={(e) => e.stopPropagation()}
                          className="p-4 bg-[#F7F7F7] border border-[#DDDDDD] rounded-xl"
                        >
                          <h4 className="text-sm font-semibold text-[#222222]">
                            Add a place or stop to Day {day.dayNumber}
                          </h4>
                          <p className="mt-0.5 text-xs text-[#717171]">
                            Add a cafe, rooftop bar, or detour—costs sync live to your couple budget.
                          </p>

                          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-6">
                              <label
                                htmlFor={`custom-stop-title-${day.dayNumber}`}
                                className="block text-xs font-medium text-[#222222] mb-1"
                              >
                                Place or Activity Name
                              </label>
                              <input
                                id={`custom-stop-title-${day.dayNumber}`}
                                type="text"
                                value={customTitle}
                                onChange={(e) => {
                                  setCustomTitle(e.target.value);
                                  if (formError) setFormError('');
                                }}
                                placeholder="e.g. Vertigo Banyan Tree Sunset Drinks"
                                className="w-full px-3 py-2 text-sm bg-white border border-[#DDDDDD] rounded-lg text-[#222222] placeholder:text-[#717171]/70 focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                              />
                            </div>

                            <div className="sm:col-span-3">
                              <label
                                htmlFor={`custom-stop-time-${day.dayNumber}`}
                                className="block text-xs font-medium text-[#222222] mb-1"
                              >
                                Time of Day
                              </label>
                              <select
                                id={`custom-stop-time-${day.dayNumber}`}
                                value={customTime}
                                onChange={(e) =>
                                  setCustomTime(e.target.value as TimeOfDay)
                                }
                                className="w-full px-3 py-2 text-sm bg-white border border-[#DDDDDD] rounded-lg text-[#222222] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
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
                                Couple Cost (Rs.)
                              </label>
                              <input
                                id={`custom-stop-cost-${day.dayNumber}`}
                                type="number"
                                min={0}
                                step={100}
                                value={customCost}
                                onChange={(e) => setCustomCost(e.target.value)}
                                placeholder="0"
                                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#DDDDDD] rounded-lg text-[#222222] placeholder:text-[#717171]/70 focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                              />
                            </div>

                            <div className="sm:col-span-12">
                              <label
                                htmlFor={`custom-stop-note-${day.dayNumber}`}
                                className="block text-xs font-medium text-[#222222] mb-1"
                              >
                                Quick Note (optional)
                              </label>
                              <input
                                id={`custom-stop-note-${day.dayNumber}`}
                                type="text"
                                value={customNote}
                                onChange={(e) => setCustomNote(e.target.value)}
                                placeholder="e.g. Reserve outdoor balcony table 1 week ahead"
                                className="w-full px-3 py-2 text-sm bg-white border border-[#DDDDDD] rounded-lg text-[#222222] placeholder:text-[#717171]/70 focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                              />
                            </div>
                          </div>

                          {formError && (
                            <p
                              role="alert"
                              className="mt-2.5 text-xs font-medium text-[#C13515]"
                            >
                              {formError}
                            </p>
                          )}

                          <div className="mt-3.5 flex items-center gap-2.5">
                            <button
                              type="submit"
                              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors min-h-[40px] cursor-pointer"
                            >
                              Save Stop
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAddingForDay(null);
                                setFormError('');
                              }}
                              className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#717171] hover:text-[#222222] min-h-[40px] cursor-pointer"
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
                          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#717171] hover:text-[#222222] bg-[#F7F7F7] hover:bg-[#F0F0F0] border border-dashed border-[#DDDDDD] rounded-xl transition-colors min-h-[42px] cursor-pointer"
                        >
                          <Plus className="w-4 h-4 text-[#FF385C]" aria-hidden="true" />
                          <span>Add a place to Day {day.dayNumber}</span>
                        </button>
                      )}
                    </div>

                    {/* Interactive Experiences & Decisions for This Day */}
                    {dayExperiences.length > 0 && (
                      <div className="pt-5 border-t border-[#EBEBEB]">
                        <div className="mb-3.5">
                          <h4 className="text-sm font-semibold text-[#222222]">
                            {day.decisionGroup
                              ? 'Experiences & Couple Choice'
                              : 'Featured Tickets & Stops'}
                          </h4>
                          {day.decisionPrompt && (
                            <p className="mt-0.5 text-xs text-[#717171]">
                              {day.decisionPrompt}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {dayExperiences.map((exp) => {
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

                            return (
                              <div
                                key={exp.id}
                                className={`p-4 rounded-xl border transition-colors flex flex-col justify-between ${
                                  isSelectedDecision ||
                                  (isPetronas && state.includePetronas)
                                    ? 'bg-[#FFF8F9] border-[#FF385C]'
                                    : 'bg-white border-[#EBEBEB] hover:border-[#DDDDDD]'
                                }`}
                              >
                                <div>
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

                                  <h5 className="mt-1.5 text-sm font-semibold text-[#222222] leading-snug">
                                    {exp.name}
                                  </h5>

                                  <p className="mt-1 text-xs text-[#717171] leading-relaxed">
                                    {exp.subtitle}
                                  </p>
                                </div>

                                <div className="mt-4 pt-3 border-t border-[#EBEBEB] flex items-end justify-between gap-2">
                                  <div>
                                    {exp.pricingBasis === 'free' ? (
                                      <p className="font-mono text-xs sm:text-sm font-semibold text-[#222222]">
                                        Free Entry
                                      </p>
                                    ) : (
                                      <>
                                        <p className="font-mono text-sm font-semibold text-[#222222] tabular-nums whitespace-nowrap">
                                          {formatINR(exp.priceInr)}
                                          <span className="text-[11px] font-normal text-[#717171] ml-1">
                                            {exp.pricingBasis === 'per_group'
                                              ? '/ couple'
                                              : '/ pax'}
                                          </span>
                                        </p>
                                        <p className="text-[11px] text-[#717171] font-mono tabular-nums whitespace-nowrap">
                                          Couple: {formatINR(coupleCost)}
                                        </p>
                                      </>
                                    )}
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
                                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                                        isSelectedDecision
                                          ? 'bg-[#FF385C] text-white'
                                          : 'bg-white text-[#222222] border border-[#222222] hover:bg-[#F7F7F7]'
                                      }`}
                                    >
                                      {isSelectedDecision
                                        ? 'Selected'
                                        : 'Choose Option'}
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
                                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF385C] ${
                                        isIncluded
                                          ? 'bg-[#FF385C] text-white'
                                          : 'bg-white text-[#222222] border border-[#222222] hover:bg-[#F7F7F7]'
                                      }`}
                                    >
                                      {isIncluded
                                        ? 'In Budget'
                                        : 'Include Ticket'}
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

        {/* Right Sticky Wanderlog + Airbnb Route Map Column */}
        <aside
          aria-label="Interactive Malaysia route map"
          className={`lg:col-span-5 lg:sticky lg:top-20 ${
            mobilePane === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <WanderlogRouteMap
            activeDay={activeDay}
            hoveredSlotId={hoveredSlotId}
            selectedStays={state.selectedStays}
            destinationFilter={destinationFilter}
            onSelectDay={handleJumpToDay}
            onFocusSlot={handleFocusSlot}
            onNavigateStays={onNavigateStays}
          />
        </aside>
      </div>
    </section>
  );
}
