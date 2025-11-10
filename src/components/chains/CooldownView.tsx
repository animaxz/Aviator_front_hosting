import React from 'react';
import { ChainCard } from '../common/ChainCard';
import { AlertCircle } from 'lucide-react';

interface CooldownViewProps {
  chains?: any[];
}

export const CooldownView: React.FC<CooldownViewProps> = ({ chains = [] }) => {
  // ✅ Filter only cooldown chains (18+ rounds)
  const cooldownChains = Array.isArray(chains)
    ? chains.filter(chain => {
        // Support both new and old structure
        if (chain.isCooldown) return true;
        const roundsData = chain.rounds || chain.data || [];
        return roundsData.length >= 18;
      })
    : [];

  // ✅ Empty state fallback
  if (cooldownChains.length === 0) {
    return (
      <div className="text-center py-16 md:py-20 bg-gray-900/30 rounded-2xl border-2 border-dashed border-gray-700">
        <AlertCircle size={48} className="mx-auto text-gray-500 mb-4" />
        <p className="text-xl md:text-2xl text-gray-300 font-bold">
          No cooldown chains yet
        </p>
        <p className="text-gray-500 mt-2 text-sm md:text-base">
          Chains with 18+ positions will appear here
        </p>
      </div>
    );
  }

  // ✅ Render chain cards
  return (
    <div className="space-y-4">
      {cooldownChains.map((chain) => {
        // Find the actual index of this chain in the full chains array
        const actualChainIndex = chains.indexOf(chain);
        const roundsData = chain.rounds || chain.data || [];
        
        return (
          <ChainCard
            key={`cooldown-${chain.startRound || actualChainIndex}`}
            chain={roundsData}
            chainIndex={actualChainIndex}
            isCooldown={true}
          />
        );
      })}
    </div>
  );
};