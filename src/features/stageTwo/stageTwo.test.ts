import { describe,it,expect } from 'vitest';
import { STAGE_TWO_IDS,defaultStageTwoConfig,validateStageTwoConfig } from './config';
import { SurveyRun } from './session';
import { CognitiveRun,cognitiveQuestions } from './cognitive';
import { FlightRun,AIRCRAFT_TIMES,WAYPOINT_TIMES,rapidQuestions,debriefQuestions } from './flight';
function visit(run:CognitiveRun,index:number){run.startSection();while(run.index<index){run.go(run.index+1);if(run.sectionIntro)run.startSection();}}
describe('Stage 2 contracts',()=>{
  it('accepts all four contracts and rejects wrong timing, coercion and cross-exercise configs',()=>{
    for(const id of STAGE_TWO_IDS){const c=defaultStageTwoConfig(id);expect(validateStageTwoConfig(c,id)).toEqual(c);expect(()=>validateStageTwoConfig({...c,totalSeconds:c.totalSeconds+1})).toThrow();expect(()=>validateStageTwoConfig({...c,version:'1'})).toThrow();expect(()=>validateStageTwoConfig({...c,extra:1})).toThrow();expect(()=>validateStageTwoConfig(c,'other')).toThrow();}
  });
});
describe('questionnaires',()=>{
  it('preserves eight section counts, scales and five-item section-aware pagination',()=>{
    const r=new SurveyRun();expect(r.items).toHaveLength(326);expect(Array.from({length:8},(_,i)=>r.items.filter(q=>q.section===i+1).length)).toEqual([30,146,10,6,18,16,20,80]);
    expect(Array.from({length:8},(_,i)=>r.items.find(q=>q.section===i+1)!.options.length)).toEqual([4,5,4,4,4,5,4,5]);
    expect(r.pages.every(p=>p.length<=5&&p.every(q=>q.section===p[0].section))).toBe(true);
    expect(new Set(r.items.map(q=>`${q.prompt}|${q.left}|${q.right}`)).size).toBe(326);
  });
  it('requires every answer and returns to a missing page before submission',()=>{const r=new SurveyRun(true);expect(r.items).toHaveLength(36);expect(r.items.every(q=>q.options.length===6)).toBe(true);r.items.forEach(q=>r.answer(q.id,1));r.answers[7]=null;r.go(7);r.finish();expect(r.finished).toBe(false);expect(r.index).toBe(1);r.answer(8,2);r.finish();expect(r.finished).toBe(true);});
  it('allows changed responses but stops accepting them after submission or pause',()=>{const r=new SurveyRun(true);r.answer(1,0);r.answer(1,5);expect(r.answers[0]).toBe(5);r.pause();r.tick(200);r.answer(1,2);expect(r.elapsed).toBe(0);expect(r.answers[0]).toBe(5);r.resume();r.tick(1);expect(r.elapsed).toBe(1);});
});
describe('cognitive foundation',()=>{
  it('has six groups of six with distinct four-choice answers for every variant',()=>{for(let n=0;n<28;n++){const qs=cognitiveQuestions(n);expect(qs).toHaveLength(36);for(const q of qs){expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.correct).toBeGreaterThanOrEqual(0);expect(q.correct).toBeLessThan(4);if(q.optionDiagrams)expect(q.optionDiagrams).toHaveLength(4);}expect(qs.slice(30).filter(q=>q.speech)).toHaveLength(2);}});
  it('starts the shared timer at the first question and closes at 30 minutes',()=>{const r=new CognitiveRun();r.tick(100);expect(r.elapsed).toBe(0);r.startSection();r.tick(1799);expect(r.finished).toBe(false);r.tick(2);expect(r.elapsed).toBe(1800);expect(r.finished).toBe(true);r.answer(0);expect(r.answers[0]).toBe(null);});
  it('locks perceptual answers after departure and measures the section until memory starts',()=>{const r=new CognitiveRun();visit(r,24);r.answer(2);r.tick(3);r.go(25);r.go(24);r.answer(1);expect(r.answers[24]).toBe(2);expect(r.locked.has(24)).toBe(true);visit(r,29);r.tick(8);r.go(30);expect(r.perceptualElapsed).toBe(11);r.tick(4);expect(r.perceptualElapsed).toBe(11);});
  it('displays memory images once for exactly five active seconds, permits answer review',()=>{const r=new CognitiveRun();visit(r,30);r.expose();r.tick(4.99);r.answer(1);expect(r.answers[30]).toBe(null);expect(r.stimulus).toBe('show');r.tick(.01);expect(r.stimulus).toBe('answer');r.answer(1);r.go(31);r.go(30);r.expose();expect(r.stimulus).toBe('answer');r.answer(2);expect(r.answers[30]).toBe(2);});
  it('waits for speech completion rather than a five-second estimate',()=>{const r=new CognitiveRun();visit(r,33);r.expose();r.tick(8);expect(r.stimulus).toBe('show');r.audioEnded();expect(r.stimulus).toBe('answer');});
  it('replaces interrupted stimuli and does not count paused time',()=>{const r=new CognitiveRun();visit(r,32);const old=r.current.memory;r.expose();r.tick(2);r.pause();r.tick(100);expect(r.elapsed).toBe(2);expect(r.current.memory).not.toEqual(old);expect(r.seen.has(32)).toBe(false);r.resume();r.expose();r.tick(5);expect(r.stimulus).toBe('answer');});
  it('does not unlock an earlier speed answer or replay a seen stimulus on navigation',()=>{const r=new CognitiveRun();visit(r,35);r.expose();r.audioEnded();r.go(0);r.answer(1);expect(r.answers[0]).toBe(1);r.go(35);expect(r.stimulus).toBe('answer');r.go(24);expect(r.locked.has(24)).toBe(true);r.answer(0);expect(r.answers[24]).toBe(null);});
});
describe('flight multitasking',()=>{
  it('runs two 180-second attempts with ten twelve-second debrief questions each',()=>{const r=new FlightRun();r.tick(180);expect(r.phase).toBe('debrief-intro');r.continue();r.tick(119.9);expect(r.debriefIndex).toBe(9);r.tick(.1);expect(r.phase).toBe('between');r.continue();expect(r.attempt).toBe(1);expect(r.elapsed).toBe(0);r.tick(180);r.continue();r.tick(120);expect(r.finished).toBe(true);});
  it('matches aircraft/waypoint windows once and counts duplicate and false reports',()=>{const r=new FlightRun();r.tick(AIRCRAFT_TIMES[0]);r.report('aircraft');r.report('aircraft');r.report('waypoints');expect(r.stats.aircraft).toEqual([0]);expect(r.stats.falseReports).toBe(2);r.tick(WAYPOINT_TIMES[0]-r.elapsed);r.report('waypoints');expect(r.stats.waypoints).toEqual([0]);});
  it('does not accept a rapid answer before exposure ends, and locks the first answer',()=>{const r=new FlightRun();r.answerRapid(0);expect(r.stats.rapid[0]).toBe(null);r.tick(5);r.answerRapid(2);r.answerRapid(1);expect(r.stats.rapid[0]).toBe(2);r.tick(10);expect(r.stats.rapid[1]).toBe(null);expect(rapidQuestions).toHaveLength(12);expect(debriefQuestions).toHaveLength(10);});
  it('does swept-time obstacle collision checks even for a long frame and counts each block once',()=>{const r=new FlightRun();r.y=40;r.tick(5);expect(r.stats.collisions).toBeGreaterThan(0);const hits=r.blocks.filter(b=>b.hit).length;expect(r.stats.collisions).toBe(hits);});
  it('restarts only the interrupted flight; completed attempt results survive',()=>{const r=new FlightRun();r.tick(20);r.pause();r.tick(100);expect(r.elapsed).toBe(20);r.resume();expect(r.elapsed).toBe(0);expect(r.restarts).toBe(1);r.tick(180);r.continue();r.answerDebrief(0);r.tick(108);r.continue();const first=structuredClone(r.results[0]);r.tick(10);r.pause();r.resume();expect(r.results[0]).toEqual(first);expect(r.attempt).toBe(1);});
  it('does not replay radio cues within an attempt and resets their schedule on retry',()=>{const r=new FlightRun();r.tick(8);expect(r.pendingSpeech()?.text).toContain('Falcon');expect(r.pendingSpeech()).toBeUndefined();r.pause();r.resume();r.tick(8);expect(r.pendingSpeech()?.text).toContain('Falcon');});
  it('freezes debrief clocks and rejects inputs while paused',()=>{const r=new FlightRun();r.tick(180);r.continue();r.tick(4);r.pause();r.tick(30);r.answerDebrief(0);expect(r.debriefElapsed).toBe(4);expect(r.stats.debrief[0]).toBe(null);r.resume();r.tick(8);expect(r.debriefIndex).toBe(1);});
});
