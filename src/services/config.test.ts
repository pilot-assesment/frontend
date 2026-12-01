import { describe, expect, it } from 'vitest';
import config from '../features/handEye/default-config.json';
import { getStimulusSettings, validateConfig } from '../features/handEye/config';
describe('versioned configuration contract', () => {
  it('accepts and clones a valid configuration', () => { const result = validateConfig(config); expect(result).toEqual(config); expect(result).not.toBe(config); });
  it('accepts historical physics settings and rejects invalid restitution', () => {
    const legacy = structuredClone(config) as unknown as { physics: Record<string, unknown> };
    delete legacy.physics.ballRestitution;
    legacy.physics.maxBoardAngle = 0.32;
    expect(() => validateConfig(legacy)).not.toThrow();
    for (const ballRestitution of [-0.1, 1.1, NaN, '0.45']) {
      expect(() => validateConfig({ ...config, physics: { ...config.physics, ballRestitution } })).toThrow();
    }
  });
  it.each(['segmentCount', 'segmentDuration', 'schemaVersion'])('rejects changed invariant %s', key => expect(() => validateConfig({ ...config, [key]: 999 })).toThrow());
  it('rejects a changed sequence and non-finite physical values', () => {
    expect(() => validateConfig({ ...config, targetSequence: [0,1,2,3,4,5,6] })).toThrow();
    expect(() => validateConfig({ ...config, physics: { ...config.physics, playerImpulse: NaN } })).toThrow();
  });
  it('rejects impossible timing and empty color weights', () => {
    expect(() => validateConfig({ ...config, concentration: { ...config.concentration, slow: { ...config.concentration.slow, intervalMin: 8 } } })).toThrow();
    expect(() => validateConfig({ ...config, concentration: { ...config.concentration, colorWeights: { red: 0, green: 0, blue: 0 } } })).toThrow();
  });
  it('moves both wait and visibility continuously with the slider, clamps the ends', () => {
    const c = validateConfig(config), easy = getStimulusSettings(c, 1), hard = getStimulusSettings(c, 10), mid = getStimulusSettings(c, 6);
    expect(easy).toEqual(config.concentration.slow); expect(hard.intervalMin).toBeCloseTo(config.concentration.fast.intervalMin);
    expect(mid.intervalMin).toBeLessThan(easy.intervalMin); expect(mid.visibleFor).toBeGreaterThan(hard.visibleFor);
    expect(getStimulusSettings(c, -100)).toEqual(easy); expect(getStimulusSettings(c, 999)).toEqual(hard);
  });
});
