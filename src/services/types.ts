export type Availability = 'available' | 'coming-soon';
export interface Stage { slug: string; title: string; description: string; displayOrder: number; status: Availability }
export interface Exercise extends Stage { exerciseType: string }
export interface ExerciseMode extends Stage { modeType: string }
