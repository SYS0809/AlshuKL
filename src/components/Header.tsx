import type { ActiveTab } from '../types/trip';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenExport: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'stays', label: 'Stays & Transit' },
  { id: 'budget', label: 'Budget' },
  { id: 'notes', label: 'Couple Notes' },
];

export function Header({ activeTab, onSelectTab, onOpenExport }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#EBEBEB]">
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

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_ITEMS.map((item) => {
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
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#FF385C] hover:bg-[#E31C5F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF385C]"
          >
            Export Dossier
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation (keeps total mobile sticky height ~100px <= 15% of 844px) */}
      <nav
        aria-label="Mobile section navigation"
        className="md:hidden border-t border-[#EBEBEB] bg-white overflow-x-auto"
      >
        <div className="flex items-center justify-between px-3 min-w-max gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative px-2.5 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer ${
                  isActive ? 'text-[#FF385C]' : 'text-[#717171]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-[2px] bg-[#FF385C]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
