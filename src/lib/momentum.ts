import { Zone, State, ProcessedRound, Round, StateInfo } from '../types/aviator';

export const STATE_NAMES = {
  GENESIS: { CRASH: 'Genesis Collapse', DOWN: 'Genesis Decline', FLAT: 'Genesis Hold', UP: 'Genesis Rise', SPIKE: 'Genesis Burst' },
  RISE: { CRASH: 'Rise Collapse', DOWN: 'Rise Decline', FLAT: 'Rise Hold', UP: 'Rise Climb', SPIKE: 'Rise Catapult' },
  CORE: { CRASH: 'Core Collapse', DOWN: 'Core Decline', FLAT: 'Core Hold', UP: 'Core Climb', SPIKE: 'Core Explosion' },
  PRIME: { CRASH: 'Prime Collapse', DOWN: 'Prime Decline', FLAT: 'Prime Hold', UP: 'Prime Climb', SPIKE: 'Prime Surge' },
  APEX: { CRASH: 'Apex Collapse', DOWN: 'Apex Decline', FLAT: 'Apex Hold', UP: 'Apex Climb', SPIKE: 'Apex Surge' }
};

export const THRESHOLDS = {
  GENESIS: { CRASH: -40, DOWN: -15, FLAT: 15, UP: 50 },
  RISE: { CRASH: -35, DOWN: -12, FLAT: 12, UP: 40 },
  CORE: { CRASH: -30, DOWN: -10, FLAT: 10, UP: 35 },
  PRIME: { CRASH: -25, DOWN: -8, FLAT: 8, UP: 25 },
  APEX: { CRASH: -20, DOWN: -5, FLAT: 5, UP: 15 }
};

export const getZone = (multiplier: number): Zone => {
  if (multiplier < 1.5) return 'GENESIS';
  if (multiplier < 2.0) return 'RISE';
  if (multiplier < 10.0) return 'CORE';
  if (multiplier < 50.0) return 'PRIME';
  return 'APEX';
};

export const calculateMomentum = (current: number, previous: number): number => {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
};

export const getState = (momentum: number, zone: Zone): State => {
  const t = THRESHOLDS[zone];
  if (momentum < t.CRASH) return 'CRASH';
  if (momentum < t.DOWN) return 'DOWN';
  if (momentum < t.FLAT) return 'FLAT';
  if (momentum < t.UP) return 'UP';
  return 'SPIKE';
};

export const getStateColor = (state: State): StateInfo => {
  const colors = {
    CRASH: { bg: 'rgba(239, 68, 68, 0.15)', text: '#ef4444', name: 'CRASH' },
    DOWN: { bg: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6', name: 'DOWN' },
    FLAT: { bg: 'rgba(107, 114, 128, 0.15)', text: '#6b7280', name: 'FLAT' },
    UP: { bg: 'rgba(34, 197, 94, 0.15)', text: '#22c55e', name: 'UP' },
    SPIKE: { bg: 'rgba(234, 179, 8, 0.15)', text: '#eab308', name: 'SPIKE' }
  };
  return colors[state] || colors.FLAT;
};

export const isResetPosition = (multiplier: number): boolean => {
  return multiplier >= 1.0 && multiplier <= 1.5;
};

export const processRoundsWithChains = (roundsList: Round[]): { processed: ProcessedRound[]; chainGroups: ProcessedRound[][] } => {
  const processed: ProcessedRound[] = [];
  const chainGroups: ProcessedRound[][] = [];
  let currentChain: ProcessedRound[] = [];
  let positionInChain = 0;
  let chainStarted = false;

  for (let i = 0; i < roundsList.length; i++) {
    const currentMult = typeof roundsList[i].multiplier === 'string' 
      ? parseFloat(roundsList[i].multiplier as any) 
      : roundsList[i].multiplier;

    if (!chainStarted && isResetPosition(currentMult)) {
      chainStarted = true;
      positionInChain = 0;
    }

    if (chainStarted) {
      positionInChain++;

      let momentum = 0;
      let zone = getZone(currentMult);
      let state: State = 'FLAT';
      let previousMult: number | null = null;

      if (i > 0) {
        previousMult = typeof roundsList[i - 1].multiplier === 'string' 
          ? parseFloat(roundsList[i - 1].multiplier as any) 
          : roundsList[i - 1].multiplier;
        
        const prevZone = getZone(previousMult);
        momentum = calculateMomentum(currentMult, previousMult);
        state = getState(momentum, prevZone);
      }

      const roundData: ProcessedRound = {
        ...roundsList[i],
        multiplier: currentMult,
        momentum,
        zone,
        state,
        stateName: STATE_NAMES[zone][state],
        isPink: currentMult >= 10,
        isUltraPink: currentMult >= 40,
        previousMult,
        positionInChain
      };

      processed.push(roundData);
      currentChain.push(roundData);

      if (currentMult >= 10) {
        chainGroups.push([...currentChain]);
        currentChain = [];
        positionInChain = 0;
        chainStarted = false;
      }
    }
  }

  if (currentChain.length > 0) {
    chainGroups.push([...currentChain]);
  }

  return { processed, chainGroups };
};
