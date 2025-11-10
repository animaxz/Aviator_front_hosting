import React from 'react';
import { ProcessedRound } from '../../types/aviator'; // ✅ fixed path
import { RoundBadge } from './RoundBadge';

interface ChainCardProps {
  chain?: ProcessedRound[];
  chainIndex: number;
  isCooldown?: boolean;
  isUltraPink?: boolean;
}

export const ChainCard: React.FC<ChainCardProps> = ({
  chain = [],
  chainIndex,
  isCooldown,
  isUltraPink
}) => {
  // ✅ Safety checks
  if (!Array.isArray(chain) || chain.length === 0) {
    return (
      <div className="bg-gray-900/40 border-2 border-gray-700 rounded-xl p-6 text-center text-gray-400">
        Empty chain data (Chain #{chainIndex + 1})
      </div>
    );
  }

  const startRound = chain[0]?.round ?? '?';
  const endRound = chain[chain.length - 1]?.round ?? '?';
  const pinkRound = chain[chain.length - 1];

  const avgMult = chain.length
    ? (chain.reduce((sum, r) => sum + (r.multiplier || 0), 0) / chain.length).toFixed(2)
    : '0.00';

  const spikeCount = chain.filter(r => r.state === 'SPIKE').length;

  // ✅ UI helper functions
  const getBorderColor = () => {
    if (isUltraPink) return 'border-pink-500';
    if (isCooldown) return 'border-orange-500';
    return 'border-gray-700';
  };

  const getHeaderBg = () => {
    if (isUltraPink)
      return 'bg-gradient-to-r from-pink-900/80 to-rose-900/80 border-pink-700';
    if (isCooldown)
      return 'bg-gradient-to-r from-orange-900/80 to-orange-800/80 border-orange-700';
    return 'bg-gray-800/80 border-gray-700';
  };

  const getBadgeBg = () => {
    if (isUltraPink) return 'bg-pink-500';
    if (isCooldown) return 'bg-orange-500';
    return 'bg-pink-500';
  };

  const getShadowColor = () => {
    if (isUltraPink) return '0 0 25px rgba(236, 72, 153, 0.4)';
    if (isCooldown) return '0 0 20px rgba(249, 115, 22, 0.3)';
    return 'none';
  };

  return (
    <div
      className={`bg-gray-900/50 rounded-xl overflow-hidden border-2 transition-all ${getBorderColor()}`}
      style={{ boxShadow: getShadowColor() }}
    >
      {/* Header */}
      <div className={`${getHeaderBg()} px-4 py-3 border-b flex justify-between items-center`}>
        <div>
          <p className="text-white text-lg font-black">Chain #{chainIndex + 1}</p>
          <p
            className={`text-xs ${
              isCooldown ? 'text-orange-300' : isUltraPink ? 'text-pink-300' : 'text-gray-400'
            }`}
          >
            Rounds {startRound} - {endRound}
          </p>
        </div>

        <div
          className={`${getBadgeBg()} text-white px-3 py-1.5 rounded-full text-xs font-bold`}
          style={{
            boxShadow: isUltraPink
              ? '0 0 15px rgba(236, 72, 153, 0.6)'
              : isCooldown
              ? '0 0 15px rgba(249, 115, 22, 0.5)'
              : '0 0 15px rgba(236, 72, 153, 0.5)',
          }}
        >
          {isUltraPink && '🩷 '}
          Pink {(pinkRound?.multiplier ?? 0).toFixed(2)}x at Position{' '}
          {pinkRound?.positionInChain ?? '?'}
        </div>
      </div>

      {/* Rounds display */}
      <div className="p-4 overflow-x-auto">
        <div className="flex gap-3 min-w-max pb-2">
          {chain.map((round, idx) => (
            <RoundBadge key={`round-${idx}`} round={round} />
          ))}
        </div>
      </div>

      {/* Stats footer */}
      <div className="bg-gray-800/70 px-4 py-3 border-t border-gray-700 flex flex-wrap gap-4 text-xs text-gray-400">
        <div className="flex items-center gap-1">
          <span className="text-cyan-400 font-bold">Total Rounds:</span>
          <span className="text-white font-bold">{chain.length}</span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-blue-400 font-bold">🔵 Blue:</span>
          <span className="text-white font-bold">
            {chain.filter(r => r.multiplier >= 1.0 && r.multiplier < 2.0).length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-purple-400 font-bold">🟣 Purple:</span>
          <span className="text-white font-bold">
            {chain.filter(r => r.multiplier >= 2.0 && r.multiplier < 10.0).length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-yellow-400 font-bold">SPIKEs:</span>
          <span className="text-white font-bold">{spikeCount}</span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-amber-400 font-bold">Avg Multiplier:</span>
          <span className="text-white font-bold">{avgMult}x</span>
        </div>
      </div>
    </div>
  );
};
