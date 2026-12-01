import { describe, expect, it } from 'vitest';
import { aggregateResults, responseStatistics } from './results';
import { HandEyeCore } from '../features/handEye/engine/core';
import defaults from '../features/handEye/default-config.json';
import type { HandEyeConfig, ModeId } from '../features/handEye/types';
function completed(mode: ModeId) {
  const core = new HandEyeCore(defaults as HandEyeConfig, mode, 6, () => 0.5);
  core.start(0);
  for (let i = 1; i <= 210; i++) core.present(i * 1000);
  return core.result()!;
}
describe('result aggregation', () => {
  it('uses raw reaction samples, including for the combined median', () => {
    const first = completed('concentration'), second = completed('mixed');
    first.concentration!.reactions = [100]; second.concentration!.reactions = [300, 400, 500];
    const aggregate = aggregateResults([first, second]);
    expect(responseStatistics(aggregate.concentration!.reactions)).toEqual({ average: 325, median: 350, fastest: 100, slowest: 500 });
  });
  it('weights mean deviation by on-board time and retains all three time categories', () => {
    const first = completed('normal'), second = completed('reversed');
    Object.assign(first, { inTarget: 10, outOfTarget: 10, offBoard: 190, meanDeviation: 1 });
    Object.assign(second, { inTarget: 100, outOfTarget: 100, offBoard: 10, meanDeviation: 2 });
    const aggregate = aggregateResults([first, second]);
    expect(aggregate.meanDeviation).toBeCloseTo(420 / 220);
    expect(aggregate.inTarget + aggregate.outOfTarget + aggregate.offBoard).toBe(420);
  });
  it('keeps absent reaction and deviation statistics unavailable', () => {
    expect(responseStatistics([])).toBeNull(); expect(aggregateResults([]).meanDeviation).toBeNull();
    expect(aggregateResults([completed('normal')]).concentration).toBeNull();
  });
  it('aggregates cancelled signals by color without counting them as correct', () => {
    const first = completed('concentration'), second = completed('mixed');
    first.concentration!.byColor.red = { presented: 4, correct: 2, cancelled: 1 };
    second.concentration!.byColor.red = { presented: 6, correct: 3, cancelled: 2 };
    expect(aggregateResults([first, second]).concentration!.byColor.red).toEqual({ presented: 10, correct: 5, cancelled: 3 });
  });
});
