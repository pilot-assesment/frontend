import type { Color, ConcentrationResult, HandEyeConfig, StimulusSettings } from '../types';
import { getStimulusSettings } from '../config';

export interface ActiveStimulus {
  side: 'left' | 'right'; color: Color; shownAt: number; visibleUntil: number; deadline: number;
}

export const settingsForDifficulty = getStimulusSettings;

export class ConcentrationTask {
  readonly settings: StimulusSettings;
  readonly result: ConcentrationResult = {
    presented: 0, correct: 0, wrong: 0, missed: 0, cancelled: 0, reactions: [],
    byColor: { red: { presented: 0, correct: 0, cancelled: 0 }, green: { presented: 0, correct: 0, cancelled: 0 }, yellow: { presented: 0, correct: 0, cancelled: 0 } },
  };
  active: ActiveStimulus | null = null;
  private nextAt: number;

  constructor(private config: HandEyeConfig, difficulty: number, private random: () => number) {
    this.settings = settingsForDifficulty(config, difficulty);
    this.nextAt = this.wait();
  }

  private wait(): number {
    return this.settings.intervalMin + this.random() * (this.settings.intervalMax - this.settings.intervalMin);
  }

  advance(elapsed: number): void {
    if (this.active && elapsed >= this.active.deadline) {
      const deadline = this.active.deadline;
      this.result.missed++;
      this.active = null;
      this.nextAt = deadline + this.wait();
    }
  }

  /** Called only directly before a visible canvas frame, never by physics catch-up. */
  present(elapsed: number, end: number): void {
    this.advance(elapsed);
    if (this.active || elapsed < this.nextAt || elapsed + this.settings.responseLimit > end) return;
    const { colorWeights, leftProbability } = this.config.concentration;
    // Schema 2 keeps the historical `blue` field; its weight now belongs to yellow/Y.
    const weighted = this.random() * (colorWeights.red + colorWeights.green + colorWeights.blue);
    const color: Color = weighted < colorWeights.red ? 'red'
      : weighted < colorWeights.red + colorWeights.green ? 'green' : 'yellow';
    this.active = {
      side: this.random() < leftProbability ? 'left' : 'right', color,
      shownAt: elapsed, visibleUntil: elapsed + this.settings.visibleFor,
      deadline: elapsed + this.settings.responseLimit,
    };
    this.result.presented++;
    this.result.byColor[color].presented++;
  }

  answer(color: Color, elapsed: number): boolean {
    this.advance(elapsed);
    if (!this.active) return false;
    if (color === this.active.color) {
      this.result.correct++;
      this.result.byColor[color].correct++;
      this.result.reactions.push(Math.max(0, (elapsed - this.active.shownAt) * 1000));
    } else this.result.wrong++;
    this.active = null;
    this.nextAt = elapsed + this.wait();
    return true;
  }

  cancel(elapsed: number): void {
    if (this.active) {
      this.result.cancelled++;
      this.result.byColor[this.active.color].cancelled++;
      this.active = null;
    }
    this.nextAt = elapsed + this.wait();
  }

  visible(elapsed: number): ActiveStimulus | null {
    return this.active && elapsed < this.active.visibleUntil ? this.active : null;
  }
}
