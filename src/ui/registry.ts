import { lazy } from 'react';
import type { ComponentType } from 'react';
import { validateConfig } from '../features/handEye/config';
import { IDS } from '../features/assessment/types';
import { validateAssessmentConfig } from '../features/assessment/config';
import { STAGE_TWO_IDS, validateStageTwoConfig } from '../features/stageTwo/config';

export interface ExerciseDefinition {
  slug: string; exerciseType: string; validateConfiguration: (value: unknown) => unknown;
  Modes: ComponentType; Intro: ComponentType; Play: ComponentType; Results: ComponentType;
}

export const exerciseRegistry: Record<string, ExerciseDefinition> = {
  ...Object.fromEntries(STAGE_TWO_IDS.map(slug => [slug, {
    slug, exerciseType:'stage-two', validateConfiguration:validateStageTwoConfig,
    Modes:lazy(()=>import('../features/stageTwo/pages').then(m=>({default:m.StageTwoModes}))),
    Intro:lazy(()=>import('../features/stageTwo/pages').then(m=>({default:m.StageTwoIntro}))),
    Play:lazy(()=>import('../features/stageTwo/pages').then(m=>({default:m.StageTwoPlay}))),
    Results:lazy(()=>import('../features/stageTwo/pages').then(m=>({default:m.StageTwoResults}))),
  }])),
  ...Object.fromEntries(IDS.map(slug => [slug, {
    slug, exerciseType: 'assessment', validateConfiguration: validateAssessmentConfig,
    Modes: lazy(() => import('../features/assessment/pages').then(m => ({ default: m.AssessmentModes }))),
    Intro: lazy(() => import('../features/assessment/pages').then(m => ({ default: m.AssessmentIntro }))),
    Play: lazy(() => import('../features/assessment/pages').then(m => ({ default: m.AssessmentPlay }))),
    Results: lazy(() => import('../features/assessment/pages').then(m => ({ default: m.AssessmentResults }))),
  }])),
  'hand-eye': {
    slug: 'hand-eye', exerciseType: 'hand-eye', validateConfiguration: validateConfig,
    Modes: lazy(() => import('./pages').then(module => ({ default: module.ModesPage }))),
    Intro: lazy(() => import('./pages').then(module => ({ default: module.IntroPage }))),
    Play: lazy(() => import('./PlayPage').then(module => ({ default: module.PlayPage }))),
    Results: lazy(() => import('./ResultsPage').then(module => ({ default: module.ResultsPage }))),
  },
};
