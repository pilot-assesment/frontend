import { IDS } from './types';
import type { AssessmentConfig, AssessmentId } from './types';
export const definitions: Record<AssessmentId, { title: string; instructions: string; count: number; seconds: number; review: boolean }> = {
  'mental-arithmetic': { title: 'Mental Arithmetics', instructions: 'Listen and calculate mentally. Follow the order of operations. Enter the whole-number answer within 20 seconds.', count: 20, seconds: 1200, review: false },
  concentration: { title: 'Concentration', instructions: 'Apply the displayed rule to the two digits. Join the two results in order. Keep a minus sign when the first result is negative.', count: 150, seconds: 540, review: true },
  'analytical-thinking': { title: 'Analytical Thinking', instructions: 'Match the repeated symbols to repeated letters in the same positions. Select every matching word. Different symbols represent different letters.', count: 25, seconds: 600, review: true },
  'spatial-orientation-ii': { title: 'Spatial Orientation II', instructions: 'Use the single numeral to orient the rotated clock. Enter HH:MM in 12-hour time. Both hands point exactly at an hour mark; minutes are multiples of five.', count: 50, seconds: 600, review: true },
  'spatial-orientation-iii': { title: 'Spatial Orientation III', instructions: 'Follow the spoken starting face and quarter-turns mentally. Up moves the front face to the top; right moves it to the right. Enter the final face: 1 top, 2 right, 3 bottom, 4 left, 5 front, 6 behind.', count: 20, seconds: 600, review: false },
  'visual-perception': { title: 'Visual Perception', instructions: 'Read the condition, then memorise the six instruments in 5 seconds. Scales count clockwise from 1 to 8 and wrap around. Enter values from left to right, top to bottom. Enter 0 for instruments that do not match. Each position earns a point.', count: 30, seconds: 900, review: false },
  'acoustic-memory': { title: 'Acoustic Memory', instructions: 'Listen once, then enter the digits in the same order. There are ten 7-digit, five 8-digit and five 9-digit sequences. Each digit in the right position earns one point. Use ? for a missing digit.', count: 20, seconds: 1800, review: false },
  'english-vocabulary': { title: 'English Vocabulary', instructions: 'Select the best answer. You can return to previous questions within the four-minute limit.', count: 20, seconds: 240, review: true },
  'english-grammar': { title: 'English Grammar', instructions: 'Choose the option that completes the sentence correctly. You can review earlier answers within four minutes.', count: 20, seconds: 240, review: true },
  'english-comprehension': { title: 'English Comprehension', instructions: 'Read each passage in up to 90 seconds. Then answer its question within 30 seconds. You may finish reading early.', count: 5, seconds: 0, review: false },
  'mathematics-logics': { title: 'Mathematics and Logics', instructions: 'Answer 11 questions in 35 minutes. The final two have several parts. You can review answers. Calculator, pen and paper are allowed. Use a decimal point.', count: 11, seconds: 2100, review: true },
  physics: { title: 'Physics', instructions: 'Answer 15 questions in 40 minutes. Each question has one correct solution. You can review answers. Calculator, pen and paper are allowed. Use SI units unless stated otherwise.', count: 15, seconds: 2400, review: true },
};
export const isAssessmentId = (id: string): id is AssessmentId => IDS.includes(id as AssessmentId);
export function defaultAssessmentConfig(id: AssessmentId): AssessmentConfig {
  return { schemaVersion: 1, version: 1, exerciseType: 'assessment', contentId: id, questionCount: definitions[id].count, totalSeconds: definitions[id].seconds,
    prepareSeconds: id === 'visual-perception' ? 4 : ['mental-arithmetic', 'acoustic-memory', 'spatial-orientation-iii'].includes(id) ? 2 : 0,
    exposureSeconds: id === 'visual-perception' ? 5 : 0, answerSeconds: id === 'mental-arithmetic' ? 20 : id === 'english-comprehension' ? 30 : 0,
    readingSeconds: id === 'english-comprehension' ? 90 : 0 };
}
export function validateAssessmentConfig(value: unknown, expected?: string): AssessmentConfig {
  if (!value || typeof value !== 'object') throw Error('Invalid assessment configuration.');
  const c = value as AssessmentConfig;
  if (!isAssessmentId(c.contentId) || (expected && expected !== c.contentId)) throw Error('Wrong exercise configuration.');
  const base = defaultAssessmentConfig(c.contentId);
  if (!Number.isInteger(c.version) || c.version < 1 || Object.entries(base).some(([key, val]) => key !== 'version' && c[key as keyof AssessmentConfig] !== val) || Object.keys(c).some(k => !(k in base))) throw Error('Unsupported assessment rules.');
  return structuredClone(c);
}
