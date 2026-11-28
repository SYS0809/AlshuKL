import { useEffect, useMemo, useState } from 'react';
import { BudgetView } from './components/BudgetView';
import { ExportDossierModal } from './components/ExportDossierModal';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ItineraryView } from './components/ItineraryView';
import { NotesChecklistView } from './components/NotesChecklistView';
import { RouteChapterBar } from './components/RouteChapterBar';
import { StaysTransitView } from './components/StaysTransitView';
import { WeatherPackingSummary } from './components/WeatherPackingSummary';
import { DEFAULT_TRIP_STATE, ITINERARY_DAYS } from './data/tripData';
import { useMalaysiaWeather } from './hooks/useMalaysiaWeather';
import type {
  ActiveTab,
  ChecklistItem,
  CustomActivity,
  DestinationId,
  TripState,
} from './types/trip';
import { calculateBudgetBreakdown, calculateReadiness } from './utils/budget';

const STORAGE_KEY = 'alshukl_malaysia_trip_v1';

function loadInitialState(): TripState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TRIP_STATE;
    const parsed = JSON.parse(raw) as Partial<TripState>;
    return {
      ...DEFAULT_TRIP_STATE,
      ...parsed,
      selectedStays: {
        ...DEFAULT_TRIP_STATE.selectedStays,
        ...(parsed.selectedStays ?? {}),
      },
      decisions: {
        ...DEFAULT_TRIP_STATE.decisions,
        ...(parsed.decisions ?? {}),
      },
      checklist: Array.isArray(parsed.checklist)
        ? parsed.checklist
        : DEFAULT_TRIP_STATE.checklist,
      customActivities: Array.isArray(parsed.customActivities)
        ? parsed.customActivities
        : [],
      completedSlotIds: Array.isArray(parsed.completedSlotIds)
        ? parsed.completedSlotIds
        : [],
    };
  } catch {
    return DEFAULT_TRIP_STATE;
  }
}

export default function App() {
  const [tripState, setTripState] = useState<TripState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('itinerary');
  const [destinationFilter, setDestinationFilter] = useState<
    DestinationId | 'all'
  >('all');
  const [exportOpen, setExportOpen] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const malaysiaWeather = useMalaysiaWeather();

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tripState));
    } catch {
      // Ignore storage quota errors in private contexts
    }
  }, [tripState]);

  const budget = useMemo(
    () => calculateBudgetBreakdown(tripState),
    [tripState]
  );

  const readiness = useMemo(
    () => calculateReadiness(tripState),
    [tripState]
  );

  function handleSelectTab(tab: ActiveTab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function handleDestinationFilter(dest: DestinationId | 'all') {
    setDestinationFilter(dest);
    if (dest !== 'all') {
      const firstMatch = ITINERARY_DAYS.find((d) => d.destination === dest);
      if (firstMatch) {
        setTripState((prev) => ({ ...prev, selectedDay: firstMatch.dayNumber }));
      }
    }
  }

  function handleSelectDay(dayNumber: number) {
    setTripState((prev) => ({ ...prev, selectedDay: dayNumber }));
  }

  function handleToggleSlotComplete(slotId: string) {
    setTripState((prev) => {
      const exists = prev.completedSlotIds.includes(slotId);
      return {
        ...prev,
        completedSlotIds: exists
          ? prev.completedSlotIds.filter((id) => id !== slotId)
          : [...prev.completedSlotIds, slotId],
      };
    });
  }

  function handleSelectDecision(
    group: 'day3_park' | 'day5_genting' | 'day7_skycab' | 'day8_nature',
    optionId: string
  ) {
    setTripState((prev) => ({
      ...prev,
      decisions: {
        ...prev.decisions,
        [group]: optionId,
      },
    }));
  }

  function handleTogglePetronas() {
    setTripState((prev) => ({
      ...prev,
      includePetronas: !prev.includePetronas,
    }));
  }

  function handleAddCustomActivity(activity: Omit<CustomActivity, 'id'>) {
    const newItem: CustomActivity = {
      ...activity,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setTripState((prev) => ({
      ...prev,
      customActivities: [...prev.customActivities, newItem],
    }));
  }

  function handleRemoveCustomActivity(id: string) {
    setTripState((prev) => ({
      ...prev,
      customActivities: prev.customActivities.filter((a) => a.id !== id),
    }));
  }

  function handleSelectStay(destination: DestinationId, stayId: string) {
    setTripState((prev) => ({
      ...prev,
      selectedStays: {
        ...prev.selectedStays,
        [destination]: stayId,
      },
    }));
  }

  function handleUpdateFlightPrice(pricePerPax: number) {
    setTripState((prev) => ({
      ...prev,
      flightPerPaxInr: pricePerPax,
    }));
  }

  function handleToggleLgkTransfer() {
    setTripState((prev) => ({
      ...prev,
      includeLgkTransfer: !prev.includeLgkTransfer,
    }));
  }

  function handleUpdateDailyBuffer(amountInr: number) {
    setTripState((prev) => ({
      ...prev,
      dailyFoodAndGrabCoupleInr: amountInr,
    }));
  }

  function handleToggleChecklistItem(id: string) {
    setTripState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  }

  function handleAddChecklistItem(
    category: ChecklistItem['category'],
    label: string,
    detail: string
  ) {
    const newItem: ChecklistItem = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      label,
      detail,
      checked: false,
    };
    setTripState((prev) => ({
      ...prev,
      checklist: [...prev.checklist, newItem],
    }));
  }

  function handleRemoveChecklistItem(id: string) {
    setTripState((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((item) => item.id !== id),
    }));
  }

  function handleUpdateNotes(notes: string) {
    setTripState((prev) => ({
      ...prev,
      coupleNotes: notes,
    }));
  }

  function handleResetDefaults() {
    setTripState(DEFAULT_TRIP_STATE);
    setDestinationFilter('all');
  }

  function handleExploreItinerary() {
    setActiveTab('itinerary');
    setTimeout(() => {
      const el = document.getElementById('itinerary-workspace');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#222222]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenExport={() => setExportOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'itinerary' && (
          <>
            <HeroSection
              budget={budget}
              readiness={readiness}
              onExploreItinerary={handleExploreItinerary}
              onNavigateTab={handleSelectTab}
            />
            <RouteChapterBar
              activeDestinationFilter={destinationFilter}
              onFilterChange={handleDestinationFilter}
            />
            <WeatherPackingSummary
              weather={malaysiaWeather}
              checklist={tripState.checklist}
              onAddChecklistItem={handleAddChecklistItem}
              compact
            />
            <ItineraryView
              state={tripState}
              destinationFilter={destinationFilter}
              onSelectDay={handleSelectDay}
              onToggleSlotComplete={handleToggleSlotComplete}
              onSelectDecision={handleSelectDecision}
              onTogglePetronas={handleTogglePetronas}
              onAddCustomActivity={handleAddCustomActivity}
              onRemoveCustomActivity={handleRemoveCustomActivity}
              onNavigateStays={() => handleSelectTab('stays')}
            />
          </>
        )}

        {activeTab === 'stays' && (
          <StaysTransitView
            state={tripState}
            onSelectStay={handleSelectStay}
            onUpdateFlightPrice={handleUpdateFlightPrice}
            onToggleLgkTransfer={handleToggleLgkTransfer}
            onOpenTripDay={(dayNumber) => {
              handleSelectDay(dayNumber);
              setActiveTab('itinerary');
              setTimeout(() => {
                const el = document.getElementById(`itinerary-day-${dayNumber}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 60);
            }}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetView
            state={tripState}
            budget={budget}
            onUpdateDailyBuffer={handleUpdateDailyBuffer}
            onResetDefaults={handleResetDefaults}
          />
        )}

        {activeTab === 'notes' && (
          <NotesChecklistView
            state={tripState}
            weather={malaysiaWeather}
            onToggleChecklistItem={handleToggleChecklistItem}
            onAddChecklistItem={handleAddChecklistItem}
            onRemoveChecklistItem={handleRemoveChecklistItem}
            onUpdateNotes={handleUpdateNotes}
          />
        )}
      </main>

      <footer className="border-t border-[#EBEBEB] bg-[#F7F7F7] mt-10 sm:mt-12 pb-16 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#717171] text-center sm:text-left">
          <p>
            <span className="font-sans font-bold text-[#222222]">
              AlshuKL
            </span>{' '}
            <span aria-hidden="true">·</span> Malaysia Couple’s Itinerary · Dec
            12–20, 2026
          </p>
          <p>
            Kuala Lumpur (3N) · Genting Highlands (2N) · Langkawi (3N) · Prices
            indicative and subject to change
          </p>
        </div>
      </footer>

      <ExportDossierModal
        open={exportOpen}
        state={tripState}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
