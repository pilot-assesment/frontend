// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AssessmentIntro, AssessmentPlay, AssessmentProvider, AssessmentResults } from './pages';
import { defaultAssessmentConfig } from './config';
import type { AssessmentId } from './types';
vi.mock('../../services/catalogue',()=>({isDemo:false,getAssessmentConfig:async(_stage:string,id:AssessmentId)=>defaultAssessmentConfig(id)}));

describe('assessment browser lifecycle',()=>{
  let container:HTMLDivElement,root:ReturnType<typeof createRoot>;
  const utterances:SpeechSynthesisUtterance[]=[];
  beforeEach(()=>{
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
    vi.useFakeTimers({toFake:['setInterval','clearInterval','setTimeout','clearTimeout','performance']});
    vi.stubGlobal('SpeechSynthesisUtterance',class {text:string;onend?:()=>void;onerror?:()=>void;constructor(text:string){this.text=text;}});
    vi.stubGlobal('speechSynthesis',{speak:(u:SpeechSynthesisUtterance)=>utterances.push(u),cancel:vi.fn(),getVoices:()=>[{lang:'en-GB',localService:true}]});
    utterances.length=0;container=document.createElement('div');document.body.append(container);root=createRoot(container);
  });
  afterEach(async()=>{await act(async()=>root.unmount());container.remove();vi.useRealTimers();vi.unstubAllGlobals();});
  async function render(id:AssessmentId){const router=createMemoryRouter([
    {path:'/wapa/stages/:stage/:exercise/:mode/intro',element:<AssessmentIntro/>},
    {path:'/wapa/stages/:stage/:exercise/:mode/play',element:<AssessmentPlay/>},
    {path:'/wapa/stages/:stage/:exercise/:mode/results',element:<AssessmentResults/>},
    {path:'/wapa/stages/1',element:<p>Stage menu</p>},
  ],{initialEntries:[`/wapa/stages/1/${id}/standard/intro`]});await act(async()=>root.render(<AssessmentProvider><RouterProvider router={router}/></AssessmentProvider>));return router;}
  async function click(label:string){const button=[...container.querySelectorAll('button')].find(b=>b.textContent===label);expect(button,`Missing ${label}`).toBeTruthy();await act(async()=>button!.click());}
  it('previews and runs Memory at the selected speed, cancels stale samples and shows partial credit', async()=>{
    await render('acoustic-memory');
    const slider=container.querySelector<HTMLInputElement>('input[type=range]')!;
    const setValue=async(input:HTMLInputElement,value:string)=>act(async()=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,value);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    const end=async(u:SpeechSynthesisUtterance)=>act(async()=>u.onend?.call(u,{} as SpeechSynthesisEvent));
    expect(slider.valueAsNumber).toBe(1);
    await setValue(slider,'0.6');
    await click('Test sound');
    expect(utterances[0].rate).toBe(0.6);
    await end(utterances[0]);
    await click('Default 1×');
    expect(slider.valueAsNumber).toBe(1);
    await act(async()=>vi.advanceTimersByTime(550));
    expect(utterances).toHaveLength(1);
    await setValue(slider,'1.2');
    await click('Test sound');
    expect(utterances[1].rate).toBe(1.2);
    await click('Start');
    await act(async()=>vi.advanceTimersByTime(2000));
    for(let i=0;i<7;i++){
      const u=utterances[2+i];
      expect(u.rate).toBe(1.2);
      expect(container.querySelector('input')).toBeNull();
      await end(u);
      if(i<6){
        await act(async()=>vi.advanceTimersByTime(249));
        expect(utterances).toHaveLength(3+i);
        await act(async()=>vi.advanceTimersByTime(1));
      }
    }
    const answer=utterances.slice(2).map(u=>u.text).join('');
    await setValue(container.querySelector('input')!,answer.slice(0,2)+'?'+answer.slice(3));
    await click('Finish session'); await click('Finish');
    expect(container.textContent).toContain('6 / 155');
    expect(container.textContent).toContain('0 / 20 correct');
    expect(container.textContent).toContain('1.20×');
    expect(container.querySelectorAll('.memory-review:first-of-type .hit')).toHaveLength(6);
    expect(container.querySelector('.memory-review .miss')?.textContent).toBe('?'+answer[2]);
    await act(async()=>vi.advanceTimersByTime(0)); // Flush the input selection event.
    expect(vi.getTimerCount()).toBe(0);
  });
  it('runs all twenty vocabulary questions through to an in-memory result',async()=>{
    const router=await render('english-vocabulary');await click('Start');
    for(let i=0;i<20;i++){await act(async()=>(container.querySelector('input[type=radio]') as HTMLInputElement).click());await click(i===19?'Finish':'Next');}
    expect(container.textContent).toContain('Finish session?');await click('Finish');
    expect(router.state.location.pathname).toContain('/results');expect(container.textContent).toContain('0 unanswered');expect(container.textContent).toContain('Review answers');
    expect(vi.getTimerCount()).toBe(0);
  });
  it('hides the instruments after exposure and hides answers while paused',async()=>{
    await render('visual-perception');await click('Start');
    expect(container.textContent).toContain('Look for');
    await act(async()=>vi.advanceTimersByTime(4000));expect(container.querySelectorAll('.instrument-row svg')).toHaveLength(6);
    await act(async()=>vi.advanceTimersByTime(5000));expect(container.querySelectorAll('.instrument-row svg')).toHaveLength(0);expect(container.querySelector('input')).not.toBeNull();
    await click('Pause');expect(container.querySelector('input')).toBeNull();await click('Continue');expect(container.textContent).toContain('Look for');
    await click('Finish session');await click('Finish');expect(container.textContent).toContain('1 interrupted attempts replaced');
  });
  it('discards cancelled audio callbacks and starts a fresh stimulus on Continue',async()=>{
    await render('mental-arithmetic');await click('Start');await act(async()=>vi.advanceTimersByTime(2000));expect(utterances).toHaveLength(1);expect(container.textContent).toContain('Listen');
    const old=utterances[0];await act(async()=>window.dispatchEvent(new Event('blur')));expect(container.textContent).toContain('Paused');
    await act(async()=>old.onend?.call(old,{} as SpeechSynthesisEvent));await act(async()=>vi.advanceTimersByTime(1000));expect(container.querySelector('input')).toBeNull();
    await click('Continue');await act(async()=>vi.advanceTimersByTime(2000));expect(utterances).toHaveLength(2);
    const current=utterances[1];await act(async()=>current.onend?.call(current,{} as SpeechSynthesisEvent));await act(async()=>vi.advanceTimersByTime(450));expect(container.querySelector('input')).not.toBeNull();
    await act(async()=>vi.advanceTimersByTime(20000));expect(container.textContent).toContain('2 / 20');
  });
  it('uses independent choices for all parts of the final mathematics tasks',async()=>{
    await render('mathematics-logics');await click('Start');for(let i=0;i<9;i++)await click('Next');
    expect(container.querySelectorAll('fieldset')).toHaveLength(3);
    for(const group of container.querySelectorAll('fieldset'))await act(async()=>(group.querySelector('input') as HTMLInputElement).click());
    expect(container.querySelectorAll('input:checked')).toHaveLength(3);
    await click('Previous');await click('Next');expect(container.querySelectorAll('input:checked')).toHaveLength(3);
  });
  it('keeps the normal cube task auditory, without a visual answer cue',async()=>{
    await render('spatial-orientation-iii');
    expect((container.querySelector('input[type=checkbox]') as HTMLInputElement).checked).toBe(false);
    await click('Start');await act(async()=>vi.advanceTimersByTime(2000));
    expect(container.textContent).toContain('Listen');expect(container.querySelector('.guided-cube')).toBeNull();
    expect(container.textContent).not.toContain('Marked face:');
  });
  it('turns the assisted cube with completed spoken commands and labels its result',async()=>{
    await render('spatial-orientation-iii');
    await act(async()=>(container.querySelector('input[type=checkbox]') as HTMLInputElement).click());
    await click('Start');await act(async()=>vi.advanceTimersByTime(2000));
    expect(container.textContent).toContain('Visual help · Easy');
    expect(container.querySelector('.guided-cube')?.getAttribute('data-turns')).toBe('0');
    const end=async()=>{const u=utterances.at(-1)!;await act(async()=>u.onend?.call(u,{} as SpeechSynthesisEvent));await act(async()=>vi.advanceTimersByTime(450));};
    await end(); // Starting face has been spoken; first command is now playing.
    expect(container.querySelector('.guided-cube')?.getAttribute('data-turns')).toBe('0');
    for(let turn=1;turn<=4;turn++) {await end();expect(container.querySelector('.guided-cube')?.getAttribute('data-turns')).toBe(String(turn));}
    expect(container.querySelector('form input')).not.toBeNull();
    await click('Next');expect(container.querySelector('.guided-cube')).toBeNull();
    await act(async()=>vi.advanceTimersByTime(2000));
    expect(container.querySelector('.guided-cube')?.getAttribute('data-turns')).toBe('0');
    const stale=utterances.at(-1)!;await click('Pause');expect(container.querySelector('.guided-cube')).toBeNull();
    await act(async()=>stale.onend?.call(stale,{} as SpeechSynthesisEvent));
    await click('Continue');await act(async()=>vi.advanceTimersByTime(2000));
    expect(container.querySelector('.guided-cube')?.getAttribute('data-turns')).toBe('0');
    await click('Finish session');await click('Finish');
    expect(container.textContent).toContain('Assisted practice result');expect(vi.getTimerCount()).toBe(0);
  });
});
