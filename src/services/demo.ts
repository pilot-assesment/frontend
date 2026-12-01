import { IDS } from '../features/assessment/types';
import { definitions } from '../features/assessment/config';
import { STAGE_TWO_IDS, stageTwoDefinitions } from '../features/stageTwo/config';
import type { Stage, Exercise, ExerciseMode } from './types';
export const stages: Stage[] = [
  { slug: '1', title: 'Stage 1', description: 'Coordination, concentration and quick thinking. Build your foundations.', displayOrder: 1, status: 'available' },
  { slug: '2', title: 'Stage 2', description: 'Flight multitasking, cognitive tasks and questionnaires.', displayOrder: 2, status: 'available' },
  { slug: '3', title: 'Stage 3', description: 'Group exercise preparation, candidate experiences and practice tasks.', displayOrder: 3, status: 'available' },
  { slug: '4', title: 'Stage 4', description: 'Personal interview preparation, questions and a practice plan.', displayOrder: 4, status: 'available' },
];
export const stageTwoExercises:Exercise[]=STAGE_TWO_IDS.map((slug,index)=>({slug,title:stageTwoDefinitions[slug].title,description:stageTwoDefinitions[slug].instructions,exerciseType:'stage-two',displayOrder:index+1,status:'available'}));
export const exercises: Exercise[] = [
  { slug: 'hand-eye', title: 'Hand-Eye Coordination', description: 'Keep your balance. Find your focus. Guide the ball through seven target zones.', exerciseType: 'hand-eye', displayOrder: 1, status: 'available' },
  ...IDS.map((slug,index)=>({slug,title:definitions[slug].title,description:definitions[slug].instructions,exerciseType:'assessment',displayOrder:index+2,status:'available' as const})),
];
export const modes: ExerciseMode[] = [
  { slug: 'normal', title: 'Normal', description: 'One board, one ball. Get a feel for the balance.', modeType: 'normal', displayOrder: 1, status: 'available' },
  { slug: 'concentration', title: 'Multitasking', description: 'Hold your balance while responding to color signals.', modeType: 'concentration', displayOrder: 2, status: 'available' },
  { slug: 'reversed', title: 'Adaptability', description: 'The same challenge with your controls switched.', modeType: 'reversed', displayOrder: 3, status: 'available' },
  { slug: 'mixed', title: 'Mixed', description: 'Reversed controls meet the color recognition task.', modeType: 'mixed', displayOrder: 4, status: 'available' },
  { slug: 'full-practice', title: 'Full Practice', description: 'Normal, Multitasking and Adaptability.', modeType: 'full-practice', displayOrder: 5, status: 'available' },
];
