import { useState, type FormEvent } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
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
}: ItineraryViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customTime, setCustomTime] = useState<TimeOfDay>('Evening');
  const [customNote, setCustomNote] = useState('');
  const [customCost, setCustomCost] = useState('');
  const [formError, setFormError] = useState('');

  const filteredDays =
    destinationFilter === 'all'
      ? ITINERARY_DAYS
      : ITINERARY_DAYS.filter((d) => d.destination === destinationFilter);

  const activeDay =
    filteredDays.find((d) => d.dayNumber === state.selectedDay) ?? filteredDays[0];

  const activeIndex = filteredDays.findIndex(
    (d) => d.dayNumber === activeDay.dayNumber
  );

  const dayCustomActivities = state.customActivities.filter(
    (a) => a.dayNumber === activeDay.dayNumber
  );

  const dayExperiences = activeDay.experienceIds
    .map((id) => EXPERIENCES[id])
    .filter(Boolean);

  function handleSubmitCustom(e: FormEvent) {
    e.preventDefault();
    const trimmed = customTitle.trim();
    if (!trimmed) {
      setFormError('Please enter a title for your custom couple stop.');
      return;
    }
    const parsedCost = customCost.trim() === '' ? 0 : Number(customCost);
    if (Number.isNaN(parsedCost) || parsedCost < 0) {
      setFormError('Estimated couple cost must be 0 or a positive number in Rs.');
      return;
    }

    onAddCustomActivity({
      dayNumber: activeDay.dayNumber,
      timeOfDay: customTime,
      title: trimmed,
      note: customNote.trim(),
      costCoupleInr: Math.round(parsedCost),
    });

    setCustomTitle('');
    setCustomNote('');
    setCustomCost('');
    setFormError('');
    setShowAddForm(false);
  }

  return (
    <section
      id="itinerary-workspace"
      aria-label="Day by day itinerary planner"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Day Index Rail (Desktop) + Horizontal Scroller (Mobile) */}
        <aside
          aria-label="Itinerary days"
          className="lg:col-span-4 lg:sticky lg:top-20"
        >
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-display text-lg font-semibold text-slate-950">
              Trip Schedule
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {filteredDays.length} {filteredDays.length === 1 ? 'Day' : 'Days'} shown
            </span>
          </div>

          <div className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
            {filteredDays.map((day) => {
              const isSelected = day.dayNumber === activeDay.dayNumber;
              const completedCount = day.slots.filter((s) =>
                state.completedSlotIds.includes(s.id)
              ).length;
              const allDone = completedCount === day.slots.length;

              return (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => onSelectDay(day.dayNumber)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`text-left px-4 py-3 rounded-lg border transition-colors shrink-0 w-[230px] lg:w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                    isSelected
                      ? 'bg-white border-emerald-700 shadow-xs'
                      : 'bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        isSelected ? 'text-emerald-800' : 'text-slate-600'
                      }`}
                    >
                      Day {day.dayNumber} · {day.dateLabel}
                    </span>
                    <span className="text-slate-500 truncate">
                      {day.destinationLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-900 line-clamp-1">
                    {day.title}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                    <span>{day.paceNote}</span>
                    {allDone ? (
                      <span className="font-mono text-emerald-700 font-medium">
                        Done
                      </span>
                    ) : completedCount > 0 ? (
                      <span className="font-mono tabular-nums text-slate-600">
                        {completedCount}/{day.slots.length}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Primary Day Dossier Canvas */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {/* Day Photographic Header */}
          <div className="relative h-52 sm:h-64 w-full overflow-hidden">
            <ResilientImage
              src={activeDay.heroImage}
              alt={activeDay.heroAlt}
              fallbackTitle={activeDay.destinationLabel}
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent"
            />
            <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 text-white">
              <p className="text-xs font-mono text-slate-200 tracking-wide">
                Day {activeDay.dayNumber} <span aria-hidden="true">·</span>{' '}
                {activeDay.weekday}, {activeDay.dateLabel}, 2026{' '}
                <span aria-hidden="true">·</span> {activeDay.destinationLabel}
              </p>
              <h2
                className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-snug"
                style={{ textWrap: 'balance' }}
              >
                {activeDay.title}
              </h2>
              {activeDay.routeBadge && (
                <p className="mt-1 text-xs sm:text-sm font-mono text-emerald-200">
                  {activeDay.routeBadge}
                </p>
              )}
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {/* Quiet Editorial Metadata Strip (Zero Pills) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200 text-xs sm:text-sm text-slate-600">
              <p className="leading-relaxed text-slate-700 max-w-2xl">
                {activeDay.summary}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{activeDay.climateNote}</span>
                <span aria-hidden="true">·</span>
                <span>{activeDay.paceNote}</span>
              </div>
            </div>

            {/* Morning / Afternoon / Evening Timeline */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-950">
                  Daily Flow
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-800 hover:text-emerald-950 bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showAddForm ? 'Close Form' : 'Add Couple Stop'}</span>
                </button>
              </div>

              {/* Inline Add Custom Couple Activity Form */}
              {showAddForm && (
                <form
                  onSubmit={handleSubmitCustom}
                  noValidate
                  className="mb-6 p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <h4 className="text-sm font-semibold text-slate-950">
                    Add a custom stop to Day {activeDay.dayNumber}
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Personalize your itinerary with a cafe, sunset bar, or detour—costs sync to your live budget.
                  </p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-6">
                      <label
                        htmlFor="custom-stop-title"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Activity or Place Name
                      </label>
                      <input
                        id="custom-stop-title"
                        type="text"
                        value={customTitle}
                        onChange={(e) => {
                          setCustomTitle(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="e.g. Vertigo Banyan Tree Sunset Drinks"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-700"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor="custom-stop-time"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Time of Day
                      </label>
                      <select
                        id="custom-stop-time"
                        value={customTime}
                        onChange={(e) => setCustomTime(e.target.value as TimeOfDay)}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-700"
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
                        htmlFor="custom-stop-cost"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Couple Cost (Rs.)
                      </label>
                      <input
                        id="custom-stop-cost"
                        type="number"
                        min={0}
                        step={100}
                        value={customCost}
                        onChange={(e) => setCustomCost(e.target.value)}
                        placeholder="0"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-700"
                      />
                    </div>

                    <div className="sm:col-span-12">
                      <label
                        htmlFor="custom-stop-note"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Quick Note (optional)
                      </label>
                      <input
                        id="custom-stop-note"
                        type="text"
                        value={customNote}
                        onChange={(e) => setCustomNote(e.target.value)}
                        placeholder="e.g. Reserve outdoor balcony table 1 week ahead"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-emerald-700"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="mt-3 text-xs font-medium text-red-700"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors min-h-[40px] cursor-pointer"
                    >
                      Save Stop
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false);
                        setFormError('');
                      }}
                      className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 min-h-[40px] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Schedule Slots List */}
              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {activeDay.slots.map((slot) => {
                  const isDone = state.completedSlotIds.includes(slot.id);
                  return (
                    <div
                      key={slot.id}
                      className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start"
                    >
                      <div className="sm:col-span-3 flex sm:flex-col items-baseline sm:items-start justify-between gap-1">
                        <span className="text-xs font-semibold text-slate-900">
                          {slot.timeOfDay}
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          {slot.suggestedTime}
                        </span>
                      </div>

                      <div className="sm:col-span-9">
                        <div className="flex items-start justify-between gap-4">
                          <h4
                            className={`text-base font-semibold leading-snug ${
                              isDone
                                ? 'line-through text-slate-400'
                                : 'text-slate-950'
                            }`}
                          >
                            {slot.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onToggleSlotComplete(slot.id)}
                            aria-pressed={isDone}
                            aria-label={`Mark "${slot.title}" as ${
                              isDone ? 'planned' : 'done'
                            }`}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                              isDone
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isDone ? 'Done' : 'Mark Done'}</span>
                          </button>
                        </div>

                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                          {slot.description}
                        </p>

                        {slot.coupleTip && (
                          <p className="mt-2.5 text-xs sm:text-sm text-slate-700 bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-200/80">
                            <span className="font-semibold text-emerald-800">
                              {slot.isImprovised ? 'AlshuKL Tip: ' : 'Pacing Tip: '}
                            </span>
                            {slot.coupleTip}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* User's Custom Added Stops for this Day */}
                {dayCustomActivities.map((act) => (
                  <div
                    key={act.id}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start bg-emerald-50/25 px-3 -mx-3 rounded-md"
                  >
                    <div className="sm:col-span-3 flex sm:flex-col items-baseline sm:items-start justify-between gap-1">
                      <span className="text-xs font-semibold text-emerald-900">
                        {act.timeOfDay}
                      </span>
                      <span className="text-xs text-emerald-700">
                        Custom Stop
                      </span>
                    </div>

                    <div className="sm:col-span-9 flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-base font-semibold text-slate-950">
                          {act.title}
                        </h4>
                        {act.note && (
                          <p className="mt-1 text-sm text-slate-600">
                            {act.note}
                          </p>
                        )}
                        <p className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
                          {act.costCoupleInr > 0
                            ? `${formatINR(act.costCoupleInr)} for couple`
                            : 'No added ticket cost'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveCustomActivity(act.id)}
                        aria-label={`Remove custom stop "${act.title}"`}
                        className="p-2 text-slate-500 hover:text-red-700 rounded-md hover:bg-red-50 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bookable Experiences & Interactive Couple Decisions for This Day */}
            {dayExperiences.length > 0 && (
              <div className="mt-8">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-950">
                    {activeDay.decisionGroup
                      ? 'Experiences & Couple Choice'
                      : 'Featured Tickets & Stops'}
                  </h3>
                  {activeDay.decisionPrompt && (
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      {activeDay.decisionPrompt}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dayExperiences.map((exp) => {
                    const isDecisionOption = Boolean(
                      activeDay.decisionGroup &&
                        exp.decisionGroup === activeDay.decisionGroup
                    );
                    const isSelectedDecision =
                      isDecisionOption &&
                      activeDay.decisionGroup &&
                      state.decisions[activeDay.decisionGroup] === exp.id;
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
                        className={`p-4 sm:p-5 rounded-lg border transition-colors flex flex-col justify-between ${
                          isSelectedDecision || (isPetronas && state.includePetronas)
                            ? 'bg-emerald-50/40 border-emerald-700'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                            <span>{exp.category}</span>
                            {exp.rating && (
                              <span className="font-mono tabular-nums text-amber-700 font-medium">
                                {exp.rating.toFixed(1)} ({exp.reviewCount})
                              </span>
                            )}
                          </div>

                          <h4 className="mt-1.5 text-sm sm:text-base font-semibold text-slate-950 leading-snug">
                            {exp.name}
                          </h4>

                          <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {exp.subtitle}
                          </p>

                          {exp.notes && (
                            <p className="mt-2 text-xs text-slate-500">
                              {exp.notes}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-end justify-between gap-3">
                          <div>
                            {exp.pricingBasis === 'free' ? (
                              <p className="font-mono text-sm font-semibold text-slate-900">
                                Free Entry
                              </p>
                            ) : (
                              <>
                                <p className="font-mono text-sm sm:text-base font-semibold text-slate-950 tabular-nums whitespace-nowrap">
                                  {formatINR(exp.priceInr)}
                                  <span className="text-xs font-normal text-slate-500 ml-1">
                                    {exp.pricingBasis === 'per_group'
                                      ? '/ couple'
                                      : '/ pax'}
                                  </span>
                                </p>
                                <p className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                                  Couple: {formatINR(coupleCost)}
                                  {exp.bookedCount ? ` · ${exp.bookedCount}` : ''}
                                </p>
                              </>
                            )}
                          </div>

                          {isDecisionOption && activeDay.decisionGroup && (
                            <button
                              type="button"
                              onClick={() =>
                                onSelectDecision(activeDay.decisionGroup!, exp.id)
                              }
                              aria-pressed={Boolean(isSelectedDecision)}
                              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                                isSelectedDecision
                                  ? 'bg-emerald-800 text-white'
                                  : 'bg-white text-slate-700 border border-slate-300 hover:border-slate-400 hover:text-slate-950'
                              }`}
                            >
                              {isSelectedDecision ? 'Selected' : 'Choose Option'}
                            </button>
                          )}

                          {isPetronas && (
                            <button
                              type="button"
                              onClick={onTogglePetronas}
                              aria-pressed={state.includePetronas}
                              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                                isIncluded
                                  ? 'bg-emerald-800 text-white'
                                  : 'bg-white text-slate-700 border border-slate-300 hover:border-slate-400'
                              }`}
                            >
                              {isIncluded ? 'In Budget' : 'Include Ticket'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Prices and availability may change closer to December 2026.
                </p>
              </div>
            )}

            {/* Day-to-Day Footer Navigation */}
            <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={activeIndex <= 0}
                onClick={() => {
                  if (activeIndex > 0) {
                    onSelectDay(filteredDays[activeIndex - 1].dayNumber);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed min-h-[40px] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous Day</span>
              </button>

              <span className="font-mono text-xs text-slate-500 tabular-nums">
                Day {activeDay.dayNumber} of 9
              </span>

              <button
                type="button"
                disabled={activeIndex >= filteredDays.length - 1}
                onClick={() => {
                  if (activeIndex < filteredDays.length - 1) {
                    onSelectDay(filteredDays[activeIndex + 1].dayNumber);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed min-h-[40px] cursor-pointer"
              >
                <span>Next Day</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
