import type { Color, ConcentrationResult, ModeResult } from '../features/handEye/types';

export function responseStatistics(reactions: number[]) {
  if (!reactions.length) return null;
  const sorted = [...reactions].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return {
    average: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
    median: sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2,
    fastest: sorted[0], slowest: sorted[sorted.length - 1],
  };
}

export function aggregateResults(results: ModeResult[]) {
  const total = results.reduce((sum, result) => ({
    duration: sum.duration + result.duration, inTarget: sum.inTarget + result.inTarget,
    outOfTarget: sum.outOfTarget + result.outOfTarget, offBoard: sum.offBoard + result.offBoard,
    falls: sum.falls + result.falls, respawns: sum.respawns + result.respawns,
    longestStreak: Math.max(sum.longestStreak, result.longestStreak),
    weightedDeviation: sum.weightedDeviation + (result.meanDeviation ?? 0) * (result.inTarget + result.outOfTarget),
    deviationDuration: sum.deviationDuration + (result.meanDeviation === null ? 0 : result.inTarget + result.outOfTarget),
  }), { duration: 0, inTarget: 0, outOfTarget: 0, offBoard: 0, falls: 0, respawns: 0, longestStreak: 0, weightedDeviation: 0, deviationDuration: 0 });
  const colorResults = results.flatMap(result => result.concentration ? [result.concentration] : []);
  const concentration: ConcentrationResult | null = colorResults.length ? {
    presented: 0, correct: 0, wrong: 0, missed: 0, cancelled: 0, reactions: [],
    byColor: { red: { presented: 0, correct: 0, cancelled: 0 }, green: { presented: 0, correct: 0, cancelled: 0 }, yellow: { presented: 0, correct: 0, cancelled: 0 } },
  } : null;
  if (concentration) for (const result of colorResults) {
    for (const key of ['presented', 'correct', 'wrong', 'missed', 'cancelled'] as const) concentration[key] += result[key];
    concentration.reactions.push(...result.reactions);
    for (const color of ['red', 'green', 'yellow'] as Color[]) {
      concentration.byColor[color].presented += result.byColor[color].presented;
      concentration.byColor[color].correct += result.byColor[color].correct;
      concentration.byColor[color].cancelled += result.byColor[color].cancelled;
    }
  }
  return { ...total, meanDeviation: total.deviationDuration ? total.weightedDeviation / total.deviationDuration : null, concentration };
}
