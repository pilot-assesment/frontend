import { describe, expect, it } from 'vitest';
import defaults from '../default-config.json';
import type { Color, HandEyeConfig } from '../types';
import { ConcentrationTask, settingsForDifficulty } from '../engine/concentration';

const config = defaults as HandEyeConfig;

describe('parallel concentration task', () => {
  it('interpolates all four stimulus settings from easy to hard', () => {
    expect(settingsForDifficulty(config, 1)).toEqual(config.concentration.slow);
    expect(settingsForDifficulty(config, 10)).toEqual(config.concentration.fast);
    const middle = settingsForDifficulty(config, 5.5);
    expect(middle.responseLimit).toBeCloseTo((config.concentration.slow.responseLimit + config.concentration.fast.responseLimit) / 2);
  });

  it.each<[Color, number]>([['red', 0.1], ['green', 0.45], ['yellow', 0.85]])('recognises %s and measures actual display-to-key milliseconds', (color, random) => {
    const task = new ConcentrationTask(config, 1, () => random);
    // The planned 4–6 s due time is missed; the actual display is at 9 s.
    task.present(9, 210);
    expect(task.active?.color).toBe(color);
    task.answer(color, 9.24);
    expect(task.result.correct).toBe(1);
    expect(task.result.reactions[0]).toBeCloseTo(240, 8);
    expect(task.result.byColor[color].correct).toBe(1);
    expect(task.active).toBeNull();
    expect(task.answer(color, 9.25)).toBe(false);
    expect(task.result.correct).toBe(1);
  });

  it('closes an incorrect response immediately without another answer or subsequent miss', () => {
    const task = new ConcentrationTask(config, 1, () => 0);
    task.present(4, 210);
    expect(task.answer('yellow', 4.1)).toBe(true);
    expect(task.answer('red', 4.2)).toBe(false);
    task.advance(7);
    expect(task.result.wrong).toBe(1);
    expect(task.result.missed).toBe(0);
    expect(task.result.reactions).toEqual([]);
  });

  it('counts an expired window once and rejects a response exactly at its deadline', () => {
    const task = new ConcentrationTask(config, 1, () => 0);
    task.present(4, 210);
    const deadline = task.active!.deadline;
    expect(task.answer('red', deadline)).toBe(false);
    task.advance(100);
    expect(task.result.missed).toBe(1);
    expect(task.result.presented).toBe(1);
  });

  it('does not create unseen historical stimuli when the renderer is not called', () => {
    const task = new ConcentrationTask(config, 10, () => 0);
    task.advance(100);
    expect(task.result.presented).toBe(0);
    task.present(100, 210);
    expect(task.result.presented).toBe(1);
    expect(task.active?.shownAt).toBe(100);
    task.present(100.1, 210);
    expect(task.result.presented).toBe(1);
  });

  it('keeps one side active and supports unequal colour probabilities', () => {
    const weighted = structuredClone(config);
    weighted.concentration.colorWeights = { red: 0, green: 0, blue: 1 };
    weighted.concentration.leftProbability = 0;
    const task = new ConcentrationTask(weighted, 1, () => 0.8);
    task.present(6, 210);
    expect(task.active).toMatchObject({ color: 'yellow', side: 'right' });
    task.present(6.1, 210);
    expect(task.result.presented).toBe(1);
  });

  it('can hide a stimulus while its separately configured answer window remains open', () => {
    const custom = structuredClone(config);
    custom.concentration.slow.visibleFor = 0.5;
    const task = new ConcentrationTask(custom, 1, () => 0);
    task.present(4, 210);
    expect(task.visible(4.6)).toBeNull();
    expect(task.answer('red', 4.7)).toBe(true);
    expect(task.result.correct).toBe(1);
  });

  it('tracks cancelled presented stimuli separately from closed scored outcomes', () => {
    const task = new ConcentrationTask(config, 1, () => 0);
    task.present(4, 210);
    task.cancel(4.2);
    task.advance(20);
    expect(task.result).toMatchObject({ presented: 1, cancelled: 1, correct: 0, wrong: 0, missed: 0 });
    expect(task.active).toBeNull();
    expect(task.result.byColor.red.presented).toBe(1);
    expect(task.result.byColor.red.cancelled).toBe(1);
  });

  it('does not show a late stimulus whose response window cannot finish before mode end', () => {
    const task = new ConcentrationTask(config, 1, () => 0);
    task.present(209, 210);
    expect(task.result.presented).toBe(0);
  });
});
