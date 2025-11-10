import React from 'react';
import { ChainStats } from '../../types/aviator'; // ✅ fixed import path

interface StatsPanelProps {
  stats?: ChainStats; // ✅ optional for safety during loading
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  if (!stats) {
    // ✅ graceful fallback while loading
    return (
      <div className="grid grid-cols-2 md:grid-cols-7 gap-2 md:gap-4 mb-8 animate-pulse">
        {['CHAINS', 'BLUE', 'PURPLE', 'SPIKES', 'PINK', 'ULTRA', 'AVG'].map((label, i) => (
          <div
            key={i}
            className="bg-gray-800/40 rounded-xl p-4 border-2 border-gray-700 text-center"
          >
            <p className="text-gray-500 text-xs font-semibold">{label}</p>
            <p className="text-gray-600 text-2xl font-bold">--</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2 md:gap-4 mb-8">
      <StatCard label="CHAINS" value={stats.chains} color="cyan" />
      <StatCard label="🔵 BLUE" value={stats.blueCount} color="blue" />
      <StatCard label="🟣 PURPLE" value={stats.purpleCount} color="purple" />
      <StatCard label="⚡ SPIKES" value={stats.spikeCount} color="yellow" />
      <StatCard
        label="💗 NORMAL PINK"
        value={(stats.pinkHits ?? 0) - (stats.ultraPinks ?? 0)}
        color="pink"
      />
      <StatCard label="🩷 ULTRA PINK" value={stats.ultraPinks ?? 0} color="rose" />
      <StatCard
        label="📏 AVG LENGTH"
        value={`${Number(stats.avgChainLength || 0).toFixed(1)}P`}
        color="green"
      />
    </div>
  );
};

interface StatCardProps {
  label: string;
  value: string | number;
  color: 'cyan' | 'blue' | 'purple' | 'yellow' | 'pink' | 'rose' | 'green';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, color }) => {
  const colorMap = {
    cyan: {
      border: 'border-cyan-400',
      text: 'text-cyan-400',
      shadow: '0 0 15px rgba(6, 182, 212, 0.3)',
    },
    blue: {
      border: 'border-blue-400',
      text: 'text-blue-400',
      shadow: '0 0 15px rgba(59, 130, 246, 0.3)',
    },
    purple: {
      border: 'border-purple-400',
      text: 'text-purple-400',
      shadow: '0 0 15px rgba(168, 85, 247, 0.3)',
    },
    yellow: {
      border: 'border-yellow-400',
      text: 'text-yellow-400',
      shadow: '0 0 15px rgba(234, 179, 8, 0.3)',
    },
    pink: {
      border: 'border-pink-400',
      text: 'text-pink-400',
      shadow: '0 0 15px rgba(244, 114, 182, 0.3)',
    },
    rose: {
      border: 'border-rose-400',
      text: 'text-rose-400',
      shadow: '0 0 15px rgba(251, 113, 133, 0.3)',
    },
    green: {
      border: 'border-green-400',
      text: 'text-green-400',
      shadow: '0 0 15px rgba(34, 197, 94, 0.3)',
    },
  };

  const styles = colorMap[color];

  return (
    <div
      className={`bg-gray-900/60 rounded-xl p-3 md:p-4 border-2 ${styles.border} text-center transition-transform hover:scale-105`}
      style={{ boxShadow: styles.shadow }}
    >
      <p className={`${styles.text} font-bold text-xs md:text-sm tracking-wide`}>
        {label}
      </p>
      <p className="text-2xl md:text-3xl font-black text-white mt-1">{value}</p>
    </div>
  );
};
