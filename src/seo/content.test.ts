import { describe, expect, it } from 'vitest';
import { exercisePages, getSearchPage, guidePages, guideTopics, packages, searchPages, SITE, structuredData } from './content';
import snapshot from './catalogue.snapshot.json';
import { exerciseRegistry } from '../ui/registry';
import type { Exercise, ExerciseMode, Stage } from '../services/types';

describe('search pages and the real catalogue', () => {
  const data = snapshot as Record<string, unknown>;
  it('covers exactly the supported exercises under WAPA and preserves mode destinations', () => {
    expect(packages.map(item=>item.slug)).toEqual(['wapa']);
    expect(exercisePages.map(item=>item.path.split('/').pop()).sort()).toEqual(Object.keys(exerciseRegistry).sort());
    const catalogue = ['1','2'].flatMap(stage => (data[`stage:${stage}`] as [Stage,Exercise[]])[1].map(exercise => `/wapa/stages/${stage}/${exercise.slug}`));
    expect(exercisePages.map(item=>item.path).sort()).toEqual(catalogue.sort());
    for (const page of exercisePages) {
      const [, , , stage, exercise] = page.path.split('/');
      const modes = data[`modes:${stage}:${exercise}`] as ExerciseMode[];
      expect(modes.length).toBeGreaterThan(0);
      expect(modes.every(mode=>mode.slug==='standard'||['normal','concentration','reversed','mixed','full-practice'].includes(mode.slug))).toBe(true);
    }
  });
  it('uses unique, descriptive metadata and canonical URLs without tracking parameters', () => {
    expect(new Set(searchPages.map(page=>page.path)).size).toBe(searchPages.length);
    expect(new Set(searchPages.map(page=>page.title)).size).toBe(searchPages.length);
    for (const page of searchPages) {
      expect(page.title).toContain('Free Pilot Test');
      expect(page.description.length).toBeGreaterThan(50);
      expect(page.path).not.toMatch(/[?#]/);
      expect(page.parent === undefined || getSearchPage(page.parent)).toBeTruthy();
    }
    expect(getSearchPage('/wapa/stages/1/hand-eye/normal/play')).toBeUndefined();
    expect(getSearchPage('/wapa/stages/1/hand-eye/normal/results')).toBeUndefined();
    expect(getSearchPage('/unknown')).toBeUndefined();
  });
  it('gives every guide topic a real discoverable page and builds valid breadcrumb ancestry', () => {
    expect(guidePages).toHaveLength(9);
    for (const [stage, topics] of Object.entries(guideTopics)) for (const topic of topics) expect(getSearchPage(`/wapa/stages/${stage}${topic.slug?'/'+topic.slug:''}`)).toBeTruthy();
    const page = getSearchPage('/wapa/stages/4/interview-questions')!;
    const graph = structuredData(page)['@graph'] as Record<string, unknown>[];
    const crumbs = graph.find(item=>item['@type']==='BreadcrumbList')?.itemListElement as {position:number;item:string}[];
    expect(crumbs.map(item=>item.item)).toEqual([`${SITE}/`,`${SITE}/wapa`,`${SITE}/wapa/stages/4`,`${SITE}/wapa/stages/4/interview-questions`]);
    expect(crumbs.map(item=>item.position)).toEqual([1,2,3,4]);
  });
});
