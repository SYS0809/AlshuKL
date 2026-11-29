import { ClipboardList, Luggage, Search, Wallet } from 'lucide-react';
import { BackgroundMusicPlayer } from './BackgroundMusicPlayer';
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
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-black/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-[62px] flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('itinerary');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg sm:text-[21px] font-bold tracking-[-0.035em] text-[#FF385C] whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF385C] rounded-sm"
          >
            AlshuKL
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-3.5 py-2 text-[13.5px] font-semibold tracking-[-0.01em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C] ${
                    isActive
                      ? 'text-[#181818]'
                      : 'text-[#6A6A6A] hover:text-[#181818] hover:bg-black/[0.03]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 -bottom-[11px] h-[2px] rounded-full bg-[#181818]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <BackgroundMusicPlayer />
            <button
              type="button"
              onClick={onOpenExport}
              className="px-3.5 sm:px-4 py-2 text-xs sm:text-[13px] font-semibold text-white bg-[#181818] hover:bg-black active:scale-[0.97] rounded-lg transition-[background-color,transform] duration-150 whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181818]"
            >
              Export
            </button>
          </div>
        </div>
      </header>

      {/* Airbnb-Inspired Fixed Thumb-Zone Bottom Tab Bar on Mobile */}
      <nav
        aria-label="Mobile section navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 backdrop-blur-xl border-t border-black/[0.08] pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(0,0,0,0.04)] no-print"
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
                className={`relative flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] cursor-pointer active:scale-95 transition-[color,transform] duration-150 ${
                  isActive ? 'text-[#FF385C]' : 'text-[#6A6A6A] hover:text-[#181818]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 w-7 h-[2px] rounded-full bg-[#FF385C]"
                  />
                )}
                <Icon
                  className={`w-[20px] h-[20px] ${isActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[10.5px] tracking-[-0.01em] leading-none whitespace-nowrap ${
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
