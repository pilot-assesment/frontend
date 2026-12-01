import { describe, expect, it } from 'vitest';
import defaults from '../default-config.json';
import type { BallState, HandEyeConfig, ModeId } from '../types';
import { MODE_ORDER } from '../types';
import { HandEyeCore } from '../engine/core';

const config = defaults as HandEyeConfig;
function make(mode: ModeId = 'normal', random = () => 0.5): HandEyeCore {
  const core = new HandEyeCore(config, mode, 6, random);
  core.start(0);
  return core;
}
function runTo(core: HandEyeCore, targetMilliseconds: number, from = 0, frame = 1000): void {
  let now = from;
  while (now < targetMilliseconds) {
    now = Math.min(targetMilliseconds, now + frame);
    core.advance(now);
  }
}

describe('input and lifecycle', () => {
  it.each<[ModeId, number]>([['normal', 1], ['concentration', 1], ['reversed', -1], ['mixed', -1]])('%s uses the shared engine and expected P/W mapping', (mode, direction) => {
    const core = make(mode);
    core.keyDown('KeyP', 0);
    expect(core.physics.angularVelocity).toBe(direction * config.physics.playerImpulse);
    expect(core.physics.angle).toBe(0);
    core.keyDown('KeyW', 0);
    expect(core.physics.angularVelocity).toBe(0);
    core.keyUp('KeyP', 0);
    expect(core.physics.angularVelocity).toBe(0);
    core.keyUp('KeyW', 0);
    expect(core.physics.angularVelocity).toBe(0);
    core.keyDown('KeyW', 0);
    expect(core.physics.angularVelocity).toBe(-direction * config.physics.playerImpulse);
  });

  it('holding or repeating a key has exactly the same effect as one brief tap', () => {
    const held = make();
    const tapped = make();
    held.keyDown('KeyP', 0); tapped.keyDown('KeyP', 0); tapped.keyUp('KeyP', 0);
    for (let now = 100; now <= 1000; now += 100) {
      expect(held.keyDown('KeyP', now, true)).toBe(false);
      expect(held.keyDown('KeyP', now)).toBe(false);
      tapped.advance(now);
      expect(held.physics).toEqual(tapped.physics);
    }
    expect(held.physics.angle).toBeGreaterThan(0);
  });

  it('requires release before each additional impulse and does not create impulses on keyup', () => {
    const core = make();
    expect(core.keyDown('KeyP', 0)).toBe(true);
    expect(core.keyDown('KeyP', 0, true)).toBe(false);
    expect(core.keyDown('KeyP', 0)).toBe(false);
    expect(core.physics.angularVelocity).toBe(config.physics.playerImpulse);
    core.keyUp('KeyP', 0);
    expect(core.physics.angularVelocity).toBe(config.physics.playerImpulse);
    expect(core.keyDown('KeyP', 0)).toBe(true);
    expect(core.physics.angularVelocity).toBe(Math.min(config.physics.playerImpulse * 2, config.physics.maxAngularVelocity));
    expect(core.physics.angle).toBe(0);
  });

  it('does not retain the old Q control alias', () => {
    const core = make();
    expect(core.keyDown('KeyQ', 0)).toBe(false);
    expect(core.physics.angularVelocity).toBe(0);
    expect(core.pressed.has('KeyQ')).toBe(false);
  });

  it('pauses every clock and clears held input; resume excludes elapsed wall time', () => {
    const core = make();
    core.keyDown('KeyP', 0);
    core.pause(500);
    const position = structuredClone(core.physics);
    core.advance(50_000);
    expect(core.elapsed).toBeCloseTo(0.5);
    expect(core.physics).toEqual(position);
    expect(core.pressed.size).toBe(0);
    core.resume(50_000);
    core.advance(50_500);
    expect(core.elapsed).toBeCloseTo(1);
    expect(core.lifecycle).toBe('running');
  });

  it('cancels an active colour on pause without marking it wrong or missed', () => {
    const core = make('concentration', () => 0);
    runTo(core, 4000);
    core.present(4000);
    expect(core.concentration?.active).not.toBeNull();
    core.pause(4100);
    expect(core.concentration?.result).toMatchObject({ presented: 1, cancelled: 1, missed: 0 });
    core.resume(20_000);
    core.present(20_000);
    expect(core.concentration?.active).toBeNull();
  });

  it('interrupts a >2 second stall instead of silently truncating time or inventing a result', () => {
    const core = make();
    core.advance(1000);
    core.advance(3101);
    expect(core.lifecycle).toBe('interrupted');
    expect(core.elapsed).toBeCloseTo(1);
    expect(core.result()).toBeNull();
    core.resume(4000);
    expect(core.lifecycle).toBe('interrupted');
  });

  it('ignores reversed clock timestamps', () => {
    const core = make();
    core.advance(500); core.advance(100); core.advance(1000);
    expect(core.elapsed).toBeCloseTo(1);
  });
});

describe('target clock and exclusive statistics', () => {
  it('uses exactly seven 30 second targets in the mandatory order and finishes at 210 seconds', () => {
    const core = make();
    core.physics.ballState = 'awaitingRespawn';
    const observed = [core.targetSegment];
    for (let now = 1000; now <= 210_000; now += 1000) {
      core.advance(now);
      if (now % 30_000 === 0 && now < 210_000) observed.push(core.targetSegment);
    }
    expect(observed).toEqual([3, 2, 4, 1, 5, 0, 6]);
    expect(core.lifecycle).toBe('finished');
    expect(core.result()?.duration).toBe(210);
    expect(core.result()?.offBoard).toBeCloseTo(210, 8);
    for (const segment of core.segments) expect(segment.duration).toBeCloseTo(30, 8);
    core.advance(211_000);
    expect(core.elapsed).toBe(210);
  });

  it('keeps stage clocks running outside the target and while fallen', () => {
    const core = make();
    core.physics.ballState = 'onBoard'; core.physics.position = 2.2;
    runTo(core, 31_000);
    expect(core.segmentIndex).toBe(1);
    expect(core.segments[0].inTarget).toBe(0);
    expect(core.segments[0].outOfTarget).toBeGreaterThan(0);
    expect(core.segments[0].offBoard).toBeGreaterThan(0);
    expect(core.falls).toBe(1);
    expect(core.segments[0].falls).toBe(1);
  });

  it('splits a stuttering frame at stage boundaries without overlapping accounting', () => {
    const core = make();
    core.physics.ballState = 'onBoard'; core.physics.position = 0; core.physics.velocity = 0;
    runTo(core, 29_700);
    core.advance(30_200);
    expect(core.segments[0].duration).toBeCloseTo(30, 8);
    expect(core.segments[0].inTarget).toBeCloseTo(30, 8);
    expect(core.segments[1].duration).toBeCloseTo(0.2, 8);
    expect(core.segments[1].outOfTarget).toBeCloseTo(0.2, 8);
    for (const segment of core.segments) {
      expect(segment.inTarget + segment.outOfTarget + segment.offBoard).toBeCloseTo(segment.duration, 8);
    }
  });

  it('accounts the initial drop as off-board time without a fall', () => {
    const core = make();
    core.advance(2000);
    expect(core.falls).toBe(0);
    expect(core.segments[0].offBoard).toBeGreaterThan(0.5);
    expect(core.segments[0].inTarget).toBeGreaterThan(0);
    expect(core.segments[0].duration).toBeCloseTo(2, 10);
  });

  it.each<BallState>(['onBoard', 'dropping', 'airborne', 'falling', 'awaitingRespawn'])('Space replaces a %s ball once while preserving board motion, time and falls', (ballState) => {
    const core = make();
    core.advance(300);
    core.physics.ballState = ballState; core.physics.angle = 0.15; core.physics.angularVelocity = 0.2;
    core.falls = 1;
    expect(core.keyDown('Space', 300)).toBe(true);
    expect(core.physics.angle).toBe(0.15);
    expect(core.physics.angularVelocity).toBe(0.2);
    expect(core.physics.ballState).toBe('dropping');
    expect(core.respawns).toBe(1);
    core.keyDown('Space', 300, true);
    core.keyDown('Space', 300);
    expect(core.respawns).toBe(1);
    expect(core.falls).toBe(1);
    expect(core.elapsed).toBeCloseTo(0.3);
    core.keyUp('Space', 300);
    expect(core.keyDown('Space', 300)).toBe(true);
    expect(core.respawns).toBe(2);
    expect(core.falls).toBe(1);
  });

  it('uses one shared centre-based condition for target feedback and exclusive accounting', () => {
    const core = make();
    core.physics.ballState = 'onBoard';
    core.physics.angle = 0.2;
    core.physics.position = -1;
    expect(core.isInTarget).toBe(true); // The centre target is [-1, 1).
    core.advance(1);
    expect(core.segments[0].inTarget).toBeCloseTo(0.001);
    core.physics.position = 1;
    expect(core.isInTarget).toBe(false);
    core.advance(2);
    expect(core.segments[0].outOfTarget).toBeCloseTo(0.001);
    core.physics.position = 0;
    core.physics.ballState = 'dropping';
    expect(core.isInTarget).toBe(false);
    core.advance(3);
    expect(core.segments[0].offBoard).toBeCloseTo(0.001);
    expect(core.segments[0].duration).toBeCloseTo(0.003);
  });

  it.each<BallState>(['dropping', 'airborne', 'falling', 'awaitingRespawn'])('does not highlight success for an airborne %s ball over the target', (ballState) => {
    const core = make();
    core.physics.position = 0;
    core.physics.ballState = ballState;
    expect(core.isInTarget).toBe(false);
  });

  it('includes the last board endpoint but excludes positions beyond it', () => {
    const core = make();
    core.physics.ballState = 'awaitingRespawn';
    runTo(core, 180_000);
    expect(core.targetSegment).toBe(6);
    core.physics.ballState = 'onBoard';
    core.physics.position = config.physics.boardLength / 2;
    expect(core.isInTarget).toBe(true);
    core.physics.position += 0.000001;
    expect(core.isInTarget).toBe(false);
  });

  it('counts a recoverable hop as off-board time without an extra fall', () => {
    const core = make();
    core.physics.ballState = 'airborne';
    core.physics.position = 0;
    core.physics.worldX = 0;
    core.physics.worldY = -3;
    core.physics.worldVY = -1;
    core.advance(100);
    expect(core.isInTarget).toBe(false);
    expect(core.segments[0].offBoard).toBeCloseTo(0.1);
    expect(core.segments[0].inTarget).toBe(0);
    expect(core.falls).toBe(0);
  });

  it('has the same physics and accounting under 60 Hz and 500 ms rendering gaps', () => {
    const smooth = make('normal', () => 0.78);
    const stutter = make('normal', () => 0.78);
    smooth.keyDown('KeyP', 0); stutter.keyDown('KeyP', 0);
    runTo(smooth, 4000, 0, 1000 / 60);
    runTo(stutter, 4000, 0, 500);
    expect(smooth.physics.angle).toBeCloseTo(stutter.physics.angle, 10);
    expect(smooth.physics.position).toBeCloseTo(stutter.physics.position, 10);
    expect(smooth.physics.velocity).toBeCloseTo(stutter.physics.velocity, 10);
    expect(smooth.falls).toBe(stutter.falls);
    expect(smooth.segments[0].inTarget).toBeCloseTo(stutter.segments[0].inTarget, 8);
    expect(smooth.segments[0].offBoard).toBeCloseTo(stutter.segments[0].offBoard, 8);
  });

  it('computes time-weighted deviation in segment widths and longest continuous success', () => {
    const core = make();
    core.physics.ballState = 'onBoard'; core.physics.position = 0;
    runTo(core, 210_000);
    const result = core.result()!;
    expect(result.inTarget).toBeCloseTo(30, 8);
    expect(result.outOfTarget).toBeCloseTo(180, 8);
    expect(result.longestStreak).toBeCloseTo(30, 8);
    expect(result.meanDeviation).toBeCloseTo(12 / 7, 8);
    expect(result.inTarget / result.duration * 100).toBeCloseTo(100 / 7);
  });

  it('snapshots configuration so outside mutations cannot alter a running mode', () => {
    const custom = structuredClone(config);
    const core = new HandEyeCore(custom, 'normal', 6, () => 0.5);
    custom.physics.gravity = 0;
    custom.targetSequence[0] = 6;
    expect(core.config.physics.gravity).toBe(config.physics.gravity);
    expect(core.targetSegment).toBe(3);
  });
});

describe('concentration and balancing operate independently', () => {
  it('runs and answers colour stimuli while the ball awaits respawn', () => {
    const core = make('mixed', () => 0);
    core.physics.ballState = 'awaitingRespawn';
    runTo(core, 4000);
    core.present(4000);
    core.keyDown('KeyP', 4000);
    expect(core.keyDown('KeyR', 4200)).toBe(true);
    expect(core.concentration?.result.correct).toBe(1);
    expect(core.concentration?.result.reactions[0]).toBeCloseTo(200, 8);
    expect(core.physics.angularVelocity).toBeLessThan(0);
    expect(core.physics.angularVelocity).toBeGreaterThan(-config.physics.playerImpulse);
    expect(core.physics.ballState).toBe('awaitingRespawn');
    expect(core.elapsed).toBeCloseTo(4.2);
  });

  it('requires a fresh keydown for a new stimulus, ignoring held and repeating keys', () => {
    const core = make('concentration', () => 0);
    runTo(core, 4000); core.present(4000);
    core.keyDown('KeyR', 4100);
    runTo(core, 8000, 4100); core.present(8000);
    core.keyDown('KeyR', 8100, true);
    expect(core.concentration?.result.correct).toBe(1);
    core.keyUp('KeyR', 8150);
    core.keyDown('KeyR', 8200);
    expect(core.concentration?.result.correct).toBe(2);
  });
});

describe('four-mode full-practice engine sequence', () => {
  it('produces four independent completed results totalling exactly 840 active seconds', () => {
    let previousResult: ReturnType<HandEyeCore['result']> = null;
    const results = MODE_ORDER.map(mode => {
      const core = make(mode, () => 0.5);
      const unchangedPrevious = structuredClone(previousResult);
      // Place the deterministic fixture on the board: Normal/Concentration stay at centre,
      // Reversed/Mixed spend the attempt off-board, giving unequal accuracy to aggregate.
      core.physics.ballState = mode === 'normal' || mode === 'concentration' ? 'onBoard' : 'awaitingRespawn';
      core.physics.position = 0;
      let wallTime = 0;
      while (core.lifecycle === 'running') {
        wallTime += 1000;
        core.present(wallTime);
        const active = core.concentration?.active;
        if (active) {
          core.keyDown('KeyR', wallTime + 100);
          core.keyUp('KeyR', wallTime + 100);
        }
      }
      expect(previousResult).toEqual(unchangedPrevious);
      const result = core.result()!;
      expect(result.duration).toBe(210);
      expect(result.segments.map(segment => segment.segment)).toEqual([3, 2, 4, 1, 5, 0, 6]);
      expect(result.inTarget + result.outOfTarget + result.offBoard).toBeCloseTo(210, 8);
      previousResult = result;
      return result;
    });
    expect(results.map(result => result.mode)).toEqual(['normal', 'concentration', 'reversed', 'mixed']);
    expect(results.reduce((sum, result) => sum + result.duration, 0)).toBe(840);
    expect(results.reduce((sum, result) => sum + result.inTarget, 0)).toBeCloseTo(60, 8);
    expect(results.reduce((sum, result) => sum + result.offBoard, 0)).toBeCloseTo(420, 8);
    for (const result of results) {
      if (result.concentration) {
        const colors = result.concentration;
        expect(colors.presented).toBeGreaterThan(0);
        expect(colors.correct + colors.wrong + colors.missed + colors.cancelled).toBe(colors.presented);
      }
    }
  });
});
