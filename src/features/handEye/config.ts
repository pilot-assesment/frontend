import { MODE_ORDER } from './types';
import type { HandEyeConfig, ModeId, PracticeId, StimulusSettings } from './types';

export const isModeId = (value: string): value is ModeId => MODE_ORDER.includes(value as ModeId);
export const isPracticeId = (value: string): value is PracticeId => value === 'full-practice' || isModeId(value);
function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('Invalid configuration object.');
  return value as Record<string, unknown>;
}
function range(value: unknown, min: number, max: number, label: string) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new Error(`Invalid configuration: ${label}.`);
}
export function validateConfig(value: unknown): HandEyeConfig {
  const c = record(value);
  if (c.schemaVersion !== 2 || c.segmentCount !== 7 || c.segmentDuration !== 30 || JSON.stringify(c.targetSequence) !== '[3,2,4,1,5,0,6]') throw new Error('Unsupported exercise configuration.');
  range(c.version, 1, 2147483647, 'version');
  if (!Number.isInteger(c.version)) throw new Error('Invalid configuration version.');
  const p = record(c.physics);
  const bounds: Record<string, [number, number]> = {
    fixedStepHz: [60, 240], boardLength: [7, 30], ballRadius: [0.1, 2], gravity: [1, 30],
    rollingFactor: [0.1, 1], ballFriction: [0, 5], boardDamping: [0.1, 20], playerImpulse: [0.01, 2],
    ballTorqueInfluence: [0, 5], maxAngularVelocity: [0.1, 5], dropHeight: [0.5, 8],
  };
  for (const [key, [min, max]] of Object.entries(bounds)) range(p[key], min, max, key);
  if (p.maxBoardAngle != null) range(p.maxBoardAngle, 0.05, 0.7, 'legacy angle limit');
  if (p.ballRestitution != null) range(p.ballRestitution, 0, 1, 'ball restitution');
  if (!Number.isInteger(p.fixedStepHz) || (p.ballRadius as number) * 2 > (p.boardLength as number) / 7 * 1.1 || (p.dropHeight as number) <= (p.ballRadius as number)) throw new Error('Invalid simulation geometry or timestep.');
  const color = record(c.concentration);
  range(color.defaultDifficulty, 1, 10, 'difficulty');
  if (!Number.isInteger(color.defaultDifficulty)) throw new Error('Invalid default difficulty.');
  range(color.leftProbability, 0, 1, 'left probability');
  for (const speed of ['slow', 'fast']) {
    const s = record(color[speed]);
    range(s.intervalMin, 0.25, 20, 'minimum interval'); range(s.intervalMax, 0.25, 30, 'maximum interval');
    range(s.visibleFor, 0.25, 10, 'visibility'); range(s.responseLimit, 0.25, 10, 'response limit');
    if ((s.intervalMin as number) > (s.intervalMax as number) || s.visibleFor !== s.responseLimit) throw new Error('Invalid stimulus timing.');
  }
  const slow = record(color.slow), fast = record(color.fast);
  for (const key of ['intervalMin', 'intervalMax', 'visibleFor', 'responseLimit']) {
    if ((fast[key] as number) > (slow[key] as number)) throw new Error('Difficulty must increase stimulus speed.');
  }
  const weights = record(color.colorWeights);
  for (const key of ['red', 'green', 'blue']) range(weights[key], 0, 100, 'color weight');
  if ((weights.red as number) + (weights.green as number) + (weights.blue as number) <= 0) throw new Error('At least one color is required.');
  return structuredClone(value) as HandEyeConfig;
}
export function getStimulusSettings(config: HandEyeConfig, difficulty: number): StimulusSettings {
  const fraction = (Math.max(1, Math.min(10, Number.isFinite(difficulty) ? difficulty : config.concentration.defaultDifficulty)) - 1) / 9;
  const { slow, fast } = config.concentration;
  if (fraction === 0) return { ...slow };
  if (fraction === 1) return { ...fast };
  const interpolate = (key: keyof StimulusSettings) => slow[key] + (fast[key] - slow[key]) * fraction;
  return { intervalMin: interpolate('intervalMin'), intervalMax: interpolate('intervalMax'), visibleFor: interpolate('visibleFor'), responseLimit: interpolate('responseLimit') };
}
