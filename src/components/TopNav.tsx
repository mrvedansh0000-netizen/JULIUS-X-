import React from 'react';
import { Code2, Cpu, Crosshair, Puzzle, SlidersHorizontal, Zap } from 'lucide-react';

export type ActiveTab = 'engine' | 'plugins' | 'sensitivity' | 'hud' | 'source';

interface TopNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  engineActive: boolean;
  onToggleEngine: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'engine', label: 'Engine', icon: Cpu },
  { id: 'plugins', label: 'Plugins', icon: Puzzle },
  { id: 'sensitivity', label: 'Sensitivity', icon: SlidersHorizontal },
  { id: 'hud', label: 'Overlay HUD', icon: Crosshair },
  { id: 'source', label: 'Android Source', icon: Code2 },
];

export function TopNav({ activeTab, onTabChange, engineActive, onToggleEngine }: TopNavProps) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07070A]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onTabChange('engine')}
            className="font-display text-lg font-bold tracking-tight text-zinc-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E4C] rounded"
          >
            JULIUS X
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav aria-label="Primary" className="hidden sm:flex items-center gap-5 md:gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E4C] rounded ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-[#FF2E4C]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onToggleEngine}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070A] ${
                engineActive
                  ? 'bg-zinc-100 text-[#07070A] hover:bg-white focus-visible:ring-zinc-100'
                  : 'bg-[#FF2E4C] text-white hover:bg-[#FF4762] focus-visible:ring-[#FF2E4C]'
              }`}
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{engineActive ? 'Engine On' : 'Turn On'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-5 border-t border-white/[0.08] bg-[#07070A]/95 backdrop-blur-xl sm:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 px-1 transition-colors ${
                isActive ? 'text-[#FF2E4C]' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
