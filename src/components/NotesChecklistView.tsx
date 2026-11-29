import { useState, type FormEvent } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { TRAVEL_TIPS } from '../data/tripData';
import type { ChecklistItem, TripState } from '../types/trip';

interface NotesChecklistViewProps {
  state: TripState;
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
      aria-label="Checklist, notes, and travel tips"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10"
    >
      {/* Checklist + Shared Notes Two-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-black/[0.08] rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-black/[0.07]">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#181818] tracking-[-0.025em]">
                Packing &amp; Pre-Trip Checklist
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#6A6A6A]">
                Bookings, 18°C Genting layers, and beach essentials.
              </p>
            </div>
            <span className="text-sm font-semibold text-[#FF385C] tabular-nums">
              {checkedCount} / {totalCount} ({pct}%)
            </span>
          </div>

          <div className="mt-4 h-1.5 w-full bg-black/[0.05] rounded-full overflow-hidden">
            <div
              style={{ width: `${pct}%` }}
              className="h-full bg-[#FF385C] rounded-full transition-all duration-300"
            />
          </div>

          <div className="mt-6 space-y-6">
            {CATEGORIES.map((category) => {
              const items = state.checklist.filter((c) => c.category === category);
              if (items.length === 0) return null;
              return (
                <div key={category}>
                  <h3 className="text-xs font-semibold text-[#6A6A6A] mb-2">
                    {category}
                  </h3>
                  <ul className="divide-y divide-black/[0.06] border-t border-b border-black/[0.06]">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="py-2 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleChecklistItem(item.id)}
                          aria-pressed={item.checked}
                          className="flex items-start gap-3 text-left flex-1 min-h-[44px] py-1 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#FF385C] rounded-sm"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-[background-color,border-color,transform] duration-150 group-active:scale-90 ${
                              item.checked
                                ? 'bg-[#181818] border-[#181818] text-white'
                                : 'bg-white border-black/25 group-hover:border-[#181818]'
                            }`}
                          >
                            {item.checked && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span>
                            <span
                              className={`block text-sm font-medium transition-colors ${
                                item.checked
                                  ? 'line-through text-[#6A6A6A]'
                                  : 'text-[#181818]'
                              }`}
                            >
                              {item.label}
                            </span>
                            {item.detail && (
                              <span className="block text-xs text-[#6A6A6A] mt-0.5">
                                {item.detail}
                              </span>
                            )}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveChecklistItem(item.id)}
                          aria-label={`Remove "${item.label}" from checklist`}
                          className="p-2 text-[#6A6A6A] hover:text-[#C13515] rounded-lg hover:bg-[#FFF0F3] active:scale-90 transition-[color,background-color,transform] duration-150 min-h-[42px] min-w-[42px] flex items-center justify-center cursor-pointer"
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

          <form
            onSubmit={handleAdd}
            noValidate
            className="mt-6 pt-5 border-t border-black/[0.07]"
          >
            <h3 className="text-xs font-semibold text-[#181818] mb-3">
              Add Item
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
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
                  placeholder="e.g. Dry bag for kayaking"
                  className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-black/[0.14] hover:border-black/25 rounded-xl text-[#181818] placeholder:text-[#6A6A6A]/70 min-h-[42px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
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
                  className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-black/[0.14] hover:border-black/25 rounded-xl text-[#181818] min-h-[42px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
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
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] active:scale-[0.97] rounded-xl transition-[background-color,transform] duration-150 min-h-[42px] cursor-pointer"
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
                  placeholder="Optional note"
                  className="w-full px-3 py-2 text-base sm:text-xs bg-white border border-black/[0.1] hover:border-black/20 rounded-xl text-[#181818] placeholder:text-[#6A6A6A]/70 min-h-[40px] focus-visible:outline-2 focus-visible:outline-[#FF385C]"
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

        {/* Shared Trip Notes */}
        <div className="lg:col-span-5 bg-white border border-black/[0.08] rounded-2xl p-5 sm:p-7">
          <h2 className="text-xl font-bold text-[#181818] tracking-[-0.02em]">
            Trip Notes
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#6A6A6A]">
            Flight PNRs, restaurant bookings, or shopping reminders. Saved automatically.
          </p>

          <label htmlFor="couple-notes-textarea" className="sr-only">
            Trip notes
          </label>
          <textarea
            id="couple-notes-textarea"
            rows={10}
            value={state.coupleNotes}
            onChange={(e) => onUpdateNotes(e.target.value)}
            placeholder="Flight references, dining reservations, or reminders..."
            className="mt-4 w-full p-4 text-base sm:text-sm leading-relaxed bg-[#FAFAFA] border border-black/[0.12] rounded-xl text-[#181818] placeholder:text-[#6A6A6A]/70 focus-visible:outline-2 focus-visible:outline-[#FF385C] focus-visible:bg-white transition-colors resize-y"
          />
        </div>
      </div>

      {/* Hairline Editorial Travel Tips */}
      <div className="pt-8 border-t border-black/[0.07]">
        <h2 className="text-xl sm:text-2xl font-bold text-[#181818] tracking-[-0.025em]">
          Travel Tips
        </h2>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {TRAVEL_TIPS.map((tip) => (
            <div key={tip.id} className="pt-4 border-t border-black/[0.07]">
              <p className="text-xs font-medium text-[#6A6A6A]">
                {tip.appliesTo}
              </p>
              <h3 className="mt-1.5 text-sm sm:text-base font-semibold tracking-[-0.015em] text-[#181818] leading-snug">
                {tip.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#555555] leading-relaxed">
                {tip.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
