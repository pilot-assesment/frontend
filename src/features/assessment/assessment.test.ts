import { describe, expect, it } from 'vitest';
import { defaultAssessmentConfig, definitions, validateAssessmentConfig } from './config';
import { concentrationAnswer, dialValue, FACES, generate, mark, pattern, rotate, seeded } from './generators';
import { AssessmentRun } from './session';
import { IDS } from './types';
import type { Direction } from './types';
import { originalMathematics as mathematics, originalPhysics as physics } from './knowledge';

describe('reference task contracts',()=>{
  it.each(IDS)('%s generates the reference number of usable questions',id=>{
    const c=defaultAssessmentConfig(id),qs=generate(c,seeded(1234));
    expect(validateAssessmentConfig(c,id)).toEqual(c);expect(qs).toHaveLength(definitions[id].count);
    expect(new Set(qs.map(q=>q.id)).size).toBe(qs.length);
    for(const q of qs){
      expect(q.prompt.length).toBeGreaterThan(0);
      expect(mark(q,{fields:q.fields?.map(f=>f.expected)??[],choices:q.correct??[]}).correct).toBe(true);
      expect(mark(q,{fields:q.fields?.map(()=>'')??[],choices:[]}).earned).toBe(0);
      if(q.options){expect(new Set(q.options).size).toBe(q.options.length);expect(q.correct?.length).toBeGreaterThan(0);}
    }
  });
  it('rejects altered timing, missing fields, nonnumeric counts and another exercise config',()=>{
    const c=defaultAssessmentConfig('visual-perception');
    expect(()=>validateAssessmentConfig({...c,exposureSeconds:6})).toThrow();
    expect(()=>validateAssessmentConfig({...c,prepareSeconds:undefined})).toThrow();
    expect(()=>validateAssessmentConfig({...c,questionCount:'30'})).toThrow();
    expect(()=>validateAssessmentConfig(c,'physics')).toThrow();
  });
  it('uses the total budgets visible in the complete video frame',()=>{
    expect(['mental-arithmetic','spatial-orientation-iii','visual-perception','acoustic-memory'].map(id=>definitions[id as keyof typeof definitions].seconds)).toEqual([1200,600,900,1800]);
  });
  it('handles negative differences, wraparound and leading zeros',()=>{
    expect(concentrationAnswer(2,5,3)).toBe('-37');expect(concentrationAnswer(5,2,4)).toBe('-37');
    expect(concentrationAnswer(8,8,1)).toBe('60');expect(concentrationAnswer(5,5,2)).toBe('00');
    expect(concentrationAnswer(4,6,1)).toBe('02');
    const qs=generate(defaultAssessmentConfig('concentration'),seeded(5));expect(new Set(qs.map(q=>q.prompt)).size).toBe(150);
  });
  it('checks independent worked examples for the knowledge generators',()=>{
    const math=mathematics(()=>0);
    expect(math.filter(q=>q.fields).slice(0,7).map(q=>q.fields![0].expected)).toEqual(['3','90','25','3','11','140','190']);
    expect(math[9].fields!.map(f=>f.expected)).toEqual(['-3','4','-4']);
    expect(math[10].fields!.map(f=>f.expected)).toEqual(['2','6','20']);
    const phys=physics(()=>0);
    expect(phys.filter(q=>q.fields).map(q=>q.fields![0].expected)).toEqual(['4','6','2','18','40','30','30','6','24','400','120','400','10']);
    expect(phys[6].options![phys[6].correct![0]]).toBe('30 N downwards');
  });
  it('recognises positions rather than character counts',()=>{expect(pattern('@#@%%')).toBe(pattern('ABACC'));expect(pattern('@#@%%')).not.toBe(pattern('AABCC'));});
  it('generates five distinct analytic options with an exact checked answer set',()=>{
    for(let seed=0;seed<80;seed++)for(const q of generate(defaultAssessmentConfig('analytical-thinking'),seeded(seed))){
      const code=q.prompt.split('\n\n')[1].replaceAll(' ','');
      expect(q.options).toHaveLength(5);expect(new Set(q.options).size).toBe(5);
      expect(q.correct).toEqual(q.options!.flatMap((s,i)=>pattern(s)===pattern(code)?[i]:[]));
    }
    expect(generate(defaultAssessmentConfig('analytical-thinking'),()=>0)).toHaveLength(25);
  });
  it('uses snapped hour hands and five-minute values',()=>{
    for(const q of generate(defaultAssessmentConfig('spatial-orientation-ii'),seeded(88))){expect(q.clock!.hour).toBeGreaterThanOrEqual(1);expect(q.clock!.hour).toBeLessThanOrEqual(12);expect(q.clock!.minute%5).toBe(0);expect(q.fields![0].expected).toMatch(/^\d{2}:\d{2}$/);}
  });
  it('cube rotations preserve faces and inverse/four-turn identities',()=>{
    for(const face of FACES)for(const direction of ['up','down','left','right'] as Direction[]){let f=face;for(let i=0;i<4;i++)f=rotate(f,direction);expect(f).toBe(face);}
    for(const face of FACES){expect(rotate(rotate(face,'up'),'down')).toBe(face);expect(rotate(rotate(face,'left'),'right')).toBe(face);}
    expect(rotate('front','up')).toBe('top');expect(rotate('front','right')).toBe('right');expect(rotate('right','up')).toBe('right');
  });
  it('keeps the 7/8/9 digit progression and zero characters',()=>{
    const qs=generate(defaultAssessmentConfig('acoustic-memory'),()=>0);
    expect(qs.map(q=>q.speech!.length)).toEqual([...Array(10).fill(7),...Array(5).fill(8),...Array(5).fill(9)]);
    expect(qs[0].fields![0].expected).toBe('0000000');expect(mark(qs[0],{fields:['0000000'],choices:[]}).correct).toBe(true);expect(mark(qs[0],{fields:['0'],choices:[]}).correct).toBe(false);
  });
  it('scores instruments per position and keeps the clockwise scale readable',()=>{
    for(const q of generate(defaultAssessmentConfig('visual-perception'),seeded(77))){
      expect(q.dials).toHaveLength(6);
      for(const d of q.dials!){expect(d.direction).toBe(1);expect(dialValue(d)).toBeGreaterThanOrEqual(1);expect(dialValue(d)).toBeLessThanOrEqual(8);expect(Math.abs(d.labels[0]-d.labels[1])).not.toBe(4);}
      const expected=q.fields![0].expected;
      expect(mark(q,{fields:[expected.slice(0,5)],choices:[]}).earned).toBe(5);
    }
  });
});
describe('active-time lifecycle',()=>{
  it('closes the section at the deadline and refuses late answers',()=>{
    const run=new AssessmentRun(defaultAssessmentConfig('concentration'),seeded(1));
    run.tick(539.999);expect(run.finished).toBe(false);run.tick(.001);expect(run.finished).toBe(true);
    run.setAnswer({fields:['12'],choices:[]});expect(run.answer.fields[0]).toBe('');expect(run.elapsed).toBeCloseTo(540);
  });
  it('shows the filter for four seconds and instruments for exactly five',()=>{
    const run=new AssessmentRun(defaultAssessmentConfig('visual-perception'),seeded(2));
    run.tick(3.999);expect(run.phase).toBe('prepare');run.tick(.001);expect(run.phase).toBe('exposure');run.tick(4.999);expect(run.phase).toBe('exposure');run.tick(.001);expect(run.phase).toBe('answer');
    run.tick(25);expect(run.index).toBe(0);expect(run.phase).toBe('answer');run.next();expect(run.phase).toBe('prepare');
  });
  it('starts the 20-second response window only after speech ends',()=>{
    const run=new AssessmentRun(defaultAssessmentConfig('mental-arithmetic'),seeded(3));run.tick(2);expect(run.phase).toBe('audio');run.tick(15);expect(run.phase).toBe('audio');run.audioEnded();run.tick(19.999);expect(run.index).toBe(0);run.tick(.001);expect(run.index).toBe(1);expect(run.phase).toBe('prepare');
  });
  it('separates reading and answering, permits early reading completion',()=>{
    const run=new AssessmentRun(defaultAssessmentConfig('english-comprehension'),seeded(4));run.tick(90);expect(run.phase).toBe('answer');run.tick(30);expect(run.index).toBe(1);expect(run.phase).toBe('reading');run.tick(3);run.finishReading();expect(run.phaseElapsed).toBe(0);run.tick(30);expect(run.index).toBe(2);
  });
  it('pauses time and replaces an interrupted stimulus without losing digit difficulty',()=>{
    const run=new AssessmentRun(defaultAssessmentConfig('acoustic-memory'),seeded(5));run.index=17;run.tick(2);const before=run.current.fields![0].expected;run.pause();run.tick(900);expect(run.elapsed).toBe(2);run.audioEnded();expect(run.phase).toBe('audio');run.resume();expect(run.phase).toBe('prepare');expect(run.current.speech).toHaveLength(9);expect(run.current.fields![0].expected).not.toBe(before);expect(run.cancelled).toBe(1);
  });
  it('keeps answers when reviewing and never resets the shared timer',()=>{
    const run=new AssessmentRun(defaultAssessmentConfig('english-grammar'),seeded(6));run.setAnswer({fields:[],choices:[2]});run.tick(10);run.next();run.tick(5);run.previous();expect(run.answer.choices).toEqual([2]);expect(run.elapsed).toBe(15);run.pause();run.tick(100);run.resume();expect(run.elapsed).toBe(15);
  });
  it('finishes exactly once after the final answer and retains multipart points',()=>{
    const run=new AssessmentRun(defaultAssessmentConfig('mathematics-logics'),seeded(8));for(let i=0;i<11;i++){run.setAnswer({fields:run.current.fields?.map(f=>f.expected)??[],choices:run.current.correct??[]});run.next();}expect(run.finished).toBe(true);const result=run.results();expect(result.correct).toBe(11);expect(result.earned).toBe(15);run.next();run.tick(10);expect(run.results()).toEqual(result);
  });
});
