export const MODE_ORDER = ['normal', 'concentration', 'reversed', 'mixed'] as const;
export const PRACTICE_ORDER = ['normal', 'concentration', 'reversed'] as const;
export type ModeId = typeof MODE_ORDER[number];
export type PracticeId = ModeId | 'full-practice';
export type Color = 'red' | 'green' | 'yellow';
export type Lifecycle = 'ready' | 'running' | 'paused' | 'interrupted' | 'finished';
export type BallState = 'dropping' | 'onBoard' | 'airborne' | 'falling' | 'awaitingRespawn';
export interface PhysicsConfig {
  fixedStepHz: number; boardLength: number; ballRadius: number; gravity: number;
  rollingFactor: number; ballFriction: number; boardDamping: number; playerImpulse: number;
  ballTorqueInfluence: number; maxAngularVelocity: number; dropHeight: number;
  /** Accepted for historical configurations. Rotation is now unrestricted. */
  maxBoardAngle?: number;
  ballRestitution?: number;
}
export interface StimulusSettings { intervalMin: number; intervalMax: number; visibleFor: number; responseLimit: number }
export interface HandEyeConfig {
  schemaVersion: 2; version: number; segmentCount: 7; segmentDuration: 30;
  targetSequence: number[]; physics: PhysicsConfig;
  concentration: { defaultDifficulty: number; slow: StimulusSettings; fast: StimulusSettings; leftProbability: number; colorWeights: { red: number; green: number; blue: number } };
}
export interface SegmentResult { segment: number; duration: number; inTarget: number; outOfTarget: number; offBoard: number; falls: number }
export interface ColorCount { presented: number; correct: number; cancelled: number }
export interface ConcentrationResult {
  presented: number; correct: number; wrong: number; missed: number; cancelled: number;
  reactions: number[]; byColor: Record<Color, ColorCount>;
}
export interface ModeResult {
  mode: ModeId; duration: number; configVersion: number; difficulty: number;
  inTarget: number; outOfTarget: number; offBoard: number; falls: number; respawns: number;
  longestStreak: number; meanDeviation: number | null;
  segments: SegmentResult[]; concentration: ConcentrationResult | null;
}
export interface GameSnapshot {
  lifecycle: Lifecycle; elapsed: number; totalRemaining: number; segmentRemaining: number;
  segmentIndex: number; targetSegment: number; falls: number; respawns: number; accuracy: number;
  ballState: BallState; stimulus: { side: 'left' | 'right'; color: Color } | null;
}
export interface SessionOptions {
  config: HandEyeConfig; mode: ModeId; difficulty: number;
  onSnapshot: (snapshot: GameSnapshot) => void; onFinish: (result: ModeResult) => void;
}
export interface SessionController { start(): void; pause(): void; resume(): void; destroy(): void }
