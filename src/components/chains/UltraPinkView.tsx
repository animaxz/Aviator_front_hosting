import React from 'react';
import { AlertCircle } from 'lucide-react';
import { ChainCard } from '../common/ChainCard';

interface UltraPinkViewProps {
  chains?: any[];
}

export const UltraPinkView: React.FC<UltraPinkViewProps> = ({ chains = [] }) => {
  // ✅ Filter only ultra pink chains (≥ 40x)
  const ultraPinkChains = Array.isArray(chains)
    ? chains.filter(chain => {
        if (chain.pinkRound && chain.pinkRound.isUltraPink) return true;
        const pinkValue = chain.pinkValue || 0;
        return chain.pinkHit && pinkValue >= 40;
      })
    : [];

  // ✅ Debug log
  React.useEffect(() => {
    console.log("🩷 UltraPinkView - ultraPinkChains count:", ultraPinkChains.length);
    if (ultraPinkChains.length > 0) {
      console.log("First ultra pink chain:", ultraPinkChains[0]);
    }
  }, [ultraPinkChains]);

  // ✅ Calculate position statistics
  const positionStats = React.useMemo(() => {
    const stats = new Map<string, number>();
    ultraPinkChains.forEach(chain => {
      const positionInChain = chain.pinkRound?.positionInChain || 0;
      const pos = `P${positionInChain}`;
      stats.set(pos, (stats.get(pos) || 0) + 1);
    });

    return Array.from(stats.entries())
      .map(([position, count]) => ({
        position,
        count,
        percentage: ultraPinkChains.length > 0 
          ? Math.round((count / ultraPinkChains.length) * 1000) / 10 
          : 0
      }))
      .sort((a, b) => b.count - a.count);
  }, [ultraPinkChains]);

  // ✅ Calculate multiplier statistics
  const multiplierStats = React.useMemo(() => {
    if (ultraPinkChains.length === 0) return { min: 0, max: 0, avg: 0 };
    
    const multipliers = ultraPinkChains.map(c => c.pinkRound?.multiplier || c.pinkValue || 0);
    return {
      min: Math.min(...multipliers),
      max: Math.max(...multipliers),
      avg: multipliers.reduce((a, b) => a + b, 0) / multipliers.length
    };
  }, [ultraPinkChains]);

  // ✅ Empty state
  if (ultraPinkChains.length === 0) {
    return (
      <div className="text-center py-16 md:py-20 bg-gray-900/30 rounded-2xl border-2 border-dashed border-gray-700">
        <AlertCircle size={48} className="mx-auto text-gray-500 mb-4" />
        <p className="text-xl md:text-2xl text-gray-300 font-bold">
          No ultra pink chains yet
        </p>
        <p className="text-gray-500 mt-2 text-sm md:text-base">
          Chains with multipliers ≥ 40x will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 🩷 Ultra Pink Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-rose-900/30 border-2 border-rose-500 rounded-xl p-4">
          <p className="text-gray-400 text-sm mb-2">Total Events</p>
          <p className="text-3xl font-black text-rose-400">{ultraPinkChains.length}</p>
        </div>
        <div className="bg-rose-900/30 border-2 border-rose-500 rounded-xl p-4">
          <p className="text-gray-400 text-sm mb-2">Minimum</p>
          <p className="text-3xl font-black text-rose-400">{multiplierStats.min.toFixed(2)}x</p>
        </div>
        <div className="bg-rose-900/30 border-2 border-rose-500 rounded-xl p-4">
          <p className="text-gray-400 text-sm mb-2">Average</p>
          <p className="text-3xl font-black text-rose-400">{multiplierStats.avg.toFixed(2)}x</p>
        </div>
        <div className="bg-rose-900/30 border-2 border-rose-500 rounded-xl p-4">
          <p className="text-gray-400 text-sm mb-2">Maximum</p>
          <p className="text-3xl font-black text-rose-400">{multiplierStats.max.toFixed(2)}x</p>
        </div>
      </div>

      {/* 🏆 Top 3 Trending Positions */}
      <div className="bg-gray-900/50 rounded-2xl overflow-hidden border-2 border-gray-700">
        <div className="bg-gray-800/80 px-6 py-4 border-b border-gray-700">
          <p className="text-white text-2xl font-black">🏆 Top 3 Trending Positions</p>
          <p className="text-gray-400 text-sm">Most frequent ultra pink positions</p>
        </div>

        <div className="p-6">
          {positionStats.length === 0 ? (
            <p className="text-gray-500 text-center">No position data yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {positionStats.slice(0, 3).map((stat, idx) => (
                <div
                  key={`pos-${idx}`}
                  className="bg-gray-900/70 border-2 border-rose-500 rounded-xl p-4"
                  style={{
                    boxShadow: '0 0 20px rgba(244, 63, 94, 0.3)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-3xl font-black text-white">#{idx + 1}</span>
                    <p className="text-rose-400 font-black text-2xl">{stat.position}</p>
                  </div>
                  <p className="text-gray-400 text-sm mt-2">{stat.count} times</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 📊 Position Distribution */}
      <div className="bg-gray-900/50 rounded-2xl overflow-hidden border-2 border-gray-700">
        <div className="bg-gray-800/80 px-6 py-4 border-b border-gray-700">
          <p className="text-white text-2xl font-black">📊 Position Distribution</p>
          <p className="text-gray-400 text-sm">All ultra pink positions and frequency</p>
        </div>

        <div className="p-6 overflow-x-auto">
          {positionStats.length === 0 ? (
            <p className="text-gray-500 text-center">No data available.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left text-cyan-400 font-bold py-3">Position</th>
                  <th className="text-left text-cyan-400 font-bold py-3">Frequency</th>
                  <th className="text-left text-cyan-400 font-bold py-3">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {positionStats.map((stat, idx) => (
                  <tr
                    key={`row-${idx}`}
                    className="border-b border-gray-800 hover:bg-gray-800/50 transition-all"
                  >
                    <td className="py-3 text-white font-bold">{stat.position}</td>
                    <td className="py-3 text-rose-400 font-bold">{stat.count}x</td>
                    <td className="py-3 text-amber-300 font-bold">{stat.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 🔗 Ultra Pink Chain Cards */}
      <div>
        <h3 className="text-2xl font-bold text-rose-400 mb-4">🔗 Ultra Pink Chains ({ultraPinkChains.length})</h3>
        <div className="space-y-4">
          {ultraPinkChains.map((chain, idx) => {
            // Find the actual index of this chain in the full chains array
            const actualChainIndex = chains.indexOf(chain);
            const roundsData = chain.rounds || chain.data || [];
            
            return (
              <ChainCard
                key={`ultra-chain-${chain.startRound || idx}`}
                chain={roundsData}
                chainIndex={actualChainIndex}
                isCooldown={chain.isCooldown || (chain.data && chain.data.length >= 18)}
                isUltraPink={true}
              />
            );
          })}
        </div>
      </div>

      {/* 🩷 Ultra Pink Events Log */}
      <div className="bg-gray-900/50 rounded-2xl overflow-hidden border-2 border-gray-700">
        <div className="bg-gray-800/80 px-6 py-4 border-b border-gray-700">
          <p className="text-white text-2xl font-black">🩷 Ultra Pink Events Log</p>
          <p className="text-gray-400 text-sm">
            Complete history of all ultra pink events (≥ 40x)
          </p>
        </div>

        <div className="p-6 overflow-x-auto">
          {ultraPinkChains.length === 0 ? (
            <p className="text-gray-500 text-center">No ultra pink events recorded yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left text-cyan-400 font-bold py-3">Chain #</th>
                  <th className="text-left text-cyan-400 font-bold py-3">Round ID</th>
                  <th className="text-left text-cyan-400 font-bold py-3">Multiplier</th>
                  <th className="text-left text-cyan-400 font-bold py-3">Position</th>
                </tr>
              </thead>
              <tbody>
                {ultraPinkChains.map((chain, idx) => {
                  const pinkRound = chain.pinkRound || { round: '?', multiplier: 0, positionInChain: '?' };
                  return (
                    <tr
                      key={`ultra-${idx}`}
                      className="border-b border-gray-800 hover:bg-gray-800/50 transition-all"
                    >
                      <td className="py-3 text-white font-bold">#{idx + 1}</td>
                      <td className="py-3 text-gray-400">{pinkRound.round}</td>
                      <td className="py-3 font-bold text-rose-400">
                        {pinkRound.multiplier?.toFixed?.(2) ?? '0.00'}x
                      </td>
                      <td className="py-3 text-amber-300 font-bold">
                        P{pinkRound.positionInChain ?? '?'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};