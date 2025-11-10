import { RoundData } from '../types/aviator';

export const parseCSV = (csvText: string): RoundData[] => {
  const lines = csvText.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const rounds: RoundData[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const roundObj: any = {};

    headers.forEach((header, idx) => {
      roundObj[header] = values[idx] || '';
    });

    const round = roundObj.round || roundObj.roundid || '';
    const multiplier = parseFloat(
      (roundObj.multiplier || '0').toString().replace('x', '').replace('×', '')
    );

    const time = roundObj.time || new Date().toISOString();
    const date = roundObj.date || time.split('T')[0];

    if (round && !isNaN(multiplier) && multiplier > 0) {
      rounds.push({ round, multiplier, time, date });
    }
  }

  return rounds;
};
