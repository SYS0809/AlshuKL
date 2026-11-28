import { ClipboardList, Luggage, Search, Wallet } from 'lucide-react';
import type { ActiveTab } from '../types/trip';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenExport: () => void;
}

const DESKTOP_NAV_ITEMS: {
  id: ActiveTab;
  label: string;
}[] = [
  { id: 'itinerary', label: 'Trips' },
  { id: 'stays', label: 'Explore' },
  { id: 'budget', label: 'Budget' },
  { id: 'notes', label: 'Checklist' },
];

const MOBILE_NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  icon: typeof Search;
}[] = [
  { id: 'stays', label: 'Explore', icon: Search },
  { id: 'itinerary', label: 'Trips', icon: Luggage },
  { id: 'budget', label: 'Budget', icon: Wallet },
  { id: 'notes', label: 'Checklist', icon: ClipboardList },
];

export function Header({ activeTab, onSelectTab, onOpenExport }: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element display wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('itinerary');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-sans text-xl sm:text-2xl font-bold tracking-[-0.03em] text-[#FF385C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF385C] rounded-sm"
          >
            AlshuKL
          </a>

          {/* Zone 2: 4 concise single-line nav links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF385C] rounded-sm ${
                    isActive
                      ? 'text-[#222222]'
                      : 'text-[#717171] hover:text-[#222222]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#222222]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenExport}
              className="px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C]"
            >
              Export Dossier
            </button>
          </div>
        </div>
      </header>

      {/* Airbnb-Inspired Fixed Thumb-Zone Bottom Tab Bar on Mobile (Explore & Trips Flow) */}
      <nav
        aria-label="Mobile section navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBEBEB] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.05)] no-print"
      >
        <div className="grid grid-cols-4 items-center h-14">
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] cursor-pointer transition-colors ${
                  isActive ? 'text-[#FF385C]' : 'text-[#717171] hover:text-[#222222]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 w-7 h-0.5 rounded-full bg-[#FF385C]"
                  />
                )}
                <Icon
                  className={`w-[21px] h-[21px] ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[10.5px] tracking-tight leading-none whitespace-nowrap ${
                    isActive ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
