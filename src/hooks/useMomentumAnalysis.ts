import { useMemo } from 'react';
import { ProcessedRound, ChainStats } from '../types/aviator'; // ✅ fixed path

export const useMomentumAnalysis = (
  rounds: ProcessedRound[],
  chains: ProcessedRound[][]
): ChainStats => {
  return useMemo(() => {
    if (!rounds || rounds.length === 0) {
      return {
        chains: 0,
        blueCount: 0,
        purpleCount: 0,
        spikeCount: 0,
        pinkHits: 0,
        ultraPinks: 0,
        avgChainLength: 0,
      };
    }

    // =============================
    // 🔍 Base Computations
    // =============================

    const totalChains = chains.length;
    const spikeCount = rounds.filter((r) => r.state === 'SPIKE').length;
    const blueCount = rounds.filter((r) => r.multiplier >= 1.0 && r.multiplier < 2.0).length;
    const purpleCount = rounds.filter((r) => r.multiplier >= 2.0 && r.multiplier < 10.0).length;

    // Pink classifications
    const ultraPinks = chains.filter((c) => c[c.length - 1]?.isUltraPink).length;
    const pinkHits = chains.filter((c) => c[c.length - 1]?.isPink).length; // ✅ only count chains ending in pinks
    const avgChainLength =
      totalChains > 0 ? Number((rounds.length / totalChains).toFixed(1)) : 0;

    // =============================
    // 🧠 Return Consolidated Stats
    // =============================

    return {
      chains: totalChains,
      blueCount,
      purpleCount,
      spikeCount,
      pinkHits,
      ultraPinks,
      avgChainLength,
    };
  }, [rounds, chains]);
};
