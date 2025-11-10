/**
 * TYPE DEFINITIONS + LOGIC FOR MOMENTUM INDEX
 */

export interface RoundData {
  round: string;
  multiplier: number;
  time: string;
  date?: string;
}

export interface ProcessedRound extends RoundData {
  positionInChain: number;
  zone: ZoneType;
  state: StateType;
  stateName: string;
  momentum: number;
  previousMult?: number;
  isPink: boolean;
  isUltraPink: boolean;
  isNormalPink: boolean;
  cooldown?: CooldownInfo;
  gapMinutes?: number;
}

export interface Chain {
  rounds: ProcessedRound[];
  startRound: string;
  endRound: string;
  length: number;
  isCooldown: boolean;
  pinkRound: ProcessedRound;
  avgMultiplier: number;
  spikeCount: number;
  crashCount: number;
  blueCount: number;
  purpleCount: number;
}

export type ZoneType = 'GENESIS' | 'RISE' | 'CORE' | 'PRIME' | 'APEX';
export type StateType = 'CRASH' | 'DOWN' | 'FLAT' | 'UP' | 'SPIKE';
export type PinkType = 'NORMAL' | 'MEDIUM' | 'ULTRA' | 'ULTRA_PLUS';

export interface CooldownInfo {
  type: PinkType;
  minutes: number;
  rounds: number;
  extended: boolean;
}

// ============================================================
// CORE LOGIC FUNCTIONS
// ============================================================

export const getZone = (multiplier: number): ZoneType => {
  if (multiplier < 1.5) return 'GENESIS';
  if (multiplier < 2.0) return 'RISE';
  if (multiplier < 10.0) return 'CORE';
  if (multiplier < 50.0) return 'PRIME';
  return 'APEX';
};

const thresholds = {
  GENESIS: { CRASH: -40, DOWN: -15, FLAT: 15, UP: 50 },
  RISE: { CRASH: -35, DOWN: -12, FLAT: 12, UP: 40 },
  CORE: { CRASH: -30, DOWN: -10, FLAT: 10, UP: 35 },
  PRIME: { CRASH: -25, DOWN: -8, FLAT: 8, UP: 25 },
  APEX: { CRASH: -20, DOWN: -5, FLAT: 5, UP: 15 }
};

export const stateNames = {
  GENESIS: { CRASH: 'Genesis Collapse', DOWN: 'Genesis Decline', FLAT: 'Genesis Hold', UP: 'Genesis Rise', SPIKE: 'Genesis Burst' },
  RISE: { CRASH: 'Rise Collapse', DOWN: 'Rise Decline', FLAT: 'Rise Hold', UP: 'Rise Climb', SPIKE: 'Rise Catapult' },
  CORE: { CRASH: 'Core Collapse', DOWN: 'Core Decline', FLAT: 'Core Hold', UP: 'Core Climb', SPIKE: 'Core Explosion' },
  PRIME: { CRASH: 'Prime Collapse', DOWN: 'Prime Decline', FLAT: 'Prime Hold', UP: 'Prime Climb', SPIKE: 'Prime Surge' },
  APEX: { CRASH: 'Apex Collapse', DOWN: 'Apex Decline', FLAT: 'Apex Hold', UP: 'Apex Climb', SPIKE: 'Apex Surge' }
};

export const calculateMomentum = (current: number, previous: number): number => {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
};

export const getState = (momentum: number, zone: ZoneType): StateType => {
  const t = thresholds[zone];
  if (momentum < t.CRASH) return 'CRASH';
  if (momentum < t.DOWN) return 'DOWN';
  if (momentum < t.FLAT) return 'FLAT';
  if (momentum < t.UP) return 'UP';
  return 'SPIKE';
};

export const getPinkType = (multiplier: number): PinkType => {
  if (multiplier >= 10 && multiplier < 40) return 'NORMAL';
  if (multiplier >= 40 && multiplier < 100) return 'MEDIUM';
  if (multiplier >= 100 && multiplier < 300) return 'ULTRA';
  if (multiplier >= 300) return 'ULTRA_PLUS';
  return 'NORMAL';
};

export const calculateCooldown = (multiplier: number): CooldownInfo => {
  const type = getPinkType(multiplier);
  let minutes: number;
  let extended: boolean;

  switch (type) {
    case 'NORMAL':
      minutes = 1.5 + (multiplier / 30);
      extended = false;
      break;
    case 'MEDIUM':
      minutes = 2.5 + (multiplier / 20);
      extended = false;
      break;
    case 'ULTRA':
      minutes = 4 + (multiplier / 22);
      extended = (minutes * 2.4) >= 25;
      break;
    case 'ULTRA_PLUS':
      minutes = (multiplier / 40) + 12;
      if (minutes > 50) minutes = 50;
      extended = true;
      break;
    default:
      minutes = 2;
      extended = false;
  }

  const rounds = minutes * 2.4;
  return { type, minutes: Math.round(minutes * 100) / 100, rounds: Math.round(rounds * 10) / 10, extended };
};

export const isResetPosition = (multiplier: number): boolean => {
  return multiplier >= 1.0 && multiplier <= 1.5;
};

export const calculateGapMinutes = (time1: string, time2: string): number => {
  try {
    const date1 = new Date(time1);
    const date2 = new Date(time2);
    const diffMs = Math.abs(date2.getTime() - date1.getTime());
    return diffMs / (1000 * 60);
  } catch {
    return 0;
  }
};

// MAIN PROCESSING FUNCTION ✅
export const processRoundsWithChains = (roundsList: RoundData[]): { processed: ProcessedRound[], chainGroups: Chain[], incompleteChain?: any } => {
  const processed: ProcessedRound[] = [];
  const chainGroups: Chain[] = [];
  let currentChain: ProcessedRound[] = [];
  let positionInChain = 0;
  let chainStarted = false;
  let lastPinkTime: string | null = null;

  for (let i = 0; i < roundsList.length; i++) {
    const currentMult = typeof roundsList[i].multiplier === 'string' 
      ? parseFloat(roundsList[i].multiplier.toString().replace('x', '').replace('×', '').trim())
      : roundsList[i].multiplier;

    // Start chain when entering reset position
    if (!chainStarted && isResetPosition(currentMult)) {
      chainStarted = true;
      positionInChain = 0;
    }

    if (chainStarted) {
      positionInChain++;

      let momentum = 0;
      let zone = getZone(currentMult);
      let state: StateType = 'FLAT';
      let previousMult: number | undefined = undefined;
      let gapMinutes: number | undefined = undefined;

      if (i > 0) {
        previousMult = typeof roundsList[i - 1].multiplier === 'string'
          ? parseFloat(roundsList[i - 1].multiplier.toString().replace('x', '').replace('×', '').trim())
          : roundsList[i - 1].multiplier;
        
        const prevZone = getZone(previousMult);
        momentum = calculateMomentum(currentMult, previousMult);
        state = getState(momentum, prevZone);
      }

      const isPink = currentMult >= 10;
      const isUltraPink = currentMult >= 40;
      const isNormalPink = currentMult >= 10 && currentMult < 40;

      if (isPink && lastPinkTime) {
        gapMinutes = calculateGapMinutes(lastPinkTime, roundsList[i].time);
      }

      let cooldown: CooldownInfo | undefined = undefined;
      if (isPink) {
        cooldown = calculateCooldown(currentMult);
        lastPinkTime = roundsList[i].time;
      }

      const roundData: ProcessedRound = {
        ...roundsList[i],
        multiplier: currentMult,
        momentum,
        zone,
        state,
        stateName: stateNames[zone][state],
        isPink,
        isUltraPink,
        isNormalPink,
        previousMult,
        positionInChain,
        cooldown,
        gapMinutes
      };

      processed.push(roundData);
      currentChain.push(roundData);

      // ✅ End chain when pink is hit, but CONTINUE processing
      if (isPink) {
        const chain: Chain = {
          rounds: [...currentChain],
          startRound: currentChain[0].round,
          endRound: roundData.round,
          length: currentChain.length,
          isCooldown: currentChain.length >= 18,
          pinkRound: roundData,
          avgMultiplier: currentChain.reduce((sum, r) => sum + r.multiplier, 0) / currentChain.length,
          spikeCount: currentChain.filter(r => r.state === 'SPIKE').length,
          crashCount: currentChain.filter(r => r.state === 'CRASH').length,
          blueCount: currentChain.filter(r => r.multiplier >= 1.0 && r.multiplier < 2.0).length,
          purpleCount: currentChain.filter(r => r.multiplier >= 2.0 && r.multiplier < 10.0).length
        };
        
        chainGroups.push(chain);
        currentChain = [];
        positionInChain = 0;
        chainStarted = false;
      }
    }
  }

  // ✅ Store incomplete chain if exists
  let incompleteChain = null;
  if (currentChain.length > 0) {
    incompleteChain = {
      rounds: [...currentChain],
      startRound: currentChain[0].round,
      endRound: currentChain[currentChain.length - 1].round,
      length: currentChain.length,
      isCooldown: currentChain.length >= 18,
      pinkRound: null,
      avgMultiplier: currentChain.reduce((sum, r) => sum + r.multiplier, 0) / currentChain.length,
      spikeCount: currentChain.filter(r => r.state === 'SPIKE').length,
      crashCount: currentChain.filter(r => r.state === 'CRASH').length,
      blueCount: currentChain.filter(r => r.multiplier >= 1.0 && r.multiplier < 2.0).length,
      purpleCount: currentChain.filter(r => r.multiplier >= 2.0 && r.multiplier < 10.0).length,
      isIncomplete: true,
      currentPosition: currentChain[currentChain.length - 1].positionInChain
    };
  }

  return { processed, chainGroups, incompleteChain };
};

// ==========================
// POSITION STATISTICS
// ==========================

export interface PositionStats {
  position: string;
  count: number;
  percentage: number;
}

export const calculatePositionStats = (chains: Chain[], filterUltra: boolean = false): PositionStats[] => {
  const positionMap = new Map<string, number>();
  const filteredChains = filterUltra 
    ? chains.filter(c => !c.pinkRound.isUltraPink && c.pinkRound.isPink)
    : chains.filter(c => c.pinkRound.isPink);

  filteredChains.forEach(chain => {
    const pos = `P${chain.pinkRound.positionInChain}`;
    positionMap.set(pos, (positionMap.get(pos) || 0) + 1);
  });

  const total = filteredChains.length;
  
  return Array.from(positionMap.entries())
    .map(([position, count]) => ({
      position,
      count,
      percentage: total > 0 ? Math.round((count / total) * 1000) / 10 : 0
    }))
    .sort((a, b) => b.count - a.count);
};