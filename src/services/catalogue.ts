import { validateConfig } from '../features/handEye/config';
import type { HandEyeConfig } from '../features/handEye/types';
import type { Stage, Exercise, ExerciseMode } from './types';
import { defaultAssessmentConfig, isAssessmentId, validateAssessmentConfig } from '../features/assessment/config';
import type { AssessmentConfig } from '../features/assessment/types';
import { defaultStageTwoConfig, isStageTwoId, validateStageTwoConfig, type StageTwoConfig } from '../features/stageTwo/config';
export const isDemo = import.meta.env.VITE_DEMO_MODE === 'true';
const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

async function request(path: string): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`${apiBase}${path}`, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(response.status === 404 ? 'This exercise could not be found.' : 'The practice catalogue is temporarily unavailable. Please try again.');
    return await response.json();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('This exercise')) throw error;
    throw new Error('We could not load the practice catalogue. Check the API connection and try again.');
  } finally { clearTimeout(timeout); }
}
function metadata<T extends Stage>(value: unknown, extra?: 'exerciseType' | 'modeType'): T {
  if (!value || typeof value !== 'object') throw new Error('Invalid catalogue response.');
  const v = value as Record<string, unknown>;
  if (!['slug', 'title', 'description'].every(k => typeof v[k] === 'string') || !Number.isFinite(v.displayOrder) || !['available', 'coming-soon'].includes(String(v.status)) || (extra && typeof v[extra] !== 'string')) throw new Error('Invalid catalogue response.');
  return v as unknown as T;
}
function list<T extends Stage>(value: unknown, extra?: 'exerciseType' | 'modeType'): T[] {
  if (!Array.isArray(value)) throw new Error('Invalid catalogue response.');
  return value.map(v => metadata<T>(v, extra)).sort((a, b) => a.displayOrder - b.displayOrder);
}
const stagePath = (stage: string) => `/stages/${encodeURIComponent(stage)}`;
const exercisePath = (stage: string, exercise: string) => `${stagePath(stage)}/exercises/${encodeURIComponent(exercise)}`;
export async function getStages(): Promise<Stage[]> {
  if (isDemo) return structuredClone((await import('./demo')).stages);
  return list<Stage>(await request('/stages'));
}
export async function getStage(slug: string): Promise<Stage> {
  if (isDemo) { const result = (await getStages()).find(s => s.slug === slug); if (!result) throw new Error('This stage could not be found.'); return result; }
  return metadata<Stage>(await request(stagePath(slug)));
}
export async function getExercises(stage: string): Promise<Exercise[]> {
  if (isDemo) { await getStage(stage); const demo=await import('./demo'); return structuredClone(stage === '1' ? demo.exercises : stage==='2'?demo.stageTwoExercises:[]); }
  return list<Exercise>(await request(`${stagePath(stage)}/exercises`), 'exerciseType');
}
export async function getModes(stage: string, exercise: string): Promise<ExerciseMode[]> {
  if (isDemo && stage==='2' && isStageTwoId(exercise)) return [{slug:'standard',title:'Practice',description:'Reference format with original practice content.',modeType:'standard',displayOrder:1,status:'available'}];
  if (isDemo) { if (stage !== '1' || exercise !== 'hand-eye') throw new Error('This exercise could not be found.'); return structuredClone((await import('./demo')).modes); }
  return list<ExerciseMode>(await request(`${exercisePath(stage, exercise)}/modes`), 'modeType');
}
export async function getConfig(stage: string, exercise: string): Promise<HandEyeConfig> {
  if (isDemo) { if (stage !== '1' || exercise !== 'hand-eye') throw new Error('This exercise could not be found.'); return validateConfig((await import('../features/handEye/default-config.json')).default); }
  return validateConfig(await request(`${exercisePath(stage, exercise)}/config`));
}
export async function getAssessmentConfig(stage: string, exercise: string): Promise<AssessmentConfig> {
  if (isDemo) {
    if (stage !== '1' || !isAssessmentId(exercise)) throw Error('This exercise could not be found.');
    return validateAssessmentConfig(defaultAssessmentConfig(exercise), exercise);
  }
  return validateAssessmentConfig(await request(`${exercisePath(stage, exercise)}/config`), exercise);
}
export async function getStageTwoConfig(stage:string, exercise:string):Promise<StageTwoConfig> {
  if(stage!=='2'||!isStageTwoId(exercise))throw Error('This exercise could not be found.');
  if(isDemo)return validateStageTwoConfig(defaultStageTwoConfig(exercise),exercise);
  return validateStageTwoConfig(await request(`${exercisePath(stage,exercise)}/config`),exercise);
}
