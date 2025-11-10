import React from 'react';

export type TabId = 'analysis' | 'normal-pink' | 'ultra-pink' | 'cooldown';

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs = [
  { id: 'analysis' as TabId, label: '📊 All Chains' },
  { id: 'normal-pink' as TabId, label: '💗 Normal Pink' },
  { id: 'ultra-pink' as TabId, label: '🩷 Ultra Pink' },
  { id: 'cooldown' as TabId, label: '❄️ Cooldown (18+)' },
];

export const TabNavigation: React.FC<TabNavigationProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <nav
      className="flex gap-2 md:gap-3 mb-8 overflow-x-auto pb-3 scrollbar-hide"
      role="tablist"
      aria-label="Dashboard Sections"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-label={tab.label}
            onClick={() => onTabChange(tab.id)}
            className={`relative px-4 md:px-6 py-2.5 md:py-3 rounded-lg font-bold transition-all whitespace-nowrap text-sm md:text-base tracking-tight duration-200 ${
              isActive
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg scale-[1.03]'
                : 'bg-gray-900/40 text-gray-400 hover:text-gray-200 border border-gray-700 hover:border-cyan-500/50'
            }`}
          >
            {tab.label}

            {/* Active glow underline */}
            {isActive && (
              <span className="absolute -bottom-[2px] left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full shadow-[0_0_12px_rgba(6,182,212,0.6)] animate-pulse"></span>
            )}
          </button>
        );
      })}

      {/* Smooth scroll & hidden scrollbar styling */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
          scroll-behavior: smooth;
        }
      `}</style>
    </nav>
  );
};
