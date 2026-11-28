import { useState, type FormEvent } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { TRAVEL_TIPS } from '../data/tripData';
import type { MalaysiaWeatherState } from '../hooks/useMalaysiaWeather';
import type { ChecklistItem, TripState } from '../types/trip';
import { WeatherPackingSummary } from './WeatherPackingSummary';

interface NotesChecklistViewProps {
  state: TripState;
  weather: MalaysiaWeatherState;
  onToggleChecklistItem: (id: string) => void;
  onAddChecklistItem: (
    category: ChecklistItem['category'],
    label: string,
    detail: string
  ) => void;
  onRemoveChecklistItem: (id: string) => void;
  onUpdateNotes: (notes: string) => void;
}

const CATEGORIES: ChecklistItem['category'][] = [
  'Bookings & Entry',
  'Three-Climate Packing',
  'Couple Essentials',
];

export function NotesChecklistView({
  state,
  weather,
  onToggleChecklistItem,
  onAddChecklistItem,
  onRemoveChecklistItem,
  onUpdateNotes,
}: NotesChecklistViewProps) {
  const [newLabel, setNewLabel] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newCategory, setNewCategory] =
    useState<ChecklistItem['category']>('Couple Essentials');
  const [error, setError] = useState('');

  const checkedCount = state.checklist.filter((c) => c.checked).length;
  const totalCount = state.checklist.length;
  const pct = totalCount === 0 ? 0 : Math.round((checkedCount / totalCount) * 100);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const trimmed = newLabel.trim();
    if (!trimmed) {
      setError('Enter a checklist item name before adding.');
      return;
    }
    onAddChecklistItem(newCategory, trimmed, newDetail.trim());
    setNewLabel('');
    setNewDetail('');
    setError('');
  }

  return (
    <section
      aria-label="Travel tips, packing checklist, and couple notes"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10 sm:space-y-12"
    >
      {/* Curated Travel Tips Grid */}
      <div>
        <div className="pb-5 border-b border-[#EBEBEB]">
          <p className="text-xs font-semibold text-[#FF385C]">
            Malaysia Field Guidance
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#222222] tracking-tight">
            Essential Travel Tips &amp; Pacing Notes
          </h2>
          <p className="mt-1.5 text-sm text-[#717171] max-w-2xl">
            Key timing advice from your mapped plan alongside couple-focused improvisations
            for smooth December travel across city, mountain, and coast.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TRAVEL_TIPS.map((tip, index) => (
            <div
              key={tip.id}
              className="bg-white border border-[#EBEBEB] rounded-2xl p-5 sm:p-6 flex flex-col justify-between hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)] transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#717171]">
                  <span className="font-mono tabular-nums text-[#FF385C] font-semibold">
                    0{index + 1}. {tip.appliesTo}
                  </span>
                  <span>{tip.source}</span>
                </div>
                <h3 className="mt-2.5 text-base font-semibold text-[#222222] leading-snug">
                  {tip.title}
                </h3>
                <p className="mt-2 text-sm text-[#484848] leading-relaxed">
                  {tip.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Weather & December Packing Summary */}
      <WeatherPackingSummary
        weather={weather}
        checklist={state.checklist}
        onAddChecklistItem={onAddChecklistItem}
      />

      {/* Checklist + Shared Couple Notes Two-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Interactive Pre-Trip & Packing Checklist */}
        <div className="lg:col-span-7 bg-white border border-[#EBEBEB] rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-[#EBEBEB]">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#222222]">
                Pre-Trip &amp; Three-Climate Checklist
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm text-[#717171]">
                Track bookings, 18°C Genting layers, and beach essentials.
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#FF385C] tabular-nums">
              {checkedCount} / {totalCount} ({pct}%)
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 h-2 w-full bg-[#F7F7F7] rounded-full overflow-hidden">
            <div
              style={{ width: `${pct}%` }}
              className="h-full bg-[#FF385C] transition-all duration-200"
            />
          </div>

          {/* Categorized Checklist Items */}
          <div className="mt-6 space-y-6">
            {CATEGORIES.map((category) => {
              const items = state.checklist.filter((c) => c.category === category);
              if (items.length === 0) return null;
              return (
                <div key={category}>
                  <h4 className="text-xs font-semibold text-[#717171] mb-2.5">
                    {category}
                  </h4>
                  <ul className="divide-y divide-[#EBEBEB] border-t border-b border-[#EBEBEB]">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleChecklistItem(item.id)}
                          aria-pressed={item.checked}
                          className="flex items-start gap-3 text-left flex-1 min-h-[44px] py-1 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#FF385C] rounded-sm"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              item.checked
                                ? 'bg-[#222222] border-[#222222] text-white'
                                : 'bg-white border-[#B0B0B0] group-hover:border-[#222222]'
                            }`}
                          >
                            {item.checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span>
                            <span
                              className={`block text-sm font-medium ${
                                item.checked
                                  ? 'line-through text-[#717171]'
                                  : 'text-[#222222]'
                              }`}
                            >
                              {item.label}
                            </span>
                            {item.detail && (
                              <span className="block text-xs text-[#717171] mt-0.5">
                                {item.detail}
                              </span>
                            )}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveChecklistItem(item.id)}
                          aria-label={`Remove "${item.label}" from checklist`}
                          className="p-2 text-[#717171] hover:text-[#C13515] rounded-lg hover:bg-[#FFF0F3] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Add New Checklist Item Form */}
          <form
            onSubmit={handleAdd}
            noValidate
            className="mt-6 pt-5 border-t border-[#EBEBEB]"
          >
            <h4 className="text-xs font-semibold text-[#222222] mb-3">
              Add Packing or Booking Task
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5">
                <label htmlFor="checklist-label" className="sr-only">
                  Checklist item
                </label>
                <input
                  id="checklist-label"
                  type="text"
                  value={newLabel}
                  onChange={(e) => {
                    setNewLabel(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g. Polarized sunglasses & dry bag"
                  className="w-full px-3 py-2 text-base sm:text-sm bg-[#F7F7F7] border border-[#DDDDDD] rounded-lg text-[#222222] placeholder:text-[#717171]/70 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                />
              </div>
              <div className="sm:col-span-4">
                <label htmlFor="checklist-category" className="sr-only">
                  Category
                </label>
                <select
                  id="checklist-category"
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as ChecklistItem['category'])
                  }
                  className="w-full px-3 py-2 text-base sm:text-sm bg-[#F7F7F7] border border-[#DDDDDD] rounded-lg text-[#222222] min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors min-h-[44px] cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              <div className="sm:col-span-12">
                <label htmlFor="checklist-detail" className="sr-only">
                  Optional note
                </label>
                <input
                  id="checklist-detail"
                  type="text"
                  value={newDetail}
                  onChange={(e) => setNewDetail(e.target.value)}
                  placeholder="Optional reminder note (e.g. keep in cabin luggage)"
                  className="w-full px-3 py-2 text-base sm:text-xs bg-[#F7F7F7] border border-[#EBEBEB] rounded-lg text-[#222222] placeholder:text-[#717171]/70 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
                />
              </div>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#C13515]">
                {error}
              </p>
            )}
          </form>
        </div>

        {/* Shared Couple's Trip Notes Pad */}
        <div className="lg:col-span-5 bg-white border border-[#EBEBEB] rounded-2xl p-5 sm:p-7">
          <h3 className="font-display text-xl font-semibold text-[#222222]">
            Couple’s Shared Trip Notes
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#717171]">
            Jot down flight PNRs, restaurant reservations, or must-buy duty-free chocolates.
            Saved automatically on this device.
          </p>

          <label htmlFor="couple-notes-textarea" className="sr-only">
            Couple shared trip notes
          </label>
          <textarea
            id="couple-notes-textarea"
            rows={10}
            value={state.coupleNotes}
            onChange={(e) => onUpdateNotes(e.target.value)}
            placeholder="Write flight references, café wishlist, or special couple dinner notes..."
            className="mt-4 w-full p-4 text-base sm:text-sm leading-relaxed bg-[#F7F7F7] border border-[#DDDDDD] rounded-xl text-[#222222] placeholder:text-[#717171]/70 focus-visible:outline-2 focus-visible:outline-[#FF385C] resize-y"
          />

          <p className="mt-2 text-xs text-[#717171]">
            Stored locally in your browser so your edits stay intact between visits.
          </p>
        </div>
      </div>
    </section>
  );
}
