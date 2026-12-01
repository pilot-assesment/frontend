export const IDS = ['mental-arithmetic', 'concentration', 'analytical-thinking', 'spatial-orientation-ii', 'spatial-orientation-iii', 'visual-perception', 'acoustic-memory', 'english-vocabulary', 'english-grammar', 'english-comprehension', 'mathematics-logics', 'physics'] as const;
export type AssessmentId = typeof IDS[number];
export interface AssessmentConfig {
  schemaVersion: 1; version: number; exerciseType: 'assessment'; contentId: AssessmentId;
  questionCount: number; totalSeconds: number; prepareSeconds: number; exposureSeconds: number; answerSeconds: number; readingSeconds: number;
}
export interface Field { label: string; expected: string; format: 'number' | 'text' | 'sequence' | 'clock'; options?: string[]; }
export interface Dial { color: 'red' | 'white'; shape: 'circle' | 'square'; offset: number; direction: 1 | -1; pointer: number; labels: number[]; }
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Face = 'top' | 'right' | 'bottom' | 'left' | 'front' | 'behind';
export interface Question {
  id: string; prompt: string; fields?: Field[]; options?: string[]; correct?: number[]; multiple?: boolean;
  explanation: string; speech?: string[]; reading?: string;
  clock?: { hour: number; minute: number; rotation: number; numeral: number };
  dials?: Dial[]; initialFace?: Face; rotations?: Direction[];
  diagram?: { type: 'lever' | 'vector' | 'incline'; values: number[] };
}
export interface Answer { fields: string[]; choices: number[]; }
export interface Mark { earned: number; possible: number; answered: boolean; correct: boolean; }
export type Phase = 'prepare' | 'exposure' | 'audio' | 'reading' | 'answer' | 'finished';
