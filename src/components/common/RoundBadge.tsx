import React from 'react';
import { ProcessedRound } from '../../types/aviator'; // ✅ fixed import path
import { getStateColor } from '../../lib/momentum';   // ✅ fixed import path

interface RoundBadgeProps {
  round: ProcessedRound;
}

export const RoundBadge: React.FC<RoundBadgeProps> = ({ round }) => {
  // ✅ Ensure state info always has fallback colors
  const stateInfo = getStateColor(round.state) || {
    bg: 'rgba(107, 114, 128, 0.15)', // gray fallback
    text: '#9ca3af',
  };

  // ✅ Safe multiplier
  const mult = typeof round.multiplier === 'number' ? round.multiplier : 0;

  // ✅ Determine colors based on type
  let bgColor: string;
  let borderColor: string;
  let textColor: string;
  let glow = 'none';

  if (round.isUltraPink) {
    // ULTRA PINK (≥40x)
    bgColor = 'rgba(255, 215, 0, 0.15)';
    borderColor = '#facc15';
    textColor = '#facc15';
    glow = '0 0 20px rgba(250, 204, 21, 0.4)';
  } else if (round.isPink) {
    // NORMAL PINK (10x–39.99x)
    bgColor = 'rgba(236, 72, 153, 0.2)';
    borderColor = '#ec4899';
    textColor = '#ec4899';
    glow = '0 0 15px rgba(236, 72, 153, 0.5)';
  } else if (mult >= 1.0 && mult < 2.0) {
    // BLUE (1x–2x)
    bgColor = 'rgba(59, 130, 246, 0.15)';
    borderColor = '#3b82f6';
    textColor = '#3b82f6';
  } else if (mult >= 2.0 && mult < 10.0) {
    // PURPLE (2x–10x)
    bgColor = 'rgba(168, 85, 247, 0.15)';
    borderColor = '#a855f7';
    textColor = '#a855f7';
  } else {
    // DEFAULT (SPIKE, neutral, etc.)
    bgColor = stateInfo.bg;
    borderColor = stateInfo.text;
    textColor = stateInfo.text;
  }

  return (
    <div
      className="rounded-lg overflow-hidden flex-shrink-0 transition-transform duration-200 hover:scale-105"
      style={{
        border: `2px solid ${borderColor}`,
        backgroundColor: bgColor,
        boxShadow: glow,
        minWidth: 70,
      }}
    >
      <div className="px-2.5 py-2 text-center">
        {/* Position */}
        <p className="text-gray-400 text-xs font-bold mb-1">
          P{round.positionInChain ?? '?'}
        </p>

        {/* Multiplier */}
        <p
          className="font-black text-sm mb-1"
          style={{ color: textColor }}
        >
          {mult.toFixed(2)}x
        </p>

        {/* State */}
        <p
          className="text-xs font-bold truncate"
          style={{ color: stateInfo.text }}
        >
          ({round.state || 'UNKNOWN'})
        </p>
      </div>
    </div>
  );
};
