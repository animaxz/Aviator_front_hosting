import React from 'react';
import { ChainCard } from '../common/ChainCard';

interface AllChainsViewProps {
  chains?: any[];
}

export const AllChainsView: React.FC<AllChainsViewProps> = ({ chains = [] }) => {
  // ✅ Safety check
  if (!Array.isArray(chains) || chains.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
        No chain data available yet.
      </div>
    );
  }

  console.log("AllChainsView - Total chains:", chains.length);
  console.log("AllChainsView - Last chain:", chains[chains.length - 1]);

  return (
    <div className="space-y-4">
      {chains.map((chain, idx) => {
        const allChainsIndex = idx + 1;
        const roundsData = chain.rounds || chain.data || [];
        const isIncomplete = chain.isIncomplete;
        const pinkRound = chain.pinkRound;

        console.log(`Chain ${allChainsIndex}:`, { 
          isIncomplete, 
          roundsCount: roundsData.length,
          hasPinkRound: !!pinkRound 
        });

        return (
          <div key={`chain-wrapper-${idx}`}>
            {/* Building Chain Indicator */}
            {isIncomplete && (
              <div className="mb-2 px-4 py-2 bg-red-900/50 border-l-4 border-red-500 rounded">
                <p className="text-red-400 text-sm font-bold">
                  🔴 BUILDING CHAIN #{allChainsIndex} - Position: P{chain.currentPosition}
                </p>
              </div>
            )}

            {/* Chain Card */}
            <ChainCard
              key={`chain-${chain.startRound || idx}`}
              chain={roundsData}
              chainIndex={allChainsIndex - 1}
              isCooldown={chain.isCooldown}
              isUltraPink={pinkRound?.isUltraPink}
            />
          </div>
        );
      })}
    </div>
  );
};