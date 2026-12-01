import type { GameSnapshot, HandEyeConfig, Lifecycle, ModeId, ModeResult, SegmentResult } from '../types';
import { ConcentrationTask } from './concentration';
import { applyBoardImpulse, createPhysics, dropBall, stepPhysics } from './physics';

const EPSILON = 1e-9;
const COLORS = { KeyR: 'red', KeyG: 'green', KeyY: 'yellow' } as const;
export const GAME_KEYS = new Set(['KeyW', 'KeyP', 'Space', 'KeyR', 'KeyG', 'KeyY']);

/** Pure runtime: callers inject monotonic milliseconds and a random source. */
export class HandEyeCore {
  readonly config: HandEyeConfig;
  readonly physics;
  readonly concentration: ConcentrationTask | null;
  readonly segments: SegmentResult[];
  readonly pressed = new Set<string>();
  lifecycle: Lifecycle = 'ready';
  elapsed = 0;
  falls = 0;
  respawns = 0;
  private previousNow = 0;
  private ticks = 0;
  private streak = 0;
  private longestStreak = 0;
  private deviationIntegral = 0;
  private onBoardTime = 0;

  constructor(config: HandEyeConfig, readonly mode: ModeId, readonly difficulty: number, private random = Math.random) {
    this.config = structuredClone(config);
    this.physics = createPhysics(this.config.physics, random);
    this.concentration = mode === 'concentration' || mode === 'mixed'
      ? new ConcentrationTask(this.config, difficulty, random) : null;
    this.segments = this.config.targetSequence.map(segment => ({ segment, duration: 0, inTarget: 0, outOfTarget: 0, offBoard: 0, falls: 0 }));
  }

  get totalDuration(): number { return this.config.segmentDuration * this.config.segmentCount; }
  get segmentIndex(): number { return Math.min(6, Math.floor((this.elapsed + EPSILON) / this.config.segmentDuration)); }
  get targetSegment(): number { return this.config.targetSequence[this.segmentIndex]; }
  get isInTarget(): boolean { return this.isInSegment(this.targetSegment); }

  /** Shared by time accounting and visual success feedback. */
  private isInSegment(segment: number): boolean {
    if (this.physics.ballState !== 'onBoard') return false;
    const width = this.config.physics.boardLength / this.config.segmentCount;
    const left = -this.config.physics.boardLength / 2 + segment * width;
    const x = this.physics.position;
    return x >= left && (x < left + width || (segment === this.config.segmentCount - 1 && x <= left + width));
  }

  start(now: number): void {
    if (this.lifecycle !== 'ready') return;
    this.previousNow = now;
    this.lifecycle = 'running';
  }

  advance(now: number): void {
    if (this.lifecycle !== 'running' || !Number.isFinite(now) || now < this.previousNow) return;
    const gap = now - this.previousNow;
    this.previousNow = now;
    if (gap > 2000) {
      this.lifecycle = 'interrupted';
      this.pressed.clear();
      this.concentration?.cancel(this.elapsed);
      return;
    }
    const targetTime = Math.min(this.totalDuration, this.elapsed + gap / 1000);
    const hz = this.config.physics.fixedStepHz;
    while (this.elapsed < targetTime - EPSILON) {
      const index = this.segmentIndex;
      const nextSegment = (index + 1) * this.config.segmentDuration;
      const nextTick = (this.ticks + 1) / hz;
      const end = Math.min(targetTime, nextSegment, nextTick);
      const delta = end - this.elapsed;
      if (delta > 0) this.account(index, delta);
      this.elapsed = end;
      if (nextTick <= this.elapsed + EPSILON) {
        const fell = stepPhysics(this.physics, this.config.physics, 1 / hz);
        this.ticks++;
        if (fell) {
          this.falls++;
          this.segments[this.segmentIndex].falls++;
        }
      }
      if (nextSegment <= this.elapsed + EPSILON) this.streak = 0;
    }
    // Preserve the monotonic clock's fractional remainder rather than clamping it away.
    if (targetTime > this.elapsed) {
      this.account(this.segmentIndex, targetTime - this.elapsed);
      this.elapsed = targetTime;
    }
    this.concentration?.advance(this.elapsed);
    if (this.elapsed >= this.totalDuration - EPSILON) {
      this.elapsed = this.totalDuration;
      this.lifecycle = 'finished';
      this.pressed.clear();
    }
  }

  private account(index: number, duration: number): void {
    const segment = this.segments[index];
    segment.duration += duration;
    if (this.physics.ballState !== 'onBoard') {
      segment.offBoard += duration;
      this.streak = 0;
      return;
    }
    const width = this.config.physics.boardLength / this.config.segmentCount;
    const left = -this.config.physics.boardLength / 2 + segment.segment * width;
    this.onBoardTime += duration;
    this.deviationIntegral += Math.abs(this.physics.position - (left + width / 2)) / width * duration;
    if (this.isInSegment(segment.segment)) {
      segment.inTarget += duration;
      this.streak += duration;
      this.longestStreak = Math.max(this.longestStreak, this.streak);
    } else {
      segment.outOfTarget += duration;
      this.streak = 0;
    }
  }

  present(now: number): void {
    this.advance(now);
    if (this.lifecycle === 'running') this.concentration?.present(this.elapsed, this.totalDuration);
  }

  keyDown(code: string, now: number, repeat = false): boolean {
    if (this.lifecycle !== 'running' || !GAME_KEYS.has(code)) return false;
    this.advance(now);
    if (this.lifecycle !== 'running' || repeat || this.pressed.has(code)) return false;
    this.pressed.add(code);
    if (code === 'KeyW' || code === 'KeyP') {
      const direction = code === 'KeyP' ? 1 : -1;
      const reversed = this.mode === 'reversed' || this.mode === 'mixed';
      applyBoardImpulse(this.physics, this.config.physics, reversed ? -direction : direction);
      return true;
    }
    if (code === 'Space') {
      dropBall(this.physics, this.config.physics, this.random);
      this.respawns++;
      return true;
    }
    if (code in COLORS) return this.concentration?.answer(COLORS[code as keyof typeof COLORS], this.elapsed) ?? false;
    return false;
  }

  keyUp(code: string, now: number): void {
    this.advance(now);
    this.pressed.delete(code);
  }

  pause(now: number): void {
    this.advance(now);
    if (this.lifecycle !== 'running') return;
    this.lifecycle = 'paused';
    this.pressed.clear();
    this.concentration?.cancel(this.elapsed);
  }

  resume(now: number): void {
    if (this.lifecycle !== 'paused') return;
    this.previousNow = now;
    this.lifecycle = 'running';
  }

  snapshot(): GameSnapshot {
    const inTarget = this.segments.reduce((sum, segment) => sum + segment.inTarget, 0);
    const active = this.concentration?.visible(this.elapsed);
    return {
      lifecycle: this.lifecycle, elapsed: this.elapsed, totalRemaining: Math.max(0, this.totalDuration - this.elapsed),
      segmentRemaining: this.lifecycle === 'finished' ? 0 : Math.max(0, (this.segmentIndex + 1) * this.config.segmentDuration - this.elapsed),
      segmentIndex: this.segmentIndex, targetSegment: this.targetSegment, falls: this.falls, respawns: this.respawns,
      accuracy: this.elapsed > 0 ? inTarget / this.elapsed * 100 : 0,
      ballState: this.physics.ballState, stimulus: active ? { side: active.side, color: active.color } : null,
    };
  }

  result(): ModeResult | null {
    if (this.lifecycle !== 'finished') return null;
    return {
      mode: this.mode, duration: this.totalDuration, configVersion: this.config.version, difficulty: this.difficulty,
      inTarget: this.segments.reduce((sum, s) => sum + s.inTarget, 0),
      outOfTarget: this.segments.reduce((sum, s) => sum + s.outOfTarget, 0),
      offBoard: this.segments.reduce((sum, s) => sum + s.offBoard, 0),
      falls: this.falls, respawns: this.respawns, longestStreak: this.longestStreak,
      meanDeviation: this.onBoardTime > 0 ? this.deviationIntegral / this.onBoardTime : null,
      segments: structuredClone(this.segments), concentration: this.concentration ? structuredClone(this.concentration.result) : null,
    };
  }
}
